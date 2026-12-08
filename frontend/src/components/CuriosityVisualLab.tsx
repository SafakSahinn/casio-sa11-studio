// Meraklısına: İnteraktif Dalga Grafikleri, Harmonik Spektrum, ADSR, 12-TET Eğrisi & Beşliler Çemberi
// Tamamen saf SVG tabanlı, sıfır gecikmeli görsel akustik ve matematik laboratuvarı

import React, { useState } from 'react';

export type CuriosityVisualType =
  | 'wave_vs_noise'
  | 'harmonics_adsr'
  | 'rhythm_tree'
  | 'consonance_waves'
  | 'log_freq_curve'
  | 'circle_of_fifths'
  | 'staff_spectrogram';

interface CuriosityVisualLabProps {
  visualType: CuriosityVisualType;
}

const FIFTHS_CLOCK = [
  { maj: 'C', min: 'Am', acc: '0', deg: 0 },
  { maj: 'G', min: 'Em', acc: '1♯', deg: 30 },
  { maj: 'D', min: 'Bm', acc: '2♯', deg: 60 },
  { maj: 'A', min: 'F♯m', acc: '3♯', deg: 90 },
  { maj: 'E', min: 'C♯m', acc: '4♯', deg: 120 },
  { maj: 'B', min: 'G♯m', acc: '5♯', deg: 150 },
  { maj: 'F♯/G♭', min: 'D♯m', acc: '6♯/♭', deg: 180 },
  { maj: 'D♭', min: 'B♭m', acc: '5♭', deg: 210 },
  { maj: 'A♭', min: 'Fm', acc: '4♭', deg: 240 },
  { maj: 'E♭', min: 'Cm', acc: '3♭', deg: 270 },
  { maj: 'B♭', min: 'Gm', acc: '2♭', deg: 300 },
  { maj: 'F', min: 'Dm', acc: '1♭', deg: 330 },
];

function buildSinePath(
  x0: number,
  y0: number,
  w: number,
  amp: number,
  cycles: number,
  harmonics: Array<{ k: number; a: number }> = [{ k: 1, a: 1 }]
): string {
  const pts: string[] = [];
  const steps = 160;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + t * w;
    let yVal = 0;
    for (const h of harmonics) {
      yVal += h.a * Math.sin(2 * Math.PI * cycles * h.k * t);
    }
    const y = y0 - yVal * amp;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

function buildNoisePath(x0: number, y0: number, w: number, amp: number): string {
  const pts: string[] = [];
  const steps = 110;
  // Deterministic pseudo-random wave so React renders remain pure
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (i / steps) * w;
    const seed = Math.sin(i * 12.9898) * 43758.5453;
    const rnd = (seed - Math.floor(seed)) * 2 - 1;
    const y = y0 - rnd * amp;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export const CuriosityVisualLab: React.FC<CuriosityVisualLabProps> = ({ visualType }) => {
  const [ratioMode, setRatioMode] = useState<'octave' | 'fifth' | 'maj3' | 'min3' | 'dissonant'>('fifth');
  const [timbreMode, setTimbreMode] = useState<'piano' | 'flute' | 'organ'>('piano');
  const [selectedKeyIdx, setSelectedKeyIdx] = useState<number>(0);

  if (visualType === 'wave_vs_noise') {
    return (
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          📊 Zaman Domeni Dalga Grafiği: Periyodik Müzikal Ses vs. Gürültü vs. Sessizlik
        </div>
        <svg viewBox="0 0 600 155" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Panel 1: Musical Periodic Wave */}
          <rect x="4" y="8" width="188" height="138" rx="8" fill="#f7f9ff" stroke="rgba(61,90,254,0.22)" />
          <text x="14" y="25" fontSize="11" fontWeight="700" fill="#3d5afe">Müzikal Ses (440 Hz)</text>
          <line x1="14" y1="82" x2="182" y2="82" stroke="#d5d8e5" strokeDasharray="3 3" />
          <path d={buildSinePath(14, 82, 168, 28, 3, [{ k: 1, a: 0.78 }, { k: 2, a: 0.28 }, { k: 3, a: 0.12 }])} fill="none" stroke="#3d5afe" strokeWidth="2.2" />
          <text x="14" y="136" fontSize="10" fill="#6b7280">Düzenli T periyodu → net nota</text>

          {/* Panel 2: White Noise */}
          <rect x="206" y="8" width="188" height="138" rx="8" fill="#fffaf5" stroke="rgba(217,119,6,0.25)" />
          <text x="216" y="25" fontSize="11" fontWeight="700" fill="#d97706">Beyaz Gürültü (Aperiodik)</text>
          <line x1="216" y1="82" x2="384" y2="82" stroke="#e5dfd5" strokeDasharray="3 3" />
          <path d={buildNoisePath(216, 82, 168, 34)} fill="none" stroke="#d97706" strokeWidth="1.5" />
          <text x="216" y="136" fontSize="10" fill="#6b7280">Tekrar yok → belirsiz perde</text>

          {/* Panel 3: Silence */}
          <rect x="408" y="8" width="188" height="138" rx="8" fill="#f6fbf8" stroke="rgba(47,158,110,0.25)" />
          <text x="418" y="25" fontSize="11" fontWeight="700" fill="#2f9e6e">Sessizlik (Es / Sus)</text>
          <line x1="418" y1="82" x2="586" y2="82" stroke="#2f9e6e" strokeWidth="2.5" />
          <text x="418" y="136" fontSize="10" fill="#6b7280">A(t) = 0 · ölçülü zaman boşluğu</text>
        </svg>
      </div>
    );
  }

  if (visualType === 'harmonics_adsr') {
    const specs: Record<'piano' | 'flute' | 'organ', { label: string; bars: number[]; adsr: string }> = {
      piano: { label: 'Piyano (Keskin çekiç atağı + zengin harmonikler)', bars: [100, 62, 44, 30, 18, 10], adsr: 'M 20,108 L 32,26 L 90,62 L 180,82 L 245,108' },
      flute: { label: 'Flüt (Yumuşak nefes atağı + saf sinüse yakın)', bars: [100, 22, 8, 3, 1, 0], adsr: 'M 20,108 L 72,38 L 105,46 L 205,46 L 245,108' },
      organ: { label: 'Kilise Orgu (Anlık atak + sabit sürdürülen harmonikler)', bars: [92, 86, 65, 72, 40, 52], adsr: 'M 20,108 L 28,32 L 42,32 L 222,32 L 245,108' },
    };
    const cur = specs[timbreMode];
    return (
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🎨 Tını Grafiği: Harmonik Spektrum & ADSR Zaman Zarfı
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['piano', 'flute', 'organ'] as const).map((m) => (
              <button key={m} className={`btn btn-sm ${timbreMode === m ? 'btn-primary' : ''}`} style={{ padding: '3px 9px', fontSize: 11.5 }} onClick={() => setTimbreMode(m)}>
                {m === 'piano' ? 'Piyano' : m === 'flute' ? 'Flüt' : 'Org'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 11.8, color: 'var(--muted)', marginBottom: 8 }}>{cur.label}</div>
        <svg viewBox="0 0 600 132" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Harmonic Spectrum */}
          <rect x="4" y="4" width="286" height="124" rx="8" fill="#f7f9ff" stroke="rgba(61,90,254,0.2)" />
          <text x="14" y="20" fontSize="10.5" fontWeight="700" fill="#3d5afe">Harmonik Genlik Dağılımı (f₀ … 6f₀)</text>
          <line x1="20" y1="106" x2="274" y2="106" stroke="#cbd5e1" />
          {cur.bars.map((val, i) => {
            const h = Math.round((val / 100) * 74);
            const x = 32 + i * 40;
            return (
              <g key={i}>
                <rect x={x} y={106 - h} width="22" height={h} rx="4" fill={i === 0 ? '#3d5afe' : '#818cf8'} />
                <text x={x + 11} y="120" textAnchor="middle" fontSize="10" fill="#475569">
                  {i === 0 ? 'f₀' : `${i + 1}f₀`}
                </text>
              </g>
            );
          })}

          {/* ADSR Envelope */}
          <g transform="translate(304, 0)">
            <rect x="4" y="4" width="290" height="124" rx="8" fill="#f6fbf8" stroke="rgba(47,158,110,0.22)" />
            <text x="14" y="20" fontSize="10.5" fontWeight="700" fill="#2f9e6e">ADSR Zarfı (Attack · Decay · Sustain · Release)</text>
            <line x1="20" y1="108" x2="265" y2="108" stroke="#cbd5e1" />
            <path d={cur.adsr} fill="none" stroke="#2f9e6e" strokeWidth="2.8" strokeLinejoin="round" />
            <text x="34" y="121" fontSize="9.5" fill="#475569">A (Atak)</text>
            <text x="86" y="121" fontSize="9.5" fill="#475569">D (Düşüş)</text>
            <text x="146" y="121" fontSize="9.5" fill="#475569">S (Tutma)</text>
            <text x="214" y="121" fontSize="9.5" fill="#475569">R (Bitiş)</text>
          </g>
        </svg>
      </div>
    );
  }

  if (visualType === 'consonance_waves') {
    const ratios: Record<typeof ratioMode, { label: string; r: number; note: string }> = {
      octave: { label: 'Oktav (2:1)', r: 2, note: 'Do4 + Do5 · Mükemmel üst üste binme' },
      fifth: { label: 'Tam 5’li (3:2)', r: 1.5, note: 'Do4 + Sol4 · Çok temiz ve güçlü uyum' },
      maj3: { label: 'Büyük 3’lü (5:4)', r: 1.25, note: 'Do4 + Mi4 · Sıcak, parlak majör uyum' },
      min3: { label: 'Küçük 3’lü (6:5)', r: 1.2, note: 'Mi4 + Sol4 · Yumuşak, duygusal uyum' },
      dissonant: { label: 'Küçük 2’li (16:15)', r: 1.066, note: 'Do4 + Do♯4 · Güçlü vuru (beating) ve gerilim' },
    };
    const cur = ratios[ratioMode];
    return (
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🌊 Dalga Girişimi (Süperpozisyon): Konsonans vs. Disonans
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(Object.keys(ratios) as Array<keyof typeof ratios>).map((k) => (
              <button
                key={k}
                className={`btn btn-sm ${ratioMode === k ? 'btn-primary' : ''}`}
                style={{ padding: '3px 8px', fontSize: 11 }}
                onClick={() => setRatioMode(k)}
              >
                {ratios[k].label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 11.8, color: 'var(--muted)', marginBottom: 8 }}>{cur.note}</div>
        <svg viewBox="0 0 600 140" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="132" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          <line x1="16" y1="70" x2="584" y2="70" stroke="#e2e8f0" strokeDasharray="4 4" />
          {/* Wave 1 */}
          <path d={buildSinePath(16, 70, 568, 22, 4, [{ k: 1, a: 1 }])} fill="none" stroke="rgba(61,90,254,0.35)" strokeWidth="1.5" />
          {/* Wave 2 */}
          <path d={buildSinePath(16, 70, 568, 22, 4 * cur.r, [{ k: 1, a: 1 }])} fill="none" stroke="rgba(47,158,110,0.4)" strokeWidth="1.5" />
          {/* Summed Wave */}
          <path
            d={buildSinePath(16, 70, 568, 22, 4, [{ k: 1, a: 1 }, { k: cur.r, a: 1 }])}
            fill="none"
            stroke={ratioMode === 'dissonant' ? '#eb5757' : '#3d5afe'}
            strokeWidth="2.5"
          />
          <text x="18" y="20" fontSize="10" fill="#475569">İnce çizgiler: 2 ayrı nota · Kalın çizgi: Kulak zarında oluşan toplam bileşke dalga</text>
        </svg>
      </div>
    );
  }

  if (visualType === 'log_freq_curve') {
    const notes = [
      { name: 'F3', hz: 174.6, midi: 53 },
      { name: 'C4', hz: 261.6, midi: 60 },
      { name: 'A4', hz: 440.0, midi: 69 },
      { name: 'C5', hz: 523.3, midi: 72 },
      { name: 'C6', hz: 1046.5, midi: 84 },
    ];
    const mapX = (m: number) => 46 + ((m - 53) / (84 - 53)) * 520;
    const mapY = (hz: number) => 122 - ((hz - 150) / (1100 - 150)) * 96;
    const curvePts: string[] = [];
    for (let m = 53; m <= 84; m++) {
      const hz = 440 * Math.pow(2, (m - 69) / 12);
      curvePts.push(`${m === 53 ? 'M' : 'L'}${mapX(m).toFixed(1)},${mapY(hz).toFixed(1)}`);
    }
    return (
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          📈 Casio SA-11 (F3 → C6) Üstel Frekans Eğrisi: f(n) = 440 · 2^((n−69)/12)
        </div>
        <svg viewBox="0 0 600 150" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="142" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          <line x1="46" y1="122" x2="574" y2="122" stroke="#cbd5e1" />
          <line x1="46" y1="20" x2="46" y2="122" stroke="#cbd5e1" />
          <path d={curvePts.join(' ')} fill="none" stroke="#3d5afe" strokeWidth="2.6" />
          {notes.map((n) => {
            const cx = mapX(n.midi);
            const cy = mapY(n.hz);
            return (
              <g key={n.name}>
                <line x1={cx} y1={cy} x2={cx} y2={122} stroke="rgba(61,90,254,0.2)" strokeDasharray="3 3" />
                <circle cx={cx} cy={cy} r="4.5" fill="#3d5afe" />
                <text x={cx} y={cy - 8} textAnchor="middle" fontSize="10" fontWeight="700" fill="#191919">
                  {n.name} ({Math.round(n.hz)}Hz)
                </text>
                <text x={cx} y={137} textAnchor="middle" fontSize="9.5" fill="#64748b">
                  MIDI {n.midi}
                </text>
              </g>
            );
          })}
          <text x="10" y="34" fontSize="9.5" fill="#64748b">Hz</text>
        </svg>
      </div>
    );
  }

  if (visualType === 'circle_of_fifths') {
    const sel = FIFTHS_CLOCK[selectedKeyIdx];
    const leftIdx = (selectedKeyIdx + 11) % 12;
    const rightIdx = (selectedKeyIdx + 1) % 12;
    return (
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          🕒 İnteraktif Beşliler Çemberi (Circle of Fifths · Tıklayıp Ton Seçin)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
          <svg viewBox="0 0 260 260" style={{ width: 225, height: 225, flexShrink: 0 }}>
            <circle cx="130" cy="130" r="114" fill="#f8faff" stroke="rgba(61,90,254,0.25)" strokeWidth="1.5" />
            <circle cx="130" cy="130" r="72" fill="#ffffff" stroke="rgba(55,53,47,0.14)" strokeWidth="1.2" />
            {FIFTHS_CLOCK.map((item, idx) => {
              const rad = ((item.deg - 90) * Math.PI) / 180;
              const xMaj = 130 + 93 * Math.cos(rad);
              const yMaj = 130 + 93 * Math.sin(rad);
              const xMin = 130 + 55 * Math.cos(rad);
              const yMin = 130 + 55 * Math.sin(rad);
              const isSel = idx === selectedKeyIdx;
              const isNeighbor = idx === leftIdx || idx === rightIdx;
              return (
                <g
                  key={item.maj}
                  role="button"
                  tabIndex={0}
                  aria-label={`${item.maj} Majör / ${item.min} (${item.acc})`}
                  onClick={() => setSelectedKeyIdx(idx)}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      setSelectedKeyIdx(idx);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <circle
                    cx={xMaj}
                    cy={yMaj}
                    r={isSel ? 18 : 15}
                    fill={isSel ? '#3d5afe' : isNeighbor ? '#e0e7ff' : '#fff'}
                    stroke={isSel ? '#3d5afe' : isNeighbor ? '#6366f1' : '#cbd5e1'}
                    strokeWidth="1.5"
                  />
                  <text x={xMaj} y={yMaj + 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill={isSel ? '#fff' : '#191919'}>
                    {item.maj}
                  </text>
                  <text x={xMin} y={yMin + 3.5} textAnchor="middle" fontSize="9.5" fontWeight={isSel ? '800' : '600'} fill={isSel ? '#3d5afe' : '#64748b'}>
                    {item.min}
                  </text>
                </g>
              );
            })}
            <text x="130" y="126" textAnchor="middle" fontSize="11" fontWeight="800" fill="#3d5afe">{sel.maj} / {sel.min}</text>
            <text x="130" y="141" textAnchor="middle" fontSize="10" fill="#64748b">Donanım: {sel.acc}</text>
          </svg>

          <div style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
            <div style={{ fontWeight: 800, color: 'var(--text-h)' }}>
              Seçili Ton: <span style={{ color: 'var(--accent)' }}>{sel.maj} Majör</span> · İlgili Minör: <strong>{sel.min}</strong>
            </div>
            <div>• <strong>Ton Donanımı:</strong> {sel.acc}</div>
            <div>• <strong>Subdominant (IV · Sol Komşu):</strong> {FIFTHS_CLOCK[leftIdx].maj}</div>
            <div>• <strong>Dominant (V · Sağ Komşu):</strong> {FIFTHS_CLOCK[rightIdx].maj}</div>
            <div style={{ fontSize: 12.2, color: 'var(--muted)', lineHeight: 1.55 }}>
              Saat yönünde her adım +1 Tam Beşli (+7 yarım ses mod 12) ve +1 Diyez ekler; saat yönünün tersi her adım +1 Bemol ekler. Komşu 3 ton (IV–I–V) bir şarkının en uyumlu temel akorlarıdır!
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'rhythm_tree') {
    return (
      <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          🌳 İkili Ritim Bölme Ağacı (Binary Subdivision · 4/4 Ölçü)
        </div>
        <svg viewBox="0 0 600 142" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Row 1: Whole */}
          <rect x="10" y="8" width="580" height="24" rx="5" fill="#3d5afe" />
          <text x="300" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">1 × Birlik Nota (4 Vuruş)</text>

          {/* Row 2: Half */}
          {[0, 1].map((i) => (
            <g key={i}>
              <rect x={10 + i * 292} y="40" width="288" height="24" rx="5" fill="#6366f1" />
              <text x={154 + i * 292} y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">İkilik (2 Vuruş)</text>
            </g>
          ))}

          {/* Row 3: Quarter */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={10 + i * 146} y="72" width="142" height="24" rx="5" fill="#2f9e6e" />
              <text x={81 + i * 146} y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">Dörtlük (1)</text>
            </g>
          ))}

          {/* Row 4: Eighth */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i}>
              <rect x={10 + i * 73} y="104" width="69" height="24" rx="5" fill="#d97706" />
              <text x={44 + i * 73} y="120" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">½ (Ti)</text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // Default: staff_spectrogram
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
      <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
        📐 Porte = Zaman (X) × Logaritmik Frekans (Y) Koordinat Sistemi
      </div>
      <svg viewBox="0 0 600 132" style={{ width: '100%', height: 'auto', display: 'block' }}>
        <rect x="2" y="4" width="596" height="124" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
        {/* 5 staff lines */}
        {[34, 48, 62, 76, 90].map((y, idx) => (
          <g key={y}>
            <line x1="60" y1={y} x2="575" y2={y} stroke="#94a3b8" strokeWidth="1.1" />
            <text x="52" y={y + 3.5} textAnchor="end" fontSize="9.5" fill="#64748b">
              {['F5', 'D5', 'B4', 'G4', 'E4'][idx]}
            </text>
          </g>
        ))}
        {/* Ascending notes plotted as (t, log f) */}
        {[
          { x: 110, y: 104, label: 'C4 (262Hz)' },
          { x: 200, y: 90, label: 'E4 (330Hz)' },
          { x: 295, y: 76, label: 'G4 (392Hz)' },
          { x: 390, y: 55, label: 'C5 (523Hz)' },
          { x: 495, y: 34, label: 'F5 (698Hz)' },
        ].map((p) => (
          <g key={p.label}>
            <circle cx={p.x} cy={p.y} r="6" fill="#3d5afe" />
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#191919">{p.label}</text>
          </g>
        ))}
        <text x="315" y="120" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3d5afe">Zaman Ekseni (Soldan Sağa →)</text>
      </svg>
    </div>
  );
};
