import React, { useCallback, useEffect, useRef, useState } from 'react';
import { audioEngine, encodeWavPCM16 } from '../audio/audioEngine';
import {
  ApproximationType,
  FilterDesignResult,
  FilterResponseType,
  WavProcessResult,
  base64ToBlob,
  requestFilterDesign,
  requestWavProcessing,
} from '../audio/dspClient';
import { Activity, Download, Mic, PlugZap, Sliders, Sparkles, Square, Trash2, Wand2, X } from 'lucide-react';
import { showToast } from './ToastHost';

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
  onConnectLineIn?: () => void;
  onAddTake: (take: RecordedTake) => void;
  onUpdateTake: (id: string, patch: Partial<RecordedTake>) => void;
  onDeleteTake?: (id: string) => void;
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
  fcHigh: number;
  rp: number;
  rs: number;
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
    fcHigh: 9000,
    rp: 0.5,
    rs: 45,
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
    fcHigh: 14000,
    rp: 0.5,
    rs: 45,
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
    fcHigh: 6500,
    rp: 0.5,
    rs: 45,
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
    fcHigh: 8000,
    rp: 0.5,
    rs: 50,
    gateDb: -40,
    remove50Hz: true,
    removeDc: true,
    normalize: true,
  },
];

export const RecordStudioPanel: React.FC<RecordStudioPanelProps> = React.memo(
  ({ isLineInConnected, backendOnline, takes, onConnectLineIn, onAddTake, onUpdateTake, onDeleteTake }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recordingElapsedSec, setRecordingElapsedSec] = useState(0);
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const isRecordingRef = useRef(false);
    const isMountedRef = useRef(true);
    isRecordingRef.current = isRecording;

    useEffect(() => {
      if (!isRecording) {
        setRecordingElapsedSec(0);
        return;
      }
      const startTs = Date.now();
      const iv = window.setInterval(() => {
        setRecordingElapsedSec(Math.floor((Date.now() - startTs) / 1000));
      }, 250);
      return () => window.clearInterval(iv);
    }, [isRecording]);

    useEffect(() => {
      if (!confirmDeleteId) return;
      const tid = window.setTimeout(() => setConfirmDeleteId(null), 3500);
      return () => window.clearTimeout(tid);
    }, [confirmDeleteId]);

    // Stop any active recording on unmount to prevent unbounded PCM buffer leaks
    useEffect(() => {
      isMountedRef.current = true;
      return () => {
        isMountedRef.current = false;
        if (isRecordingRef.current) {
          audioEngine.stopRecording();
          isRecordingRef.current = false;
        }
      };
    }, []);

    // Keep UI in sync if Line-In disconnects while recording
    useEffect(() => {
      if (!isLineInConnected && isRecording) {
        setIsRecording(false);
      }
    }, [isLineInConnected, isRecording]);
    const [selectedTakeId, setSelectedTakeId] = useState<string | null>(null);
    const [activePresetId, setActivePresetId] = useState<string>(STUDIO_PRESETS[0].id);
    const [showAdvanced, setShowAdvanced] = useState<boolean>(false);

    // Underlying audio shaping & DSP parameters
    const [approx, setApprox] = useState<ApproximationType>('bessel');
    const [ftype, setFtype] = useState<FilterResponseType>('lowpass');
    const [order, setOrder] = useState(4);
    const [orderInput, setOrderInput] = useState('4');
    const [fc, setFc] = useState(5800);
    const [fcInput, setFcInput] = useState('5800');
    const [fcHigh, setFcHigh] = useState(9000);
    const [fcHighInput, setFcHighInput] = useState('9000');
    const [rp, setRp] = useState(0.5);
    const [rpInput, setRpInput] = useState('0.5');
    const [rs, setRs] = useState(45);
    const [rsInput, setRsInput] = useState('45');
    const [remove50Hz, setRemove50Hz] = useState(true);
    const [removeDc, setRemoveDc] = useState(true);
    const [gateDb, setGateDb] = useState(-48);
    const [gateDbInput, setGateDbInput] = useState('-48');
    const [normalize, setNormalize] = useState(true);

    // Live filter design result for the Full-Width Engineering Panel (Bode + SOS stages)
    const [designPreview, setDesignPreview] = useState<FilterDesignResult | null>(null);

    const isBandFilter = ftype === 'bandpass' || ftype === 'bandstop';

    const getSanitizedDspParams = useCallback(() => {
      const safeOrder = Math.max(1, Math.min(8, Number.isFinite(order) && order > 0 ? Math.round(order) : 4));
      const safeFc = Math.max(40, Math.min(18000, Number.isFinite(fc) && fc > 0 ? fc : 5800));
      const safeFcHigh = isBandFilter
        ? Math.max(safeFc + 120, Math.min(20000, Number.isFinite(fcHigh) ? fcHigh : safeFc + 1000))
        : null;
      const safeRp = Math.max(0.1, Math.min(6, Number.isFinite(rp) && rp > 0 ? rp : 0.5));
      const safeRs = Math.max(20, Math.min(90, Number.isFinite(rs) && rs > 0 ? rs : 45));
      const safeGateDb = Math.max(-96, Math.min(-10, Number.isFinite(gateDb) ? gateDb : -48));
      return { safeOrder, safeFc, safeFcHigh, safeRp, safeRs, safeGateDb };
    }, [order, fc, fcHigh, isBandFilter, rp, rs, gateDb]);

    useEffect(() => {
      if (!showAdvanced) return;
      const controller = new AbortController();
      const { safeOrder, safeFc, safeFcHigh, safeRp, safeRs } = getSanitizedDspParams();

      void requestFilterDesign(
        {
          approx,
          ftype,
          order: safeOrder,
          fc: safeFc,
          fc_high: safeFcHigh,
          rp: safeRp,
          rs: safeRs,
          fs: audioEngine.getSampleRate(),
        },
        controller.signal
      )
        .then((res) => {
          if (!controller.signal.aborted) setDesignPreview(res);
        })
        .catch(() => {
          // Ignore transient or aborted preview requests
        });

      return () => {
        controller.abort();
      };
    }, [showAdvanced, approx, ftype, getSanitizedDspParams]);

    const applyPreset = (p: StudioPreset) => {
      setActivePresetId(p.id);
      setApprox(p.approx);
      setFtype(p.ftype);
      setOrder(p.order);
      setOrderInput(String(p.order));
      setFc(p.fc);
      setFcInput(String(p.fc));
      setFcHigh(p.fcHigh);
      setFcHighInput(String(p.fcHigh));
      setRp(p.rp);
      setRpInput(String(p.rp));
      setRs(p.rs);
      setRsInput(String(p.rs));
      setGateDb(p.gateDb);
      setGateDbInput(String(p.gateDb));
      setRemove50Hz(p.remove50Hz);
      setRemoveDc(p.removeDc);
      setNormalize(p.normalize);
    };

    const handleStartStop = async () => {
      if (!isRecording) {
        audioEngine.startRecording();
        setIsRecording(true);
      } else {
        const { blob, durationSec } = await audioEngine.stopRecordingAsync();
        if (!isMountedRef.current) return;
        setIsRecording(false);
        if (durationSec <= 0.02) {
          showToast('Kayıt çok kısa olduğu için kaydedilmedi. En az 1 saniye çalıp tekrar deneyin.', 'warn');
          return;
        }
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
      if (processingId !== null) return;
      setProcessingId(take.id);
      const { safeOrder, safeFc, safeFcHigh, safeRp, safeRs, safeGateDb } = getSanitizedDspParams();
      try {
        const result = await requestWavProcessing(take.rawBlob, {
          approx,
          ftype,
          order: safeOrder,
          fc: safeFc,
          fc_high: safeFcHigh,
          rp: safeRp,
          rs: safeRs,
          remove_50hz_hum: remove50Hz,
          remove_dc_offset: removeDc,
          noise_gate_db: safeGateDb,
          normalize_peak: normalize,
        });
        if (!isMountedRef.current) return;
        const cleanedBlob = base64ToBlob(result.cleaned_wav_base64, 'audio/wav');
        const cleanedUrl = URL.createObjectURL(cleanedBlob);
        onUpdateTake(take.id, { cleanedBlob, cleanedUrl, dspResult: result });
        setSelectedTakeId(take.id);
      } catch (e) {
        if (isMountedRef.current) {
          showToast(e instanceof Error ? e.message : 'Ses temizleme işlemi başarısız oldu', 'error');
        }
      } finally {
        if (isMountedRef.current) {
          setProcessingId(null);
        }
      }
    };

    const activeTake = takes.find((t) => t.id === selectedTakeId) ?? takes[0] ?? null;

    const brightnessLabel =
      fc <= 3400
        ? 'Çok Sıcak (Lo-Fi)'
        : fc <= 5500
          ? 'Sıcak & Yumuşak'
          : fc <= 8500
            ? 'Doğal & Dengeli'
            : 'Parlak & Net';
    const silenceCleanLabel = gateDb <= -56 ? 'Hafif' : gateDb <= -46 ? 'Orta (Önerilen)' : 'Güçlü';

    const renderBodePreview = (design: FilterDesignResult) => {
      const W = 680;
      const H = 195;
      const padL = 44;
      const padR = 16;
      const padT = 16;
      const padB = 28;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;

      const logMin = Math.log10(20);
      const logMax = Math.log10(20000);
      const xOf = (f: number) =>
        padL + ((Math.log10(Math.max(20, Math.min(20000, f))) - logMin) / (logMax - logMin)) * plotW;
      const yOf = (db: number) => padT + ((6 - Math.max(-72, Math.min(6, db))) / 78) * plotH;

      const magPath = design.bode.freqs
        .map((f, i) => `${i === 0 ? 'M' : 'L'}${xOf(f).toFixed(1)},${yOf(design.bode.mag_db[i]).toFixed(1)}`)
        .join(' ');

      return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={plotH}
            rx="6"
            fill="#fafbff"
            stroke="rgba(61,90,254,0.16)"
          />
          {[0, -3, -20, -40, -60].map((db) => {
            const y = yOf(db);
            return (
              <g key={db}>
                <line
                  x1={padL}
                  y1={y}
                  x2={padL + plotW}
                  y2={y}
                  stroke={db === -3 ? 'rgba(235,87,87,0.45)' : 'rgba(55,53,47,0.08)'}
                  strokeDasharray={db === -3 ? '4 3' : undefined}
                />
                <text
                  x={padL - 6}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="9.5"
                  fill={db === -3 ? '#eb5757' : '#64748b'}
                  fontFamily="JetBrains Mono"
                >
                  {db}dB
                </text>
              </g>
            );
          })}
          {[20, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 20000].map((gf) => {
            const x = xOf(gf);
            return (
              <g key={gf}>
                <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="rgba(55,53,47,0.07)" />
                <text
                  x={x}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="#64748b"
                  fontFamily="JetBrains Mono"
                >
                  {gf >= 1000 ? `${gf / 1000}k` : gf}
                </text>
              </g>
            );
          })}
          {/* Cutoff marker (always uses sanitized design.params to match plotted curve) */}
          {Number.isFinite(design.params.fc) && (
            <line
              x1={xOf(design.params.fc)}
              y1={padT}
              x2={xOf(design.params.fc)}
              y2={padT + plotH}
              stroke="#3d5afe"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          )}
          {isBandFilter && design.params.fc_high != null && Number.isFinite(design.params.fc_high) && (
            <line
              x1={xOf(design.params.fc_high)}
              y1={padT}
              x2={xOf(design.params.fc_high)}
              y2={padT + plotH}
              stroke="#3d5afe"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          )}
          <path d={magPath} fill="none" stroke="#3d5afe" strokeWidth="2.4" />
        </svg>
      );
    };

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
      const logMax = Math.log10(18000);
      const xOf = (f: number) =>
        padL + ((Math.log10(Math.max(25, Math.min(18000, f))) - logMin) / (logMax - logMin)) * plotW;
      const yOf = (db: number) => padT + ((0 - Math.max(-95, Math.min(0, db))) / 95) * plotH;

      const pathBefore =
        res.spectrum_before.freqs.length > 0
          ? res.spectrum_before.freqs
              .map(
                (f, i) =>
                  `${i === 0 ? 'M' : 'L'}${xOf(f).toFixed(1)},${yOf(res.spectrum_before.mag_db[i] ?? -95).toFixed(1)}`
              )
              .join(' ')
          : '';
      const pathAfter =
        res.spectrum_after.freqs.length > 0
          ? res.spectrum_after.freqs
              .map(
                (f, i) =>
                  `${i === 0 ? 'M' : 'L'}${xOf(f).toFixed(1)},${yOf(res.spectrum_after.mag_db[i] ?? -95).toFixed(1)}`
              )
              .join(' ')
          : '';

      return (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 185 }}>
          {[0, -30, -60, -90].map((db) => {
            const y = yOf(db);
            return (
              <g key={`db-${db}`}>
                <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="rgba(55,53,47,0.08)" />
                <text
                  x={padL - 5}
                  y={y + 3.5}
                  textAnchor="end"
                  fontSize="9.5"
                  fill="#94a3b8"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {db}
                </text>
              </g>
            );
          })}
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
                <text
                  x={x}
                  y={H - 8}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="#64748b"
                  fontFamily="Inter, sans-serif"
                >
                  {band.label}
                </text>
              </g>
            );
          })}
          <path
            d={pathBefore}
            fill="none"
            stroke="rgba(235,87,87,0.65)"
            strokeWidth="1.7"
            strokeDasharray="3 2"
          />
          <path d={pathAfter} fill="none" stroke="#2f9e6e" strokeWidth="2.4" />
        </svg>
      );
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Main Studio 2-Column Layout */}
        <div className="grid-asymmetric">
          {/* Left: Recorder & Musician-Friendly Studio Sound Shaper */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
            <div className="card">
              <div className="card-header">
                <span className="card-title">
                  <Mic size={15} /> Kayıt Kontrolü
                </span>
                <span
                  className={`chip ${isRecording ? 'danger' : isLineInConnected ? 'ok' : ''}`}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  {isRecording ? (
                    <>
                      <span className="rec-pulse-dot" aria-hidden="true" />
                      <span className="mono">
                        KAYITTA · {String(Math.floor(recordingElapsedSec / 60)).padStart(2, '0')}:
                        {String(recordingElapsedSec % 60).padStart(2, '0')}
                      </span>
                    </>
                  ) : isLineInConnected ? (
                    'Klavye Hazır'
                  ) : (
                    'Bağlı Değil'
                  )}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  type="button"
                  className={`btn ${isRecording ? 'btn-danger' : 'btn-primary'}`}
                  disabled={!isLineInConnected && !isRecording}
                  onClick={handleStartStop}
                >
                  {isRecording ? (
                    <>
                      <Square size={14} /> Kaydı Durdur
                    </>
                  ) : (
                    <>
                      <Mic size={14} /> Klavye Kaydını Başlat
                    </>
                  )}
                </button>

                {!isLineInConnected && !isRecording && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      flexWrap: 'wrap',
                      padding: '7px 10px',
                      borderRadius: 8,
                      background: 'var(--panel)',
                      border: '1px solid var(--border)',
                      fontSize: 12,
                      color: 'var(--muted)',
                    }}
                  >
                    <span>Gerçek Casio SA-11 kaydı için Line-In girişini bağlayın.</span>
                    {onConnectLineIn && (
                      <button type="button" className="btn btn-sm btn-primary" onClick={onConnectLineIn}>
                        <PlugZap size={12} aria-hidden="true" /> Line-In Bağlan
                      </button>
                    )}
                  </div>
                )}

                <button type="button" className="btn btn-sm" onClick={handleCreateDemoTake}>
                  <Sparkles size={13} /> Örnek Demo Kaydı Oluştur (Dene)
                </button>
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="card-header" style={{ marginBottom: 0 }}>
                <span className="card-title">
                  <Wand2 size={15} /> Stüdyo Ses Temizleme
                </span>
                <span className="chip ok" style={{ fontSize: 11 }}>
                  {backendOnline ? 'Stüdyo Motoru' : 'Hazır'}
                </span>
              </div>

              {/* 4 One-Click Musician Presets */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <div className="field-label" style={{ marginBottom: 2 }}>
                  Tek Tıkla Hazır Ses Profili
                </div>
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
                        background: isSel ? 'var(--active-bg)' : 'var(--card-bg)',
                        transition: 'all 0.14s ease',
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 750,
                          fontSize: 13,
                          color: isSel ? 'var(--accent)' : 'var(--text-h)',
                        }}
                      >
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
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  borderTop: '1px solid var(--border)',
                  paddingTop: 12,
                }}
              >
                {ftype === 'lowpass' ? (
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12.2,
                        fontWeight: 600,
                        marginBottom: 4,
                      }}
                    >
                      <span>Ton Karakteri (Sıcak ↔ Parlak)</span>
                      <span style={{ color: 'var(--accent)' }}>{brightnessLabel}</span>
                    </div>
                    <input
                      type="range"
                      aria-label="Ton Karakteri (Sıcak ile Parlak arası)"
                      min={2200}
                      max={12000}
                      step={200}
                      value={Math.max(2200, Math.min(12000, fc))}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFc(val);
                        setFcInput(String(val));
                        setActivePresetId('custom');
                      }}
                      style={{ width: '100%' }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--muted)',
                      background: 'var(--panel)',
                      padding: '7px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                    }}
                  >
                    Özel Gelişmiş Filtre aktif: <strong className="mono">{ftype.toUpperCase()}</strong> ({fc}
                    {isBandFilter ? `–${fcHigh}` : ''} Hz). Sürgüyü kullanmak için Low-Pass veya hazır profil
                    seçin.
                  </div>
                )}

                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 12.2,
                      fontWeight: 600,
                      marginBottom: 4,
                    }}
                  >
                    <span>Sessizlik & Dip Hışırtı Temizliği</span>
                    <span style={{ color: 'var(--accent)' }}>{silenceCleanLabel}</span>
                  </div>
                  <input
                    type="range"
                    aria-label="Sessizlik ve Dip Hışırtı Temizliği"
                    min={-64}
                    max={-34}
                    step={2}
                    value={gateDb}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setGateDb(val);
                      setGateDbInput(String(val));
                      setActivePresetId('custom');
                    }}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              {/* 3 Plain Musical Toggles */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7, fontSize: 12.8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={remove50Hz}
                    onChange={(e) => {
                      setRemove50Hz(e.target.checked);
                      setActivePresetId('custom');
                    }}
                  />
                  Priz / Kablo Uğultusunu Temizle
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={removeDc}
                    onChange={(e) => {
                      setRemoveDc(e.target.checked);
                      setActivePresetId('custom');
                    }}
                  />
                  Alt Bas Patlamalarını Yumuşat
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={normalize}
                    onChange={(e) => {
                      setNormalize(e.target.checked);
                      setActivePresetId('custom');
                    }}
                  />
                  Ses Seviyesini Otomatik Dengele
                </label>
              </div>

              {/* Trigger for Full-Width Audio Engineering & DSP Panel (rendered cleanly below with 100% width!) */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <button
                  className={`btn btn-sm ${showAdvanced ? 'btn-primary' : ''}`}
                  style={{ width: '100%', justifyContent: 'center', fontSize: 12.2 }}
                  onClick={() => setShowAdvanced((v) => !v)}
                >
                  <Sliders size={13} />{' '}
                  {showAdvanced
                    ? 'DSP Mühendislik Panelini Kapat ▲'
                    : 'Gelişmiş Ses Mühendisliği & DSP Paneli ▼'}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Recorded Takes & A/B Comparison */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, minWidth: 0 }}>
            <div className="card">
              <div className="card-header">
                <span className="card-title">Kayıtlarım ({takes.length})</span>
                <span className="card-sub">
                  Orijinal ve temizlenmiş halini yan yana dinleyip WAV olarak indir
                </span>
              </div>

              {takes.length === 0 ? (
                <div
                  style={{
                    padding: '30px 14px',
                    textAlign: 'center',
                    color: 'var(--muted)',
                    lineHeight: 1.65,
                  }}
                >
                  Henüz kayıt yok. Klavyeni bağlayıp kayıt alabilir veya sol taraftaki{' '}
                  <strong>"Örnek Demo Kaydı Oluştur (Dene)"</strong> düğmesiyle stüdyo temizliğini hemen test
                  edebilirsin.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {takes.map((t) => {
                    const isSelected = activeTake?.id === t.id;
                    const isConfirmingDelete = confirmDeleteId === t.id;
                    return (
                      <div
                        key={t.id}
                        style={{
                          padding: 14,
                          borderRadius: 10,
                          border: `1.5px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                          background: isSelected ? 'var(--active-bg)' : 'var(--card-bg)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 8,
                          }}
                        >
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedTakeId(t.id)}
                            title="Analiz grafiğini görmek için kaydı seç"
                            style={{
                              background: 'transparent',
                              border: 'none',
                              padding: 0,
                              textAlign: 'left',
                              cursor: 'pointer',
                              flex: '1 1 160px',
                              minWidth: 0,
                            }}
                          >
                            <div style={{ fontWeight: 750, color: 'var(--text-h)' }}>{t.name}</div>
                            <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                              {t.createdAt} • {t.durationSec.toFixed(2)} sn
                            </div>
                          </button>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              className="btn btn-sm btn-primary"
                              disabled={processingId !== null}
                              onClick={() => void handleCleanTake(t)}
                            >
                              <Wand2 size={13} />{' '}
                              {processingId === t.id ? 'Temizleniyor...' : 'Kaydı Temizle & Parlat'}
                            </button>
                            <a
                              className="btn btn-sm"
                              href={t.cleanedUrl ?? t.rawUrl}
                              download={`${t.name.replace(/\s+/g, '_')}.wav`}
                            >
                              <Download size={13} /> WAV İndir
                            </a>
                            {onDeleteTake && (
                              <button
                                type="button"
                                className={`btn btn-sm ${isConfirmingDelete ? 'btn-danger' : ''}`}
                                title={
                                  isConfirmingDelete
                                    ? 'Kalıcı olarak silmek için tekrar tıklayın'
                                    : 'Kaydı Sil'
                                }
                                aria-label={
                                  isConfirmingDelete
                                    ? `${t.name} kaydını silmeyi onayla`
                                    : `${t.name} kaydını sil`
                                }
                                onClick={() => {
                                  if (!isConfirmingDelete) {
                                    setConfirmDeleteId(t.id);
                                    return;
                                  }
                                  setConfirmDeleteId(null);
                                  if (selectedTakeId === t.id) setSelectedTakeId(null);
                                  onDeleteTake(t.id);
                                }}
                              >
                                <Trash2 size={13} aria-hidden="true" />
                                {isConfirmingDelete && <span>Sil?</span>}
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid-2" style={{ marginTop: 12, gap: 10 }}>
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 12,
                                fontWeight: 650,
                                color: 'var(--danger)',
                                marginBottom: 4,
                              }}
                            >
                              Orijinal Kayıt
                            </div>
                            <audio controls src={t.rawUrl} style={{ width: '100%', height: 32 }} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{ fontSize: 12, fontWeight: 650, color: 'var(--ok)', marginBottom: 4 }}
                            >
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
                    );
                  })}
                </div>
              )}
            </div>

            {activeTake?.dspResult && (
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Ses Rengi Karşılaştırması (Önce / Sonra)</span>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <span className="chip danger">Kesikli Kırmızı: Orijinal</span>
                    <span className="chip ok">Yeşil: Temizlenmiş</span>
                  </div>
                </div>
                {renderToneComparison(activeTake.dspResult)}
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                  <span className="chip mono">
                    RMS: {activeTake.dspResult.metrics.before_rms_db.toFixed(1)} →{' '}
                    {activeTake.dspResult.metrics.after_rms_db.toFixed(1)} dBFS
                  </span>
                  <span className="chip mono">
                    Peak: {activeTake.dspResult.metrics.before_peak_db.toFixed(1)} →{' '}
                    {activeTake.dspResult.metrics.after_peak_db.toFixed(1)} dBFS
                  </span>
                  <span className="chip mono">
                    fs: {(activeTake.dspResult.sample_rate / 1000).toFixed(1)} kHz
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* FULL-WIDTH EXPANDABLE AUDIO ENGINEERING & DSP PANEL (Never overflows!) */}
        {showAdvanced && (
          <div
            className="card"
            style={{
              border: '1.5px solid rgba(61, 90, 254, 0.28)',
              background: 'var(--panel)',
              padding: '20px 22px',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <div
                  style={{
                    fontWeight: 800,
                    fontSize: 16,
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <Activity size={17} /> Gelişmiş Ses Mühendisliği & Sıfır-Fazlı Aktif Filtre (DSP) Paneli
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>
                  Mühendisler ve meraklılar için tam parametrik IIR filtre tasarımı (`sosfiltfilt`), canlı
                  Bode genlik tepkisi ve kademe analizi.
                </div>
              </div>
              <button className="btn btn-sm" onClick={() => setShowAdvanced(false)}>
                <X size={13} /> Paneli Kapat
              </button>
            </div>

            {/* Spacious Auto-Fit Control Grid — Zero Overflow! */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                gap: 12,
              }}
            >
              <div className="field" style={{ marginBottom: 0, minWidth: 0 }}>
                <label className="field-label">Filtre Yaklaşımı</label>
                <select
                  className="select"
                  style={{ width: '100%', minWidth: 0 }}
                  value={approx}
                  onChange={(e) => {
                    setApprox(e.target.value as ApproximationType);
                    setActivePresetId('custom');
                  }}
                >
                  <option value="bessel">Bessel (Lineer Faz / Transient)</option>
                  <option value="butterworth">Butterworth (Maksimum Düz)</option>
                  <option value="cheby1">Chebyshev I (Keskin Geçiş)</option>
                  <option value="cheby2">Chebyshev II (Ters Ripple)</option>
                  <option value="ellip">Elliptic / Cauer (En Keskin)</option>
                </select>
              </div>

              <div className="field" style={{ marginBottom: 0, minWidth: 0 }}>
                <label className="field-label">Yanıt Tipi</label>
                <select
                  className="select"
                  style={{ width: '100%', minWidth: 0 }}
                  value={ftype}
                  onChange={(e) => {
                    setFtype(e.target.value as FilterResponseType);
                    setActivePresetId('custom');
                  }}
                >
                  <option value="lowpass">Low-Pass (Alçak Geçiren)</option>
                  <option value="highpass">High-Pass (Yüksek Geçiren)</option>
                  <option value="bandpass">Band-Pass (Bant Geçiren)</option>
                  <option value="bandstop">Band-Stop (Bant Durduran)</option>
                </select>
              </div>

              <div className="field" style={{ marginBottom: 0, minWidth: 0 }}>
                <label className="field-label">
                  {isBandFilter ? 'Alt Kesim f₁ (Hz)' : 'Kesim Frekansı f_c (Hz)'}
                </label>
                <input
                  className="input mono"
                  style={{ width: '100%', minWidth: 0 }}
                  type="text"
                  inputMode="numeric"
                  value={fcInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setFcInput(raw);
                    const num = Number(raw);
                    if (raw.trim() !== '' && Number.isFinite(num) && num >= 40 && num <= 18000) {
                      setFc(num);
                      setActivePresetId('custom');
                    }
                  }}
                  onBlur={() => {
                    const num = Number(fcInput.trim());
                    const clamped =
                      fcInput.trim() !== '' && Number.isFinite(num)
                        ? Math.max(40, Math.min(18000, Math.round(num)))
                        : fc;
                    setFc(clamped);
                    setFcInput(String(clamped));
                  }}
                />
              </div>

              {isBandFilter && (
                <div className="field" style={{ marginBottom: 0, minWidth: 0 }}>
                  <label className="field-label">Üst Kesim f₂ (Hz)</label>
                  <input
                    className="input mono"
                    style={{ width: '100%', minWidth: 0 }}
                    type="text"
                    inputMode="numeric"
                    value={fcHighInput}
                    onChange={(e) => {
                      const raw = e.target.value;
                      setFcHighInput(raw);
                      const num = Number(raw);
                      if (raw.trim() !== '' && Number.isFinite(num) && num >= 200 && num <= 20000) {
                        setFcHigh(num);
                        setActivePresetId('custom');
                      }
                    }}
                    onBlur={() => {
                      const num = Number(fcHighInput.trim());
                      const clamped =
                        fcHighInput.trim() !== '' && Number.isFinite(num)
                          ? Math.max(200, Math.min(20000, Math.round(num)))
                          : fcHigh;
                      setFcHigh(clamped);
                      setFcHighInput(String(clamped));
                    }}
                  />
                </div>
              )}

              <div className="field" style={{ marginBottom: 0, minWidth: 0 }}>
                <label className="field-label">Filtre Derecesi (N = 2..8)</label>
                <input
                  className="input mono"
                  style={{ width: '100%', minWidth: 0 }}
                  type="text"
                  inputMode="numeric"
                  value={orderInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setOrderInput(raw);
                    const num = Number(raw);
                    if (raw.trim() !== '' && Number.isFinite(num) && num >= 1 && num <= 8) {
                      setOrder(Math.round(num));
                      setActivePresetId('custom');
                    }
                  }}
                  onBlur={() => {
                    const num = Number(orderInput.trim());
                    const clamped =
                      orderInput.trim() !== '' && Number.isFinite(num)
                        ? Math.max(1, Math.min(8, Math.round(num)))
                        : order;
                    setOrder(clamped);
                    setOrderInput(String(clamped));
                  }}
                />
              </div>

              <div className="field" style={{ marginBottom: 0, minWidth: 0 }}>
                <label className="field-label">Noise Gate Eşiği (dB)</label>
                <input
                  className="input mono"
                  style={{ width: '100%', minWidth: 0 }}
                  type="text"
                  inputMode="numeric"
                  value={gateDbInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setGateDbInput(raw);
                    if (raw !== '' && raw !== '-') {
                      const num = Number(raw);
                      if (Number.isFinite(num) && num >= -96 && num <= -10) {
                        setGateDb(num);
                        setActivePresetId('custom');
                      }
                    }
                  }}
                  onBlur={() => {
                    const trimmed = gateDbInput.trim();
                    const num = Number(trimmed);
                    const clamped =
                      trimmed !== '' && trimmed !== '-' && Number.isFinite(num)
                        ? Math.max(-96, Math.min(-10, num))
                        : gateDb;
                    setGateDb(clamped);
                    setGateDbInput(String(clamped));
                    if (clamped !== gateDb) setActivePresetId('custom');
                  }}
                />
              </div>

              <div className="field" style={{ marginBottom: 0, minWidth: 0 }}>
                <label className="field-label">Passband Ripple r_p (dB)</label>
                <input
                  className="input mono"
                  style={{ width: '100%', minWidth: 0 }}
                  type="text"
                  inputMode="decimal"
                  value={rpInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setRpInput(raw);
                    const num = Number(raw);
                    if (raw.trim() !== '' && Number.isFinite(num) && num >= 0.1 && num <= 6) {
                      setRp(num);
                      setActivePresetId('custom');
                    }
                  }}
                  onBlur={() => {
                    const num = Number(rpInput.trim());
                    const clamped =
                      rpInput.trim() !== '' && Number.isFinite(num)
                        ? Math.max(0.1, Math.min(6, Number(num.toFixed(2))))
                        : rp;
                    setRp(clamped);
                    setRpInput(String(clamped));
                  }}
                />
              </div>

              <div className="field" style={{ marginBottom: 0, minWidth: 0 }}>
                <label className="field-label">Stopband Bastırma r_s (dB)</label>
                <input
                  className="input mono"
                  style={{ width: '100%', minWidth: 0 }}
                  type="text"
                  inputMode="numeric"
                  value={rsInput}
                  onChange={(e) => {
                    const raw = e.target.value;
                    setRsInput(raw);
                    const num = Number(raw);
                    if (raw.trim() !== '' && Number.isFinite(num) && num >= 20 && num <= 90) {
                      setRs(num);
                      setActivePresetId('custom');
                    }
                  }}
                  onBlur={() => {
                    const num = Number(rsInput.trim());
                    const clamped =
                      rsInput.trim() !== '' && Number.isFinite(num)
                        ? Math.max(20, Math.min(90, Math.round(num)))
                        : rs;
                    setRs(clamped);
                    setRsInput(String(clamped));
                  }}
                />
              </div>
            </div>

            {/* Live Bode Magnitude Plot + Active Biquad / SOS Stage Breakdown */}
            {designPreview && (
              <div className="grid-study-split" style={{ gap: 16, alignItems: 'start' }}>
                <div
                  style={{
                    background: 'var(--card-bg)',
                    borderRadius: 10,
                    padding: 14,
                    border: '1px solid var(--border)',
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                      flexWrap: 'wrap',
                      gap: 6,
                    }}
                  >
                    <span style={{ fontWeight: 750, fontSize: 13, color: 'var(--text-h)' }}>
                      📈 Canlı Bode Genlik Tepkisi |H(jω)| (dB)
                    </span>
                    <span className="chip accent mono" style={{ fontSize: 11 }}>
                      {designPreview.params.approx.toUpperCase()} · {designPreview.params.ftype.toUpperCase()}{' '}
                      · N={designPreview.params.order} · fc={designPreview.params.fc}
                      {isBandFilter && designPreview.params.fc_high != null
                        ? `–${designPreview.params.fc_high}`
                        : ''}{' '}
                      Hz
                    </span>
                  </div>
                  {renderBodePreview(designPreview)}
                </div>

                <div
                  style={{
                    background: 'var(--card-bg)',
                    borderRadius: 10,
                    padding: 14,
                    border: '1px solid var(--border)',
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ fontWeight: 750, fontSize: 13, color: 'var(--text-h)' }}>
                    🔧 SOS Kademe & Biquad Özeti ({designPreview.stages.length} Kademe)
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                      maxHeight: 160,
                      overflowY: 'auto',
                    }}
                  >
                    {designPreview.stages.map((st) => (
                      <div
                        key={st.stage}
                        className="mono"
                        style={{
                          fontSize: 11.8,
                          padding: '7px 10px',
                          borderRadius: 7,
                          background: 'var(--panel)',
                          border: '1px solid var(--border)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 8,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span>
                          <strong>Kademe {st.stage}</strong> ({st.order}. der.)
                        </span>
                        <span>
                          f₀={Math.round(st.f0_hz)} Hz · Q={st.q.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div style={{ fontSize: 11.8, color: 'var(--muted)', lineHeight: 1.5 }}>
                    İşleme motoru:{' '}
                    <strong>
                      {backendOnline
                        ? 'Python SciPy sosfiltfilt (Sıfır-Fazlı)'
                        : 'Tarayıcı Sıfır-Fazlı SOS Kaskadı'}
                    </strong>{' '}
                    ·{remove50Hz ? ' 50/100/150 Hz Notch Aktif' : ' Notch Kapalı'} ·{' '}
                    {normalize ? ' Peak -1.0 dBFS' : ' Ham Kazanç'}
                    {!backendOnline && (approx === 'ellip' || approx === 'cheby2') && (
                      <div style={{ marginTop: 4, color: 'var(--warn)' }}>
                        Not: Tarayıcı yedeğinde {approx === 'ellip' ? 'Eliptik' : 'Chebyshev II'} sıfırları
                        yaklaşık olarak modellenir; tam SciPy sıfır/kutup hesabı için yerel Python motorunu
                        başlatabilirsiniz.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);
