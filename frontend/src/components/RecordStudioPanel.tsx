import React, { useState } from 'react';
import { audioEngine, encodeWavPCM16 } from '../audio/audioEngine';
import {
  ApproximationType,
  FilterResponseType,
  WavProcessResult,
  base64ToBlob,
  requestWavProcessing,
} from '../audio/dspClient';
import { Download, Mic, Sliders, Sparkles, Square, Wand2 } from 'lucide-react';

export interface RecordedTake {
  id: string;
  name: string;
  createdAt: string;
  durationSec: number;
  rawBlob: Blob;
  rawUrl: string;
  cleanedBlob?: Blob;
  cleanedUrl?: string;
  dspResult?: WavProcessResult;
}

interface RecordStudioPanelProps {
  isLineInConnected: boolean;
  backendOnline: boolean;
  takes: RecordedTake[];
  onAddTake: (take: RecordedTake) => void;
  onUpdateTake: (id: string, patch: Partial<RecordedTake>) => void;
}

interface StudioPreset {
  id: string;
  icon: string;
  name: string;
  desc: string;
  approx: ApproximationType;
  ftype: FilterResponseType;
  order: number;
  fc: number;
  gateDb: number;
  remove50Hz: boolean;
  removeDc: boolean;
  normalize: boolean;
}

const STUDIO_PRESETS: StudioPreset[] = [
  {
    id: 'warm-piano',
    icon: '🎹',
    name: 'Doğal & Sıcak Piyano',
    desc: 'Tuş doğallığını korur, dip hışırtı ve kablo uğultusunu yumuşakça temizler.',
    approx: 'bessel',
    ftype: 'lowpass',
    order: 4,
    fc: 5800,
    gateDb: -48,
    remove50Hz: true,
    removeDc: true,
    normalize: true,
  },
  {
    id: 'bright-studio',
    icon: '✨',
    name: 'Berrak Stüdyo',
    desc: 'İnce tizleri ve parlaklığı tamamen açık bırakır, sadece arka plan uğultusunu siler.',
    approx: 'butterworth',
    ftype: 'lowpass',
    order: 4,
    fc: 10500,
    gateDb: -54,
    remove50Hz: true,
    removeDc: true,
    normalize: true,
  },
  {
    id: 'lofi-vintage',
    icon: '📼',
    name: 'Sıcak Vintage / Lo-Fi',
    desc: 'Keskin tizleri yumuşatarak nostaljik, sıcak ve rahatlatıcı bir analog ton verir.',
    approx: 'bessel',
    ftype: 'lowpass',
    order: 4,
    fc: 3000,
    gateDb: -46,
    remove50Hz: true,
    removeDc: true,
    normalize: true,
  },
  {
    id: 'max-clean',
    icon: '🧹',
    name: 'Güçlü Gürültü Temizliği',
    desc: 'Kablo cızırtısı ve oda/hat hışırtısının yüksek olduğu kayıtlar için güçlü temizlik.',
    approx: 'cheby1',
    ftype: 'lowpass',
    order: 6,
    fc: 4600,
    gateDb: -40,
    remove50Hz: true,
    removeDc: true,
    normalize: true,
  },
];

export const RecordStudioPanel: React.FC<RecordStudioPanelProps> = ({
  isLineInConnected,
  backendOnline,
  takes,
  onAddTake,
  onUpdateTake,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedTakeId, setSelectedTakeId] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>(STUDIO_PRESETS[0].id);
  const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

  // Underlying audio shaping parameters (driven by friendly studio presets & sliders)
  const [approx, setApprox] = useState<ApproximationType>('bessel');
  const [ftype, setFtype] = useState<FilterResponseType>('lowpass');
  const [order, setOrder] = useState(4);
  const [fc, setFc] = useState(5800);
  const [remove50Hz, setRemove50Hz] = useState(true);
  const [removeDc, setRemoveDc] = useState(true);
  const [gateDb, setGateDb] = useState(-48);
  const [normalize, setNormalize] = useState(true);

  const applyPreset = (p: StudioPreset) => {
    setActivePresetId(p.id);
    setApprox(p.approx);
    setFtype(p.ftype);
    setOrder(p.order);
    setFc(p.fc);
    setGateDb(p.gateDb);
    setRemove50Hz(p.remove50Hz);
    setRemoveDc(p.removeDc);
    setNormalize(p.normalize);
  };

  const handleStartStop = () => {
    if (!isRecording) {
      audioEngine.startRecording();
      setIsRecording(true);
    } else {
      const { blob, durationSec } = audioEngine.stopRecording();
      setIsRecording(false);
      const id = `take-${Date.now()}`;
      const take: RecordedTake = {
        id,
        name: `SA-11 Kayıt #${takes.length + 1}`,
        createdAt: new Date().toLocaleTimeString('tr-TR'),
        durationSec,
        rawBlob: blob,
        rawUrl: URL.createObjectURL(blob),
      };
      onAddTake(take);
      setSelectedTakeId(id);
    }
  };

  // Generate a realistic synthetic noisy SA-11 test WAV so user can test studio cleaning anytime
  const handleCreateDemoTake = () => {
    const sr = 48000;
    const dur = 2.4;
    const n = Math.floor(sr * dur);
    const pcm = new Float32Array(n);
    const notes = [261.63, 329.63, 392.0, 523.25];
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const noteFreq = notes[Math.min(notes.length - 1, Math.floor(t / 0.6))];
      const localT = t % 0.6;
      const env = Math.exp(-localT * 3.5);
      const tone =
        (Math.sin(2 * Math.PI * noteFreq * t) +
          0.35 * Math.sin(2 * Math.PI * noteFreq * 2 * t) +
          0.18 * Math.sin(2 * Math.PI * noteFreq * 3 * t)) *
        0.35 *
        env;
      const hum50 = 0.09 * Math.sin(2 * Math.PI * 50 * t) + 0.04 * Math.sin(2 * Math.PI * 100 * t);
      const hiss = (Math.random() * 2 - 1) * 0.035;
      pcm[i] = Math.max(-1, Math.min(1, tone + hum50 + hiss));
    }
    const blob = encodeWavPCM16([pcm], sr);
    const id = `demo-${Date.now()}`;
    const take: RecordedTake = {
      id,
      name: `Örnek Demo Kaydı (Uğultulu)`,
      createdAt: new Date().toLocaleTimeString('tr-TR'),
      durationSec: dur,
      rawBlob: blob,
      rawUrl: URL.createObjectURL(blob),
    };
    onAddTake(take);
    setSelectedTakeId(id);
  };

  const handleCleanTake = async (take: RecordedTake) => {
    setProcessingId(take.id);
    try {
      const result = await requestWavProcessing(take.rawBlob, {
        approx,
        ftype,
        order,
        fc,
        remove_50hz_hum: remove50Hz,
        remove_dc_offset: removeDc,
        noise_gate_db: gateDb,
        normalize_peak: normalize,
      });
      const cleanedBlob = base64ToBlob(result.cleaned_wav_base64, 'audio/wav');
      const cleanedUrl = URL.createObjectURL(cleanedBlob);
      onUpdateTake(take.id, { cleanedBlob, cleanedUrl, dspResult: result });
      setSelectedTakeId(take.id);
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Ses temizleme işlemi başarısız oldu');
    } finally {
      setProcessingId(null);
    }
  };

  const activeTake = takes.find((t) => t.id === selectedTakeId) ?? takes[0] ?? null;

  const brightnessLabel =
    fc <= 3400 ? 'Çok Sıcak (Lo-Fi)' : fc <= 5500 ? 'Sıcak & Yumuşak' : fc <= 8500 ? 'Doğal & Dengeli' : 'Parlak & Net';
  const silenceCleanLabel =
    gateDb <= -56 ? 'Hafif' : gateDb <= -46 ? 'Orta (Önerilen)' : 'Güçlü';

  const renderToneComparison = (res: WavProcessResult) => {
    const W = 640;
    const H = 185;
    const padL = 36;
    const padR = 14;
    const padT = 16;
    const padB = 30;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const logMin = Math.log10(25);
    const logMax = Math.log10(16000);
    const xOf = (f: number) => padL + ((Math.log10(Math.max(25, f)) - logMin) / (logMax - logMin)) * plotW;
    const yOf = (db: number) => padT + ((0 - Math.max(-95, Math.min(0, db))) / 95) * plotH;

    const pathBefore = res.spectrum_before.freqs
      .map((f, i) => `${i === 0 ? 'M' : 'L'}${xOf(f).toFixed(1)},${yOf(res.spectrum_before.mag_db[i]).toFixed(1)}`)
      .join(' ');
    const pathAfter = res.spectrum_after.freqs
      .map((f, i) => `${i === 0 ? 'M' : 'L'}${xOf(f).toFixed(1)},${yOf(res.spectrum_after.mag_db[i]).toFixed(1)}`)
      .join(' ');

    return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 185 }}>
        {/* Musical frequency band labels instead of pure engineering ticks */}
        {[
          { f: 70, label: 'Kalın Bas' },
          { f: 260, label: 'Sıcak Alt-Orta' },
          { f: 1000, label: 'Melodi / Orta' },
          { f: 3500, label: 'Netlik' },
          { f: 9500, label: 'İnce Tizler' },
        ].map((band) => {
          const x = xOf(band.f);
          return (
            <g key={band.label}>
              <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="rgba(55,53,47,0.08)" />
              <text x={x} y={H - 8} textAnchor="middle" fontSize="10.5" fill="#64748b" fontFamily="Inter, sans-serif">
                {band.label}
              </text>
            </g>
          );
        })}
        <path d={pathBefore} fill="none" stroke="rgba(235,87,87,0.65)" strokeWidth="1.7" strokeDasharray="3 2" />
        <path d={pathAfter} fill="none" stroke="#2f9e6e" strokeWidth="2.4" />
      </svg>
    );
  };

  return (
    <div className="grid-asymmetric">
      {/* Left: Recorder & Musician-Friendly Studio Sound Shaper */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title"><Mic size={15} /> Kayıt Kontrolü</span>
            <span className={`chip ${isRecording ? 'danger' : isLineInConnected ? 'ok' : ''}`}>
              {isRecording ? 'KAYITTA' : isLineInConnected ? 'Klavye Hazır' : 'Bağlı Değil'}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`}
              disabled={!isLineInConnected && !isRecording}
              onClick={handleStartStop}
            >
              {isRecording ? <><Square size={14} /> Kaydı Durdur</> : <><Mic size={14} /> Klavye Kaydını Başlat</>}
            </button>

            <button className="btn btn-sm" onClick={handleCreateDemoTake}>
              <Sparkles size={13} /> Örnek Demo Kaydı Oluştur (Dene)
            </button>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title"><Wand2 size={15} /> Stüdyo Ses Temizleme</span>
            <span className="chip ok" style={{ fontSize: 11 }}>{backendOnline ? 'Stüdyo Motoru' : 'Hazır'}</span>
          </div>

          {/* 4 One-Click Musician Presets */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            <div className="field-label" style={{ marginBottom: 2 }}>Tek Tıkla Hazır Ses Profili</div>
            {STUDIO_PRESETS.map((p) => {
              const isSel = activePresetId === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => applyPreset(p)}
                  style={{
                    textAlign: 'left',
                    padding: '9px 11px',
                    borderRadius: 9,
                    cursor: 'pointer',
                    border: `1.5px solid ${isSel ? 'var(--accent)' : 'var(--border)'}`,
                    background: isSel ? 'var(--active-bg)' : '#fff',
                    transition: 'all 0.14s ease',
                  }}
                >
                  <div style={{ fontWeight: 750, fontSize: 13, color: isSel ? 'var(--accent)' : 'var(--text-h)' }}>
                    {p.icon} {p.name}
                  </div>
                  <div style={{ fontSize: 11.4, color: 'var(--muted)', marginTop: 2, lineHeight: 1.45 }}>
                    {p.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Simple Musical Sliders */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.2, fontWeight: 600, marginBottom: 4 }}>
                <span>Ton Karakteri (Sıcak ↔ Parlak)</span>
                <span style={{ color: 'var(--accent)' }}>{brightnessLabel}</span>
              </div>
              <input
                type="range"
                min={2200}
                max={12000}
                step={200}
                value={fc}
                onChange={(e) => {
                  setFc(Number(e.target.value));
                  setActivePresetId('custom');
                }}
                style={{ width: '100%' }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.2, fontWeight: 600, marginBottom: 4 }}>
                <span>Sessizlik & Dip Hışırtı Temizliği</span>
                <span style={{ color: 'var(--accent)' }}>{silenceCleanLabel}</span>
              </div>
              <input
                type="range"
                min={-64}
                max={-34}
                step={2}
                value={gateDb}
                onChange={(e) => {
                  setGateDb(Number(e.target.value));
                  setActivePresetId('custom');
                }}
                style={{ width: '100%' }}
              />
            </div>
          </div>

          {/* 3 Plain Musical Toggles */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12.8 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={remove50Hz} onChange={(e) => setRemove50Hz(e.target.checked)} />
              Priz / Kablo Uğultusunu Temizle
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={removeDc} onChange={(e) => setRemoveDc(e.target.checked)} />
              Alt Bas Patlamalarını Yumuşat
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input type="checkbox" checked={normalize} onChange={(e) => setNormalize(e.target.checked)} />
              Ses Seviyesini Otomatik Dengele
            </label>
          </div>

          {/* Optional Collapsed Technical Details for Curious Minds */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
            <button
              className="btn btn-sm"
              style={{ width: '100%', justifyContent: 'center', fontSize: 12 }}
              onClick={() => setShowAdvanced((v) => !v)}
            >
              <Sliders size={13} /> {showAdvanced ? 'Gelişmiş Ayarları Gizle' : 'Gelişmiş Ses Mühendisliği Ayarları'}
            </button>

            {showAdvanced && (
              <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8, padding: 10, borderRadius: 8, background: 'var(--panel)', border: '1px solid var(--border)' }}>
                <div className="field" style={{ marginBottom: 0 }}>
                  <label className="field-label">Filtre Karakteri</label>
                  <select className="select" value={approx} onChange={(e) => setApprox(e.target.value as ApproximationType)}>
                    <option value="bessel">Doğal Faz (Bessel)</option>
                    <option value="butterworth">Düz Tepki (Butterworth)</option>
                    <option value="cheby1">Keskin Kesim (Chebyshev)</option>
                    <option value="ellip">Maksimum Bastırma (Elliptic)</option>
                  </select>
                </div>
                <div className="grid-2" style={{ gap: 8 }}>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field-label">Yön</label>
                    <select className="select" value={ftype} onChange={(e) => setFtype(e.target.value as FilterResponseType)}>
                      <option value="lowpass">Tiz Yumuşat (LP)</option>
                      <option value="highpass">Bas Kes (HP)</option>
                    </select>
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field-label">Keskinlik (2–8)</label>
                    <input className="input mono" type="number" min={2} max={8} value={order} onChange={(e) => setOrder(Number(e.target.value))} />
                  </div>
                </div>
                <div className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>
                  Kesim: {fc} Hz · Eşik: {gateDb} dB
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right: Recorded Takes & A/B Comparison */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Kayıtlarım ({takes.length})</span>
            <span className="card-sub">Orijinal ve temizlenmiş halini yan yana dinleyip WAV olarak indir</span>
          </div>

          {takes.length === 0 ? (
            <div style={{ padding: '30px 14px', textAlign: 'center', color: 'var(--muted)', lineHeight: 1.65 }}>
              Henüz kayıt yok. Klavyeni bağlayıp kayıt alabilir veya sol taraftaki{' '}
              <strong>"Örnek Demo Kaydı Oluştur (Dene)"</strong> düğmesiyle stüdyo temizliğini hemen test edebilirsin.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {takes.map((t) => (
                <div
                  key={t.id}
                  onClick={() => setSelectedTakeId(t.id)}
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    border: `1.5px solid ${activeTake?.id === t.id ? 'var(--accent)' : 'var(--border)'}`,
                    background: activeTake?.id === t.id ? 'var(--active-bg)' : '#fff',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 750, color: 'var(--text-h)' }}>{t.name}</div>
                      <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                        {t.createdAt} • {t.durationSec.toFixed(2)} sn
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <button
                        className="btn btn-sm btn-primary"
                        disabled={processingId === t.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleCleanTake(t);
                        }}
                      >
                        <Wand2 size={13} /> {processingId === t.id ? 'Temizleniyor...' : 'Kaydı Temizle & Parlat'}
                      </button>
                      <a
                        className="btn btn-sm"
                        href={t.cleanedUrl ?? t.rawUrl}
                        download={`${t.name.replace(/\s+/g, '_')}.wav`}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Download size={13} /> WAV İndir
                      </a>
                    </div>
                  </div>

                  <div className="grid-2" style={{ marginTop: 12, gap: 10 }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 650, color: 'var(--danger)', marginBottom: 4 }}>Orijinal Kayıt</div>
                      <audio controls src={t.rawUrl} style={{ width: '100%', height: 32 }} />
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 650, color: 'var(--ok)', marginBottom: 4 }}>
                        Temizlenmiş Stüdyo Kaydı
                      </div>
                      {t.cleanedUrl ? (
                        <audio controls src={t.cleanedUrl} style={{ width: '100%', height: 32 }} />
                      ) : (
                        <div style={{ fontSize: 12, color: 'var(--muted)', paddingTop: 6 }}>
                          Sol taraftan bir ses profili seçip "Kaydı Temizle & Parlat"a tıkla
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {activeTake?.dspResult && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Ses Rengi Karşılaştırması (Önce / Sonra)</span>
              <div style={{ display: 'flex', gap: 8 }}>
                <span className="chip danger">Kesikli Kırmızı: Orijinal</span>
                <span className="chip ok">Yeşil: Temizlenmiş</span>
              </div>
            </div>
            {renderToneComparison(activeTake.dspResult)}
          </div>
        )}
      </div>
    </div>
  );
};
