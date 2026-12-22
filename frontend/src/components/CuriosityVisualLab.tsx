// Meraklısına: İnteraktif Dalga Grafikleri, Harmonik Spektrum, ADSR, 12-TET Eğrisi & Beşliler Çemberi
// Tamamen saf SVG tabanlı, sıfır gecikmeli görsel akustik ve matematik laboratuvarı

import React, { useEffect, useState } from 'react';

export type CuriosityVisualType =
  | 'wave_vs_noise'
  | 'harmonics_adsr'
  | 'rhythm_tree'
  | 'consonance_waves'
  | 'log_freq_curve'
  | 'circle_of_fifths'
  | 'staff_spectrogram'
  | 'z12_clock_plr'
  | 'modes_wheel'
  | 'voice_leading_graph'
  | 'makam_koma_ruler'
  | 'musical_form_blocks'
  | 'hand_fingering_map'
  | 'grand_staff_symmetry'
  | 'expression_roadmap';

interface CuriosityVisualLabProps {
  visualType: CuriosityVisualType;
  lessonId?: string;
  onPreviewChord?: (midis: number[]) => void;
  onPreviewScale?: (midis: number[]) => void;
}

const PC_NAMES_TR = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];

const MODES_LADDER: Array<{
  id: string;
  name: string;
  brightness: string;
  alteration: string;
  characteristicPc: number;
  mood: string;
  semitones: number[];
}> = [
  {
    id: 'lydian',
    name: 'Lydian',
    brightness: 'En Parlak (+1)',
    alteration: '♯4 (Fa♯)',
    characteristicPc: 6,
    mood: 'Rüya gibi, uzay/film müziği (E.T., Simpsonlar)',
    semitones: [0, 2, 4, 6, 7, 9, 11, 12],
  },
  {
    id: 'ionian',
    name: 'Ionian (Majör)',
    brightness: 'Parlak (0)',
    alteration: 'Doğal',
    characteristicPc: 4,
    mood: 'Neşeli, dengeli, kararlı klasik majör',
    semitones: [0, 2, 4, 5, 7, 9, 11, 12],
  },
  {
    id: 'mixolydian',
    name: 'Mixolydian',
    brightness: 'Sıcak (-1)',
    alteration: '♭7 (Si♭)',
    characteristicPc: 10,
    mood: 'Rock, folk, blues ve enerjik macera',
    semitones: [0, 2, 4, 5, 7, 9, 10, 12],
  },
  {
    id: 'dorian',
    name: 'Dorian',
    brightness: 'Dengeli Minör (-2)',
    alteration: '♭3, ♭7 (doğal 6!)',
    characteristicPc: 9,
    mood: 'Caz, funk, lo-fi ve sofistike hüzün',
    semitones: [0, 2, 3, 5, 7, 9, 10, 12],
  },
  {
    id: 'aeolian',
    name: 'Aeolian (Doğal Minör)',
    brightness: 'Hüzünlü (-3)',
    alteration: '♭3, ♭6, ♭7',
    characteristicPc: 8,
    mood: 'Duygusal pop, rock ve klasik minör',
    semitones: [0, 2, 3, 5, 7, 8, 10, 12],
  },
  {
    id: 'phrygian',
    name: 'Phrygian (Kürdi)',
    brightness: 'Karanlık (-4)',
    alteration: '♭2, ♭3, ♭6, ♭7',
    characteristicPc: 1,
    mood: 'Flamenko, Anadolu Kürdi, gerilimli epik',
    semitones: [0, 1, 3, 5, 7, 8, 10, 12],
  },
  {
    id: 'locrian',
    name: 'Locrian',
    brightness: 'En Karanlık (-5)',
    alteration: '♭2, ♭3, ♭5, ♭6, ♭7',
    characteristicPc: 6,
    mood: 'Eksik 5’li (C–G♭) yüzünden yüksek gerginlik',
    semitones: [0, 1, 3, 5, 6, 8, 10, 12],
  },
];

const VOICE_LEADING_PRESETS: Array<{
  id: string;
  label: string;
  desc: string;
  chords: Array<{ symbol: string; voices: number[] }>;
}> = [
  {
    id: 'inversions',
    label: 'C → F/C → G/B → C (Çevrimler)',
    desc: 'Ortak ses sabit kalır; diğer parmaklar yalnızca 1–2 yarım ses kayar.',
    chords: [
      { symbol: 'C', voices: [60, 64, 67] },
      { symbol: 'F/C', voices: [60, 65, 69] },
      { symbol: 'G/B', voices: [59, 62, 67] },
      { symbol: 'C', voices: [60, 64, 67] },
    ],
  },
  {
    id: 'jazz_251',
    label: 'Dm7 → G7 → Cmaj7 (Caz Kılavuz Sesler)',
    desc: 'Dm7’nin 7’lisi (Do) → G7’nin 3’lüsüne (Si), G7’nin 7’lisi (Fa) → Cmaj7’nin 3’lüsüne (Mi) yarım ses iner!',
    chords: [
      { symbol: 'Dm7', voices: [62, 65, 69, 72] },
      { symbol: 'G7', voices: [62, 65, 67, 71] },
      { symbol: 'Cmaj7', voices: [60, 64, 67, 71] },
    ],
  },
  {
    id: 'chromatic',
    label: 'C → C♯°7 → Dm → G/B → C (Kromatik)',
    desc: 'Bas hattı Do → Do♯ → Re diye kromatik tırmanır; C♯°7 (Do♯–Mi–Sol–Si♭) akoru Dm’ye mıknatıs gibi çekilir.',
    chords: [
      { symbol: 'C', voices: [60, 64, 67] },
      { symbol: 'C♯°7', voices: [61, 64, 67, 70] },
      { symbol: 'Dm', voices: [62, 65, 69] },
      { symbol: 'G/B', voices: [59, 62, 67] },
      { symbol: 'C', voices: [60, 64, 67] },
    ],
  },
  {
    id: 'suspensions',
    label: 'Csus4 → C → Gsus4 → G (4–3 Süspansiyon)',
    desc: '4. derece (Fa) yeni akorda asılı kalır, ardından sadece 1 yarım ses aşağı (Mi) inerek çözülür.',
    chords: [
      { symbol: 'Csus4', voices: [60, 65, 67] },
      { symbol: 'C', voices: [60, 64, 67] },
      { symbol: 'Gsus4', voices: [55, 60, 62] },
      { symbol: 'G', voices: [55, 59, 62] },
    ],
  },
];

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

export const CuriosityVisualLab: React.FC<CuriosityVisualLabProps> = ({
  visualType,
  lessonId,
  onPreviewChord,
  onPreviewScale,
}) => {
  const [ratioMode, setRatioMode] = useState<'octave' | 'fifth' | 'maj3' | 'min3' | 'dissonant'>('fifth');
  const [timbreMode, setTimbreMode] = useState<'piano' | 'flute' | 'organ'>('piano');
  const [selectedKeyIdx, setSelectedKeyIdx] = useState<number>(0);

  // Interactive Z12 Neo-Riemannian PLR state
  const [plrTriad, setPlrTriad] = useState<{ root: number; quality: 'maj' | 'min' }>({
    root: 0,
    quality: 'maj',
  });
  const [plrTrail, setPlrTrail] = useState<string[]>(['C']);

  // Interactive 7 Church Modes Ladder state
  const [selectedModeIdx, setSelectedModeIdx] = useState<number>(3); // Default Dorian

  // Interactive Voice Leading Graph state (context-aware default by lessonId)
  const [vlPresetIdx, setVlPresetIdx] = useState<number>(0);

  useEffect(() => {
    if (lessonId === 'read-30-jazz-pop-ii-v-i') setVlPresetIdx(1);
    else if (lessonId === 'read-32-chromatic-harmony') setVlPresetIdx(2);
    else if (lessonId === 'read-25-counterpoint-melody') setVlPresetIdx(3);
    else setVlPresetIdx(0);
  }, [lessonId]);

  // Interactive states for new dedicated labs (Makam, Musical Forms, Hand Crossing)
  const [makamKey, setMakamKey] = useState<'hicaz' | 'kurdi' | 'nihavend'>('hicaz');
  const [formKey, setFormKey] = useState<'binary' | 'ternary' | 'rondo' | 'sonata'>('rondo');
  const [handMode, setHandMode] = useState<'position' | 'crossing'>('position');

  if (visualType === 'wave_vs_noise') {
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          📊 Zaman Domeni Dalga Grafiği: Periyodik Müzikal Ses vs. Gürültü vs. Sessizlik
        </div>
        <svg viewBox="0 0 600 155" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Panel 1: Musical Periodic Wave */}
          <rect x="4" y="8" width="188" height="138" rx="8" fill="#f7f9ff" stroke="rgba(61,90,254,0.22)" />
          <text x="14" y="25" fontSize="11" fontWeight="700" fill="#3d5afe">
            Müzikal Ses (440 Hz)
          </text>
          <line x1="14" y1="82" x2="182" y2="82" stroke="#d5d8e5" strokeDasharray="3 3" />
          <path
            d={buildSinePath(14, 82, 168, 28, 3, [
              { k: 1, a: 0.78 },
              { k: 2, a: 0.28 },
              { k: 3, a: 0.12 },
            ])}
            fill="none"
            stroke="#3d5afe"
            strokeWidth="2.2"
          />
          <text x="14" y="136" fontSize="10" fill="#6b7280">
            Düzenli T periyodu → net nota
          </text>

          {/* Panel 2: White Noise */}
          <rect x="206" y="8" width="188" height="138" rx="8" fill="#fffaf5" stroke="rgba(217,119,6,0.25)" />
          <text x="216" y="25" fontSize="11" fontWeight="700" fill="#d97706">
            Beyaz Gürültü (Aperiodik)
          </text>
          <line x1="216" y1="82" x2="384" y2="82" stroke="#e5dfd5" strokeDasharray="3 3" />
          <path d={buildNoisePath(216, 82, 168, 34)} fill="none" stroke="#d97706" strokeWidth="1.5" />
          <text x="216" y="136" fontSize="10" fill="#6b7280">
            Tekrar yok → belirsiz perde
          </text>

          {/* Panel 3: Silence */}
          <rect x="408" y="8" width="188" height="138" rx="8" fill="#f6fbf8" stroke="rgba(47,158,110,0.25)" />
          <text x="418" y="25" fontSize="11" fontWeight="700" fill="#2f9e6e">
            Sessizlik (Es / Sus)
          </text>
          <line x1="418" y1="82" x2="586" y2="82" stroke="#2f9e6e" strokeWidth="2.5" />
          <text x="418" y="136" fontSize="10" fill="#6b7280">
            A(t) = 0 · ölçülü zaman boşluğu
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'harmonics_adsr') {
    const specs: Record<'piano' | 'flute' | 'organ', { label: string; bars: number[]; adsr: string }> = {
      piano: {
        label: 'Piyano (Keskin çekiç atağı + zengin harmonikler)',
        bars: [100, 62, 44, 30, 18, 10],
        adsr: 'M 20,108 L 32,26 L 90,62 L 180,82 L 245,108',
      },
      flute: {
        label: 'Flüt (Yumuşak nefes atağı + saf sinüse yakın)',
        bars: [100, 22, 8, 3, 1, 0],
        adsr: 'M 20,108 L 72,38 L 105,46 L 205,46 L 245,108',
      },
      organ: {
        label: 'Kilise Orgu (Anlık atak + sabit sürdürülen harmonikler)',
        bars: [92, 86, 65, 72, 40, 52],
        adsr: 'M 20,108 L 28,32 L 42,32 L 222,32 L 245,108',
      },
    };
    const cur = specs[timbreMode];
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🎨 Tını Grafiği: Harmonik Spektrum & ADSR Zaman Zarfı
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            {(['piano', 'flute', 'organ'] as const).map((m) => (
              <button
                key={m}
                className={`btn btn-sm ${timbreMode === m ? 'btn-primary' : ''}`}
                style={{ padding: '3px 9px', fontSize: 11.5 }}
                onClick={() => setTimbreMode(m)}
              >
                {m === 'piano' ? 'Piyano' : m === 'flute' ? 'Flüt' : 'Org'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 11.8, color: 'var(--muted)', marginBottom: 8 }}>{cur.label}</div>
        <svg viewBox="0 0 600 132" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Harmonic Spectrum */}
          <rect x="4" y="4" width="286" height="124" rx="8" fill="#f7f9ff" stroke="rgba(61,90,254,0.2)" />
          <text x="14" y="20" fontSize="10.5" fontWeight="700" fill="#3d5afe">
            Harmonik Genlik Dağılımı (f₀ … 6f₀)
          </text>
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
            <text x="14" y="20" fontSize="10.5" fontWeight="700" fill="#2f9e6e">
              ADSR Zarfı (Attack · Decay · Sustain · Release)
            </text>
            <line x1="20" y1="108" x2="265" y2="108" stroke="#cbd5e1" />
            <path d={cur.adsr} fill="none" stroke="#2f9e6e" strokeWidth="2.8" strokeLinejoin="round" />
            <text x="34" y="121" fontSize="9.5" fill="#475569">
              A (Atak)
            </text>
            <text x="86" y="121" fontSize="9.5" fill="#475569">
              D (Düşüş)
            </text>
            <text x="146" y="121" fontSize="9.5" fill="#475569">
              S (Tutma)
            </text>
            <text x="214" y="121" fontSize="9.5" fill="#475569">
              R (Bitiş)
            </text>
          </g>
        </svg>
      </div>
    );
  }

  if (visualType === 'consonance_waves') {
    const ratios: Record<typeof ratioMode, { label: string; r: number; note: string; midis: number[] }> = {
      octave: { label: 'Oktav (2:1)', r: 2, note: 'Do4 + Do5 · Mükemmel üst üste binme', midis: [60, 72] },
      fifth: {
        label: 'Tam 5’li (3:2)',
        r: 1.5,
        note: 'Do4 + Sol4 · Çok temiz ve güçlü uyum',
        midis: [60, 67],
      },
      maj3: {
        label: 'Büyük 3’lü (5:4)',
        r: 1.25,
        note: 'Do4 + Mi4 · Sıcak, parlak majör uyum',
        midis: [60, 64],
      },
      min3: {
        label: 'Küçük 3’lü (6:5)',
        r: 1.2,
        note: 'Mi4 + Sol4 · Yumuşak, duygusal uyum',
        midis: [64, 67],
      },
      dissonant: {
        label: 'Küçük 2’li (16:15)',
        r: 1.066,
        note: 'Do4 + Do♯4 · Güçlü vuru (beating) ve gerilim',
        midis: [60, 61],
      },
    };
    const cur = ratios[ratioMode];
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🌊 Dalga Girişimi (Süperpozisyon): Konsonans vs. Disonans
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(Object.keys(ratios) as Array<keyof typeof ratios>).map((k) => (
              <button
                key={k}
                className={`btn btn-sm ${ratioMode === k ? 'btn-primary' : ''}`}
                style={{ padding: '3px 8px', fontSize: 11 }}
                onClick={() => {
                  setRatioMode(k);
                  onPreviewChord?.(ratios[k].midis);
                }}
              >
                {ratios[k].label}
              </button>
            ))}
            {onPreviewChord && (
              <button
                className="btn btn-sm btn-ok"
                style={{ padding: '3px 8px', fontSize: 11 }}
                onClick={() => onPreviewChord(cur.midis)}
              >
                🔊 Aralığı Dinle
              </button>
            )}
          </div>
        </div>
        <div style={{ fontSize: 11.8, color: 'var(--muted)', marginBottom: 8 }}>{cur.note}</div>
        <svg viewBox="0 0 600 140" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="132" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          <line x1="16" y1="70" x2="584" y2="70" stroke="#e2e8f0" strokeDasharray="4 4" />
          {/* Wave 1 */}
          <path
            d={buildSinePath(16, 70, 568, 22, 4, [{ k: 1, a: 1 }])}
            fill="none"
            stroke="rgba(61,90,254,0.35)"
            strokeWidth="1.5"
          />
          {/* Wave 2 */}
          <path
            d={buildSinePath(16, 70, 568, 22, 4 * cur.r, [{ k: 1, a: 1 }])}
            fill="none"
            stroke="rgba(47,158,110,0.4)"
            strokeWidth="1.5"
          />
          {/* Summed Wave */}
          <path
            d={buildSinePath(16, 70, 568, 22, 4, [
              { k: 1, a: 1 },
              { k: cur.r, a: 1 },
            ])}
            fill="none"
            stroke={ratioMode === 'dissonant' ? '#eb5757' : '#3d5afe'}
            strokeWidth="2.5"
          />
          <text x="18" y="20" fontSize="10" fill="#475569">
            İnce çizgiler: 2 ayrı nota · Kalın çizgi: Kulak zarında oluşan toplam bileşke dalga
          </text>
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
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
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
            const placeBelow = n.midi === 69; // Avoid overlapping A4 (440Hz) with C5 (523Hz)
            return (
              <g key={n.name}>
                <line x1={cx} y1={cy} x2={cx} y2={122} stroke="rgba(61,90,254,0.2)" strokeDasharray="3 3" />
                <circle cx={cx} cy={cy} r="4.5" fill="#3d5afe" />
                <text
                  x={cx}
                  y={placeBelow ? cy + 15 : cy - 8}
                  textAnchor="middle"
                  fontSize="9.8"
                  fontWeight="700"
                  fill="#191919"
                >
                  {n.name} ({Math.round(n.hz)}Hz)
                </text>
                <text x={cx} y={137} textAnchor="middle" fontSize="9.5" fill="#64748b">
                  MIDI {n.midi}
                </text>
              </g>
            );
          })}
          <text x="10" y="34" fontSize="9.5" fill="#64748b">
            Hz
          </text>
        </svg>
      </div>
    );
  }

  if (visualType === 'circle_of_fifths') {
    const sel = FIFTHS_CLOCK[selectedKeyIdx];
    const leftIdx = (selectedKeyIdx + 11) % 12;
    const rightIdx = (selectedKeyIdx + 1) % 12;
    const fifthsRootPc = (idx: number) => (idx * 7) % 12;
    const majTriad = (idx: number) => {
      const r = 60 + fifthsRootPc(idx);
      const base = r > 72 ? r - 12 : r;
      return [base, base + 4, base + 7];
    };
    const relMinTriad = (idx: number) => {
      const r = 60 + ((fifthsRootPc(idx) + 9) % 12);
      const base = r > 72 ? r - 12 : r;
      return [base, base + 3, base + 7];
    };
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          🕒 İnteraktif Beşliler Çemberi (Circle of Fifths · Tıklayıp Ton Seçin &amp; Dinleyin)
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
          <svg viewBox="0 0 260 260" style={{ width: 225, height: 225, flexShrink: 0 }}>
            <circle
              cx="130"
              cy="130"
              r="114"
              fill="#f8faff"
              stroke="rgba(61,90,254,0.25)"
              strokeWidth="1.5"
            />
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
                  onClick={() => {
                    setSelectedKeyIdx(idx);
                    onPreviewChord?.(majTriad(idx));
                  }}
                  onKeyDown={(ev) => {
                    if (ev.key === 'Enter' || ev.key === ' ') {
                      ev.preventDefault();
                      setSelectedKeyIdx(idx);
                      onPreviewChord?.(majTriad(idx));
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
                  <text
                    x={xMaj}
                    y={yMaj + 4}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="800"
                    fill={isSel ? '#fff' : '#191919'}
                  >
                    {item.maj}
                  </text>
                  <text
                    x={xMin}
                    y={yMin + 3.5}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight={isSel ? '800' : '600'}
                    fill={isSel ? '#3d5afe' : '#64748b'}
                  >
                    {item.min}
                  </text>
                </g>
              );
            })}
            <text x="130" y="126" textAnchor="middle" fontSize="11" fontWeight="800" fill="#3d5afe">
              {sel.maj} / {sel.min}
            </text>
            <text x="130" y="141" textAnchor="middle" fontSize="10" fill="#64748b">
              Donanım: {sel.acc}
            </text>
          </svg>

          <div
            style={{ flex: 1, minWidth: 220, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}
          >
            <div style={{ fontWeight: 800, color: 'var(--text-h)' }}>
              Seçili Ton: <span style={{ color: 'var(--accent)' }}>{sel.maj} Majör</span> · İlgili Minör:{' '}
              <strong>{sel.min}</strong>
            </div>
            <div>
              • <strong>Ton Donanımı:</strong> {sel.acc}
            </div>
            <div>
              • <strong>Subdominant (IV · Sol Komşu):</strong> {FIFTHS_CLOCK[leftIdx].maj}
            </div>
            <div>
              • <strong>Dominant (V · Sağ Komşu):</strong> {FIFTHS_CLOCK[rightIdx].maj}
            </div>
            {onPreviewChord && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                <button
                  className="btn btn-sm btn-primary"
                  style={{ padding: '3px 9px', fontSize: 11.2 }}
                  onClick={() => onPreviewChord(majTriad(selectedKeyIdx))}
                >
                  🔊 {sel.maj} Majör
                </button>
                <button
                  className="btn btn-sm"
                  style={{ padding: '3px 9px', fontSize: 11.2 }}
                  onClick={() => onPreviewChord(relMinTriad(selectedKeyIdx))}
                >
                  🔊 {sel.min} (İlgili Minör)
                </button>
              </div>
            )}
            <div style={{ fontSize: 12.2, color: 'var(--muted)', lineHeight: 1.55 }}>
              Saat yönünde her adım +1 Tam Beşli (+7 yarım ses mod 12) ve +1 Diyez ekler; saat yönünün tersi
              her adım +1 Bemol ekler. Komşu 3 ton (IV–I–V) bir şarkının en uyumlu temel akorlarıdır!
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'rhythm_tree') {
    const isAksakLesson = lessonId === 'read-17b-aksak-syncopation';
    if (isAksakLesson) {
      return (
        <div
          style={{
            background: 'var(--card-bg)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            padding: 14,
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
            🥁 Anadolu Aksak Ölçü Blokları: 7/8 (2+2+3) ve 9/8 (2+2+2+3)
          </div>
          <svg viewBox="0 0 600 132" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <text x="12" y="20" fontSize="10.5" fontWeight="800" fill="#3d5afe">
              7/8 Aksak (Horon / Türkü) — Kısa (2) + Kısa (2) + Uzun (3):
            </text>
            <rect x="12" y="28" width="160" height="28" rx="6" fill="#3d5afe" />
            <text x="92" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
              1–2 (Kısa · 2♪)
            </text>
            <rect x="178" y="28" width="160" height="28" rx="6" fill="#6366f1" />
            <text x="258" y="46" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
              3–4 (Kısa · 2♪)
            </text>
            <rect x="344" y="28" width="244" height="28" rx="6" fill="#d97706" />
            <text x="466" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">
              5–6–7 (UZUN AKSAMA · 3♪)
            </text>

            <text x="12" y="80" fontSize="10.5" fontWeight="800" fill="#2f9e6e">
              9/8 Aksak (Zeybek / Çökertme) — 2 + 2 + 2 + 3:
            </text>
            <rect x="12" y="88" width="124" height="28" rx="6" fill="#2f9e6e" />
            <text x="74" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">
              1–2 (2♪)
            </text>
            <rect x="142" y="88" width="124" height="28" rx="6" fill="#2f9e6e" />
            <text x="204" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">
              3–4 (2♪)
            </text>
            <rect x="272" y="88" width="124" height="28" rx="6" fill="#2f9e6e" />
            <text x="334" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">
              5–6 (2♪)
            </text>
            <rect x="402" y="88" width="186" height="28" rx="6" fill="#d97706" />
            <text x="495" y="106" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#fff">
              7–8–9 (UZUN · 3♪)
            </text>
          </svg>
        </div>
      );
    }
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          🌳 İkili Ritim Bölme Ağacı (Binary Subdivision · 4/4 Ölçü)
        </div>
        <svg viewBox="0 0 600 142" style={{ width: '100%', height: 'auto', display: 'block' }}>
          {/* Row 1: Whole */}
          <rect x="10" y="8" width="580" height="24" rx="5" fill="#3d5afe" />
          <text x="300" y="24" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#fff">
            1 × Birlik Nota (4 Vuruş)
          </text>

          {/* Row 2: Half */}
          {[0, 1].map((i) => (
            <g key={i}>
              <rect x={10 + i * 292} y="40" width="288" height="24" rx="5" fill="#6366f1" />
              <text x={154 + i * 292} y="56" textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">
                İkilik (2 Vuruş)
              </text>
            </g>
          ))}

          {/* Row 3: Quarter */}
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={10 + i * 146} y="72" width="142" height="24" rx="5" fill="#2f9e6e" />
              <text x={81 + i * 146} y="88" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#fff">
                Dörtlük (1)
              </text>
            </g>
          ))}

          {/* Row 4: Eighth */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i}>
              <rect x={10 + i * 73} y="104" width="69" height="24" rx="5" fill="#d97706" />
              <text x={44 + i * 73} y="120" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                ½ (Ti)
              </text>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (visualType === 'z12_clock_plr') {
    const triadPcs = [
      plrTriad.root,
      (plrTriad.root + (plrTriad.quality === 'maj' ? 4 : 3)) % 12,
      (plrTriad.root + 7) % 12,
    ];
    const triadName = `${PC_NAMES_TR[plrTriad.root]}${plrTriad.quality === 'min' ? 'm' : ''}`;
    const toMidis = (root: number, quality: 'maj' | 'min') => {
      const base = 60 + root;
      const r = base > 71 ? base - 12 : base;
      return [r, r + (quality === 'maj' ? 4 : 3), r + 7];
    };
    const applyOp = (op: 'P' | 'L' | 'R' | 'RESET') => {
      let next: { root: number; quality: 'maj' | 'min' };
      if (op === 'RESET') {
        next = { root: 0, quality: 'maj' };
        setPlrTriad(next);
        setPlrTrail(['C']);
        onPreviewChord?.(toMidis(next.root, next.quality));
        return;
      }
      if (op === 'P') {
        next = { root: plrTriad.root, quality: plrTriad.quality === 'maj' ? 'min' : 'maj' };
      } else if (op === 'R') {
        next =
          plrTriad.quality === 'maj'
            ? { root: (plrTriad.root + 9) % 12, quality: 'min' }
            : { root: (plrTriad.root + 3) % 12, quality: 'maj' };
      } else {
        // L (Leading-Tone Exchange)
        next =
          plrTriad.quality === 'maj'
            ? { root: (plrTriad.root + 4) % 12, quality: 'min' }
            : { root: (plrTriad.root + 8) % 12, quality: 'maj' };
      }
      const nextLabel = `${PC_NAMES_TR[next.root]}${next.quality === 'min' ? 'm' : ''}`;
      setPlrTriad(next);
      setPlrTrail((prev) => [...prev.slice(-5), `${op}→${nextLabel}`]);
      onPreviewChord?.(toMidis(next.root, next.quality));
    };

    const cx = 115;
    const cy = 115;
    const radius = 84;
    const ptOf = (pc: number) => {
      const angle = ((pc * 30 - 90) * Math.PI) / 180;
      return { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
    };
    const polyPts = triadPcs
      .map((pc) => {
        const p = ptOf(pc);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');

    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🕒 İnteraktif ℤ₁₂ Perde Saati & Canlı Neo-Riemannian (P / L / R) Dönüşümü (Thomas Fiore)
          </span>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              className="btn btn-sm btn-primary"
              style={{ padding: '3px 10px', fontSize: 11.5 }}
              onClick={() => applyOp('P')}
            >
              P (Paralel · ±1)
            </button>
            <button
              className="btn btn-sm btn-primary"
              style={{ padding: '3px 10px', fontSize: 11.5 }}
              onClick={() => applyOp('L')}
            >
              L (Yeden · ±1)
            </button>
            <button
              className="btn btn-sm btn-primary"
              style={{ padding: '3px 10px', fontSize: 11.5 }}
              onClick={() => applyOp('R')}
            >
              R (İlgili · ±2)
            </button>
            <button
              className="btn btn-sm"
              style={{ padding: '3px 9px', fontSize: 11.5 }}
              onClick={() => onPreviewChord?.(toMidis(plrTriad.root, plrTriad.quality))}
            >
              🔊 Dinle
            </button>
            <button
              className="btn btn-sm"
              style={{ padding: '3px 9px', fontSize: 11.5 }}
              onClick={() => applyOp('RESET')}
            >
              Sıfırla (C)
            </button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
          <svg viewBox="0 0 230 230" style={{ width: 220, height: 220, flexShrink: 0 }}>
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="#f8faff"
              stroke="rgba(61,90,254,0.22)"
              strokeWidth="1.5"
            />
            <polygon
              points={polyPts}
              fill={plrTriad.quality === 'maj' ? 'rgba(61, 90, 254, 0.2)' : 'rgba(217, 119, 6, 0.2)'}
              stroke={plrTriad.quality === 'maj' ? '#3d5afe' : '#d97706'}
              strokeWidth="2.4"
            />
            {Array.from({ length: 12 }, (_, pc) => {
              const p = ptOf(pc);
              const active = triadPcs.includes(pc);
              const isRoot = pc === plrTriad.root;
              return (
                <g key={pc}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={active ? 16 : 14}
                    fill={isRoot ? '#3d5afe' : active ? '#2f9e6e' : '#ffffff'}
                    stroke={active ? 'none' : '#cbd5e1'}
                    strokeWidth="1.2"
                  />
                  <text
                    x={p.x}
                    y={p.y + 3}
                    textAnchor="middle"
                    fontSize={active ? 8.8 : 7.8}
                    fontWeight="700"
                    fill={active ? '#ffffff' : '#475569'}
                  >
                    {pc}:{PC_NAMES_TR[pc]}
                  </text>
                </g>
              );
            })}
            <text
              x={cx}
              y={cy - 3}
              textAnchor="middle"
              fontSize="18"
              fontWeight="800"
              fill={plrTriad.quality === 'maj' ? '#3d5afe' : '#d97706'}
            >
              {triadName}
            </text>
            <text x={cx} y={cy + 14} textAnchor="middle" fontSize="10" fill="#64748b">
              {`{${triadPcs.join(', ')}}`}
            </text>
          </svg>
          <div style={{ flex: '1 1 220px', display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13 }}>
            <div>
              <strong>Aktif Akor:</strong>{' '}
              <span className="chip accent" style={{ fontWeight: 800 }}>
                {triadName}
              </span>{' '}
              <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
                mod 12 = {`{${triadPcs.join(', ')}}`} ({triadPcs.map((p) => PC_NAMES_TR[p]).join(' – ')})
              </span>
            </div>
            <div style={{ fontSize: 12.6, color: 'var(--text)', lineHeight: 1.55 }}>
              • <strong>P</strong>, <strong>L</strong> ve <strong>R</strong> düğmelerine bastığında 3 köşeden
              2’si sabit kalır, yalnızca tek bir köşe saat üzerinde kayarak üçgeni yansıtır (simetri grubu{' '}
              <em>D</em>₁₂)!
            </div>
            <div
              style={{
                background: 'var(--side)',
                padding: '8px 10px',
                borderRadius: 8,
                border: '1px solid var(--border)',
                fontSize: 12,
              }}
            >
              <strong>Dönüşüm İzi:</strong>{' '}
              <span className="mono" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                {plrTrail.join('  ')}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'modes_wheel') {
    const activeMode = MODES_LADDER[selectedModeIdx] ?? MODES_LADDER[0];
    const modeMidis = activeMode.semitones.map((s) => 60 + s);
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🌈 7 Kilise Modu Parlaklık Merdiveni (Do Kökü Üzerinde Lydian → Locrian)
          </span>
          <button
            className="btn btn-sm btn-primary"
            style={{ padding: '3px 10px', fontSize: 11.5 }}
            onClick={() => onPreviewScale?.(modeMidis)}
          >
            🔊 {activeMode.name} Dinle
          </button>
        </div>

        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginBottom: 10 }}>
          {MODES_LADDER.map((m, i) => (
            <button
              key={m.id}
              className={`btn btn-sm ${selectedModeIdx === i ? 'btn-primary' : ''}`}
              style={{ padding: '4px 9px', fontSize: 11.5 }}
              onClick={() => {
                setSelectedModeIdx(i);
                onPreviewScale?.(m.semitones.map((s) => 60 + s));
              }}
            >
              {m.name}
            </button>
          ))}
        </div>

        <svg viewBox="0 0 600 84" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="76" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          {Array.from({ length: 13 }, (_, s) => {
            const inMode = activeMode.semitones.includes(s);
            const isChar = s === activeMode.characteristicPc;
            const isRoot = s === 0 || s === 12;
            const x = 18 + s * 44;
            const noteLabel = PC_NAMES_TR[s % 12] + (s === 12 ? '5' : '4');
            return (
              <g key={s}>
                <rect
                  x={x}
                  y={14}
                  width={36}
                  height={56}
                  rx={6}
                  fill={isChar ? '#d97706' : isRoot ? '#3d5afe' : inMode ? '#2f9e6e' : '#e2e8f0'}
                  opacity={inMode ? 1 : 0.45}
                />
                <text
                  x={x + 18}
                  y={40}
                  textAnchor="middle"
                  fontSize="10.5"
                  fontWeight="800"
                  fill={inMode ? '#fff' : '#64748b'}
                >
                  {noteLabel}
                </text>
                <text
                  x={x + 18}
                  y={58}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill={inMode ? '#f8fafc' : '#94a3b8'}
                >
                  +{s}
                </text>
              </g>
            );
          })}
        </svg>
        <div
          style={{ fontSize: 12.2, fontWeight: 600, color: 'var(--text-h)', marginTop: 8, lineHeight: 1.5 }}
        >
          <strong style={{ color: 'var(--accent)' }}>{activeMode.name}</strong> ({activeMode.brightness}) ·
          Karakteristik Renk: <strong style={{ color: 'var(--warn)' }}>{activeMode.alteration}</strong> —{' '}
          {activeMode.mood}
        </div>
      </div>
    );
  }

  if (visualType === 'voice_leading_graph') {
    const preset = VOICE_LEADING_PRESETS[vlPresetIdx] ?? VOICE_LEADING_PRESETS[0];
    const allMidis = preset.chords.flatMap((c) => c.voices);
    const minM = Math.min(...allMidis) - 1;
    const maxM = Math.max(...allMidis) + 1;
    const span = Math.max(1, maxM - minM);
    const voiceColors = ['#3d5afe', '#2f9e6e', '#d97706', '#dc2626'];
    const colCount = preset.chords.length;
    const colX = (i: number) => 62 + (colCount > 1 ? (i / (colCount - 1)) * 476 : 238);
    const midiY = (m: number) => 122 - ((m - minM) / span) * 86;

    // Total Taxicab voice-leading work
    let totalMotion = 0;
    for (let i = 1; i < preset.chords.length; i++) {
      const prevV = preset.chords[i - 1].voices;
      const curV = preset.chords[i].voices;
      const n = Math.min(prevV.length, curV.length);
      for (let v = 0; v < n; v++) totalMotion += Math.abs(curV[v] - prevV[v]);
    }

    const voiceCount = Math.min(...preset.chords.map((c) => c.voices.length));

    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🧵 Ses Yönlendirmesi (Voice Leading) Çizgesi · Toplam Hareket: {totalMotion} yarım ses
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {VOICE_LEADING_PRESETS.map((p, idx) => (
              <button
                key={p.id}
                className={`btn btn-sm ${vlPresetIdx === idx ? 'btn-primary' : ''}`}
                style={{ padding: '3px 9px', fontSize: 11.2 }}
                onClick={() => setVlPresetIdx(idx)}
              >
                {p.label.split(' (')[0]}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
          {preset.desc} (Akor başlıklarına tıklayıp sesi dinleyebilirsin.)
        </div>
        <svg viewBox="0 0 600 156" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="148" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          {/* Voice connection lines + semitone deltas */}
          {Array.from({ length: voiceCount }, (_, vIdx) => (
            <g key={`voice-${vIdx}`}>
              {preset.chords.slice(0, -1).map((ch, cIdx) => {
                const nextCh = preset.chords[cIdx + 1];
                const m1 = ch.voices[vIdx];
                const m2 = nextCh.voices[vIdx];
                const x1 = colX(cIdx);
                const y1 = midiY(m1);
                const x2 = colX(cIdx + 1);
                const y2 = midiY(m2);
                const delta = m2 - m1;
                const color = voiceColors[vIdx % voiceColors.length];
                return (
                  <g key={`seg-${vIdx}-${cIdx}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={color}
                      strokeWidth={delta === 0 ? 2.4 : 2}
                      strokeDasharray={delta === 0 ? '5 3' : undefined}
                    />
                    <text
                      x={(x1 + x2) / 2}
                      y={(y1 + y2) / 2 - 4}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="700"
                      fill={color}
                    >
                      {delta === 0 ? '0 (sabit)' : delta > 0 ? `+${delta}` : `${delta}`}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}

          {/* Chord columns & clickable dots */}
          {preset.chords.map((ch, cIdx) => {
            const x = colX(cIdx);
            return (
              <g
                key={`col-${cIdx}`}
                style={{ cursor: onPreviewChord ? 'pointer' : 'default' }}
                onClick={() => onPreviewChord?.(ch.voices)}
              >
                <line x1={x} y1={28} x2={x} y2={132} stroke="rgba(148,163,184,0.35)" strokeDasharray="2 3" />
                <rect x={x - 28} y={8} width={56} height={19} rx={5} fill="#3d5afe" />
                <text x={x} y={21} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#ffffff">
                  {ch.symbol}
                </text>
                {ch.voices.map((m, vIdx) => {
                  const y = midiY(m);
                  const color = voiceColors[vIdx % voiceColors.length];
                  return (
                    <g key={`dot-${cIdx}-${vIdx}`}>
                      <circle cx={x} cy={y} r={5.5} fill={color} stroke="#ffffff" strokeWidth="1.5" />
                      <text x={x + 9} y={y + 3} fontSize="8.8" fontWeight="700" fill="#334155">
                        {PC_NAMES_TR[((m % 12) + 12) % 12]}
                        {Math.floor(m / 12) - 1}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })}
          <text x="300" y="146" textAnchor="middle" fontSize="9.8" fill="#64748b">
            Kesikli çizgi = ortak sabit ses (0 hareket) · Düz çizgi = en yakın yarım/tam ses geçişi
          </text>
        </svg>
      </div>
    );
  }

  // Dedicated Lab 1: Turkish Makam & 53-TET Koma Ruler (Step 41)
  if (visualType === 'makam_koma_ruler') {
    const makams: Record<
      'hicaz' | 'kurdi' | 'nihavend',
      { title: string; formula: string; desc: string; midis: number[]; noteNames: string[] }
    > = {
      hicaz: {
        title: 'Re Hicaz Dizisi [1, 3, 1, 2]',
        formula: 'Re – Mi♭ – Fa♯ – Sol – La – Si♭ – Do – Re',
        desc: 'Mi♭→Fa♯ arasındaki 3 yarım seslik (Artık 2’li) sıçrama karakteristik Hicaz rengini verir; perdesiz sazlarda Mi♭ yaklaşık +1 koma tiz, Fa♯ −1 koma pest duyulur.',
        midis: [62, 63, 66, 67, 69, 70, 72, 74],
        noteNames: ['Re', 'Mi♭', 'Fa♯', 'Sol', 'La', 'Si♭', 'Do', 'Re'],
      },
      kurdi: {
        title: 'Re Kürdi Dizisi (Phrygian)',
        formula: 'Re – Mi♭ – Fa – Sol – La – Si♭ – Do – Re',
        desc: '12-TET Batı Phrygian modu ile neredeyse birebir örtüşür; Casio SA-11’de en doğal çalınan Anadolu makamlarından biridir.',
        midis: [62, 63, 65, 67, 69, 70, 72, 74],
        noteNames: ['Re', 'Mi♭', 'Fa', 'Sol', 'La', 'Si♭', 'Do', 'Re'],
      },
      nihavend: {
        title: 'Re Nihavend (Minör Renk)',
        formula: 'Re – Mi – Fa – Sol – La – Si♭ – Do♯ – Re',
        desc: 'Batı Armonik/Doğal Minörü ile doğrudan akrabadır; Türk sanat müziği ve modern pop bestelerinde en sık kullanılan duygusal köprüdür.',
        midis: [62, 64, 65, 67, 69, 70, 73, 74],
        noteNames: ['Re', 'Mi', 'Fa', 'Sol', 'La', 'Si♭', 'Do♯', 'Re'],
      },
    };
    const cur = makams[makamKey];
    const xOfCent = (c: number) => 28 + (c / 1200) * 544;
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🌙 12-TET (100¢) vs. 53-TET Türk Müziği Koma Cetveli (1 Koma ≈ 22.6¢)
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(['hicaz', 'kurdi', 'nihavend'] as const).map((k) => (
              <button
                key={k}
                className={`btn btn-sm ${makamKey === k ? 'btn-primary' : ''}`}
                style={{ padding: '3px 9px', fontSize: 11.2 }}
                onClick={() => {
                  setMakamKey(k);
                  onPreviewScale?.(makams[k].midis);
                }}
              >
                {k === 'hicaz' ? 'Re Hicaz' : k === 'kurdi' ? 'Re Kürdi' : 'Re Nihavend'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
          <strong>{cur.title}:</strong> {cur.desc}
        </div>
        <svg viewBox="0 0 600 132" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="124" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          {/* 53-TET subtle koma ticks */}
          {Array.from({ length: 54 }, (_, k) => {
            const x = xOfCent((k * 1200) / 53);
            return (
              <line
                key={`km-${k}`}
                x1={x}
                y1={52}
                x2={x}
                y2={62}
                stroke="rgba(217,119,6,0.38)"
                strokeWidth={k % 9 === 0 ? 1.5 : 0.7}
              />
            );
          })}
          {/* Main ruler line */}
          <line x1="28" y1="62" x2="572" y2="62" stroke="#334155" strokeWidth="1.6" />
          {/* 12-TET semitone ticks */}
          {Array.from({ length: 13 }, (_, st) => {
            const x = xOfCent(st * 100);
            return (
              <g key={`st-${st}`}>
                <line x1={x} y1={62} x2={x} y2={74} stroke="#94a3b8" strokeWidth="1.1" />
                <text
                  x={x}
                  y={88}
                  textAnchor="middle"
                  fontSize="8.5"
                  fill="#64748b"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {st * 100}¢
                </text>
              </g>
            );
          })}
          {/* Active Makam degrees plotted along 0..1200 cents */}
          {cur.midis.map((m, idx) => {
            const cents = (m - 62) * 100;
            const x = xOfCent(cents);
            const isChar =
              (makamKey === 'hicaz' && (idx === 1 || idx === 2)) ||
              (makamKey === 'kurdi' && idx === 1) ||
              (makamKey === 'nihavend' && idx === 6);
            return (
              <g
                key={`mk-${idx}`}
                style={{ cursor: onPreviewChord ? 'pointer' : 'default' }}
                onClick={() => onPreviewChord?.([m])}
              >
                <circle cx={x} cy={40} r={isChar ? 9 : 7.5} fill={isChar ? '#eb5757' : '#3d5afe'} />
                <text x={x} y={43.5} textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#ffffff">
                  {cur.noteNames[idx]}
                </text>
                <line
                  x1={x}
                  y1={49}
                  x2={x}
                  y2={62}
                  stroke={isChar ? '#eb5757' : '#3d5afe'}
                  strokeWidth="1.2"
                  strokeDasharray="2 2"
                />
              </g>
            );
          })}
          <text x="300" y="114" textAnchor="middle" fontSize="9.8" fill="#475569">
            Üst turuncu çentikler = 53-TET Koma (1 Tam Ses = 9 Koma) · Kırmızı daireler = Makamın
            karakteristik perdeleri (tıkla dinle!)
          </text>
        </svg>
      </div>
    );
  }

  // Dedicated Lab 2: Musical Form Blocks (Step 37)
  if (visualType === 'musical_form_blocks') {
    const forms: Record<
      'binary' | 'ternary' | 'rondo' | 'sonata',
      { title: string; blocks: Array<{ label: string; sub: string; color: string; midis: number[] }> }
    > = {
      binary: {
        title: 'İkili Form (Binary: A – B · Barok Dans)',
        blocks: [
          { label: 'A (I → V)', sub: 'Ana tema açılışı', color: '#3d5afe', midis: [60, 64, 67, 67] },
          { label: 'B (V → I)', sub: 'Kontrast & dönüş', color: '#2f9e6e', midis: [67, 65, 62, 60] },
        ],
      },
      ternary: {
        title: 'Üçlü Form (Ternary: A – B – A · Noktürn)',
        blocks: [
          { label: 'A (Tema)', sub: 'Ev tonu (I)', color: '#3d5afe', midis: [60, 64, 67] },
          { label: 'B (Kontrast)', sub: 'Yeni ruh hali', color: '#d97706', midis: [65, 69, 72] },
          { label: 'A (Dönüş)', sub: 'Huzurlu kapanış', color: '#3d5afe', midis: [60, 64, 67, 60] },
        ],
      },
      rondo: {
        title: 'Rondo Formu (A – B – A – C – A · Für Elise)',
        blocks: [
          { label: 'A', sub: 'Nakarat', color: '#3d5afe', midis: [60, 64, 67] },
          { label: 'B', sub: '1. Bölüm', color: '#2f9e6e', midis: [65, 69, 67] },
          { label: 'A', sub: 'Nakarat', color: '#3d5afe', midis: [60, 64, 67] },
          { label: 'C', sub: '2. Bölüm', color: '#eb5757', midis: [69, 71, 72] },
          { label: 'A', sub: 'Final', color: '#3d5afe', midis: [60, 64, 67, 60] },
        ],
      },
      sonata: {
        title: 'Sonat-Allegro Formu (3 Büyük Perde)',
        blocks: [
          { label: '1. Sergi (I → V)', sub: 'Tema 1 & Tema 2', color: '#3d5afe', midis: [60, 64, 67, 71] },
          {
            label: '2. Gelişme (Gerilim)',
            sub: 'Modülasyon & çatışma',
            color: '#eb5757',
            midis: [62, 66, 69, 70],
          },
          {
            label: '3. Yeniden Sergi (I)',
            sub: 'İki tema evde barışır',
            color: '#2f9e6e',
            midis: [60, 64, 67, 72],
          },
        ],
      },
    };
    const cur = forms[formKey];
    const bw = Math.floor((560 - (cur.blocks.length - 1) * 10) / cur.blocks.length);
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🏛️ Müzik Formları Mimari Planı (Bloklara tıklayıp temayı dinle!)
          </span>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(['binary', 'ternary', 'rondo', 'sonata'] as const).map((k) => (
              <button
                key={k}
                className={`btn btn-sm ${formKey === k ? 'btn-primary' : ''}`}
                style={{ padding: '3px 9px', fontSize: 11.2 }}
                onClick={() => setFormKey(k)}
              >
                {k === 'binary' ? 'A–B' : k === 'ternary' ? 'A–B–A' : k === 'rondo' ? 'Rondo ABACA' : 'Sonat'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>{cur.title}</div>
        <svg viewBox="0 0 600 102" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="94" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          {cur.blocks.map((b, i) => {
            const x = 20 + i * (bw + 10);
            return (
              <g
                key={`${b.label}-${i}`}
                style={{ cursor: onPreviewScale ? 'pointer' : 'default' }}
                onClick={() => onPreviewScale?.(b.midis)}
              >
                <rect x={x} y={18} width={bw} height={64} rx={9} fill={b.color} opacity={0.92} />
                <text
                  x={x + bw / 2}
                  y={46}
                  textAnchor="middle"
                  fontSize="13.5"
                  fontWeight="800"
                  fill="#ffffff"
                >
                  {b.label}
                </text>
                <text x={x + bw / 2} y={66} textAnchor="middle" fontSize="9.8" fill="rgba(255,255,255,0.92)">
                  {b.sub}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  }

  // Dedicated Lab 3: Hand Biomechanics & Thumb-Under Crossing Map (Steps 8 & 36)
  if (visualType === 'hand_fingering_map') {
    const rightScale = [
      { note: 'C4', f: 1, cross: false },
      { note: 'D4', f: 2, cross: false },
      { note: 'E4', f: 3, cross: false },
      { note: 'F4', f: 1, cross: true },
      { note: 'G4', f: 2, cross: false },
      { note: 'A4', f: 3, cross: false },
      { note: 'B4', f: 4, cross: false },
      { note: 'C5', f: 5, cross: false },
    ];
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>
            🖐️ Piyano El Ayna Simetrisi (1–5) & Başparmak Altından Geçiş (Thumb-Under)
          </span>
          <div style={{ display: 'flex', gap: 5 }}>
            <button
              className={`btn btn-sm ${handMode === 'position' ? 'btn-primary' : ''}`}
              style={{ padding: '3px 9px', fontSize: 11.2 }}
              onClick={() => setHandMode('position')}
            >
              İki El Ayna Simetrisi
            </button>
            <button
              className={`btn btn-sm ${handMode === 'crossing' ? 'btn-primary' : ''}`}
              style={{ padding: '3px 9px', fontSize: 11.2 }}
              onClick={() => setHandMode('crossing')}
            >
              1–2–3 | 1–2–3–4–5 Geçişi
            </button>
          </div>
        </div>
        {handMode === 'position' ? (
          <svg viewBox="0 0 600 124" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <rect x="2" y="4" width="596" height="116" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
            <text x="150" y="24" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#2f9e6e">
              SOL EL (Fa Anahtarı · F3–C4)
            </text>
            {[5, 4, 3, 2, 1].map((f, i) => (
              <g key={`lh-${f}`}>
                <rect
                  x={40 + i * 44}
                  y={36}
                  width="36"
                  height="54"
                  rx="8"
                  fill="#e9f7f0"
                  stroke="#2f9e6e"
                  strokeWidth="1.5"
                />
                <text
                  x={58 + i * 44}
                  y={62}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="800"
                  fill="#2f9e6e"
                >
                  {f}
                </text>
                <text x={58 + i * 44} y={81} textAnchor="middle" fontSize="9.5" fill="#475569">
                  {['Fa', 'Sol', 'La', 'Si', 'Do'][i]}
                </text>
              </g>
            ))}
            <line x1="300" y1="20" x2="300" y2="108" stroke="#cbd5e1" strokeDasharray="4 3" />
            <text x="450" y="24" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#3d5afe">
              SAĞ EL (Sol Anahtarı · C4–G4)
            </text>
            {[1, 2, 3, 4, 5].map((f, i) => (
              <g key={`rh-${f}`}>
                <rect
                  x={340 + i * 44}
                  y={36}
                  width="36"
                  height="54"
                  rx="8"
                  fill="#eef1ff"
                  stroke="#3d5afe"
                  strokeWidth="1.5"
                />
                <text
                  x={358 + i * 44}
                  y={62}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="800"
                  fill="#3d5afe"
                >
                  {f}
                </text>
                <text x={358 + i * 44} y={81} textAnchor="middle" fontSize="9.5" fill="#475569">
                  {['Do', 'Re', 'Mi', 'Fa', 'Sol'][i]}
                </text>
              </g>
            ))}
            <text x="300" y="110" textAnchor="middle" fontSize="9.8" fill="#64748b">
              Her iki elde Başparmak = 1, Serçe = 5’tir (ayna simetrisi!) · Bilek gevşek ve düz tutulur
            </text>
          </svg>
        ) : (
          <svg viewBox="0 0 600 124" style={{ width: '100%', height: 'auto', display: 'block' }}>
            <rect x="2" y="4" width="596" height="116" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
            {rightScale.map((item, i) => {
              const x = 36 + i * 68;
              return (
                <g key={item.note}>
                  <rect
                    x={x}
                    y={30}
                    width="54"
                    height="54"
                    rx="8"
                    fill={item.cross ? '#fff1f2' : '#eef1ff'}
                    stroke={item.cross ? '#eb5757' : '#3d5afe'}
                    strokeWidth={item.cross ? 2 : 1.3}
                  />
                  <text
                    x={x + 27}
                    y={53}
                    textAnchor="middle"
                    fontSize="15"
                    fontWeight="800"
                    fill={item.cross ? '#eb5757' : '#3d5afe'}
                  >
                    {item.f}
                  </text>
                  <text x={x + 27} y={73} textAnchor="middle" fontSize="10" fontWeight="700" fill="#334155">
                    {item.note}
                  </text>
                </g>
              );
            })}
            <path
              d="M 199 88 Q 233 108 267 88"
              fill="none"
              stroke="#eb5757"
              strokeWidth="2.2"
              markerEnd="none"
            />
            <text x="300" y="112" textAnchor="middle" fontSize="10" fontWeight="700" fill="#eb5757">
              Mi(3) → Fa(1): Başparmak 3. parmağın ALTINDAN geçer; inişte 3. parmak 1’in ÜSTÜNDEN aşar!
            </text>
          </svg>
        )}
      </div>
    );
  }

  // Dedicated Lab 4: Grand Staff Symmetry & SA-11 Split Range (Steps 19 & 35)
  if (visualType === 'grand_staff_symmetry') {
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          ⚖️ Büyük Porte Simetrisi (Fa3 ← Orta Do Köprüsü → Sol4) & SA-11 Sol/Sağ El Bölgesi
        </div>
        <svg viewBox="0 0 600 132" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="124" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          <rect
            x="20"
            y="24"
            width="185"
            height="62"
            rx="10"
            fill="#e9f7f0"
            stroke="#2f9e6e"
            strokeWidth="1.6"
          />
          <text x="112" y="47" textAnchor="middle" fontSize="12" fontWeight="800" fill="#2f9e6e">
            𝄢 FA (BAS) ANAHTARI
          </text>
          <text x="112" y="65" textAnchor="middle" fontSize="10.2" fill="#334155">
            4. Çizgi = Fa3 (174.6 Hz)
          </text>
          <text x="112" y="79" textAnchor="middle" fontSize="9.5" fill="#64748b">
            SA-11 Sol El Bölgesi (F3–B3)
          </text>

          <rect
            x="230"
            y="20"
            width="140"
            height="70"
            rx="10"
            fill="#eef1ff"
            stroke="#3d5afe"
            strokeWidth="2.2"
          />
          <text x="300" y="44" textAnchor="middle" fontSize="13" fontWeight="800" fill="#3d5afe">
            ORTA DO (C4)
          </text>
          <text x="300" y="62" textAnchor="middle" fontSize="10.2" fill="#1e293b">
            261.63 Hz · Tam Köprü
          </text>
          <text x="300" y="79" textAnchor="middle" fontSize="9.2" fill="#3d5afe">
            −7 ys ← C4 → +7 ys
          </text>

          <rect
            x="395"
            y="24"
            width="185"
            height="62"
            rx="10"
            fill="#eef1ff"
            stroke="#3d5afe"
            strokeWidth="1.6"
          />
          <text x="487" y="47" textAnchor="middle" fontSize="12" fontWeight="800" fill="#3d5afe">
            𝄞 SOL ANAHTARI
          </text>
          <text x="487" y="65" textAnchor="middle" fontSize="10.2" fill="#334155">
            2. Çizgi = Sol4 (392.0 Hz)
          </text>
          <text x="487" y="79" textAnchor="middle" fontSize="9.5" fill="#64748b">
            SA-11 Sağ El Melodisi (C4–C6)
          </text>

          <text x="300" y="114" textAnchor="middle" fontSize="9.8" fill="#475569">
            Beyer Op. 101 kuralı: Önce Sol Eli (Alberti Bası) otomatikleştir → sonra Sağ Eli ekle → yarı hızda
            birleştir!
          </text>
        </svg>
      </div>
    );
  }

  // Dedicated Lab 5: Expression, Tie vs Slur & Repeat Navigation Flow (Steps 24–25)
  if (visualType === 'expression_roadmap') {
    return (
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--border)',
          borderRadius: 10,
          padding: 14,
        }}
      >
        <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)', marginBottom: 8 }}>
          🎭 İfade Haritası: Dinamik Rampası, Tie ≠ Slur ve Tekrar Akışı (||: :|| · D.C. · Coda)
        </div>
        <svg viewBox="0 0 600 198" style={{ width: '100%', height: 'auto', display: 'block' }}>
          <rect x="2" y="4" width="596" height="190" rx="8" fill="#f8faff" stroke="rgba(61,90,254,0.18)" />
          {/* Dynamics ramp */}
          <text x="20" y="25" fontSize="10.5" fontWeight="800" fill="#3d5afe">
            Dinamikler (Crescendo &lt;):
          </text>
          <polygon
            points="165,24 570,12 570,30"
            fill="rgba(61,90,254,0.16)"
            stroke="#3d5afe"
            strokeWidth="1.2"
          />
          {['pp', 'p', 'mp', 'mf', 'f', 'ff'].map((dyn, i) => (
            <text
              key={dyn}
              x={182 + i * 74}
              y={25}
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fontStyle="italic"
              fill="#1e293b"
            >
              {dyn}
            </text>
          ))}
          {/* Tie vs Slur comparison */}
          <rect x="20" y="42" width="270" height="68" rx="8" fill="#ffffff" stroke="#e2e8f0" />
          <text x="32" y="59" fontSize="10.5" fontWeight="800" fill="#2f9e6e">
            Tie (Uzatma Bağı) — AYNI NOTA
          </text>
          <circle cx="95" cy="80" r="5.5" fill="#2f9e6e" />
          <circle cx="155" cy="80" r="5.5" fill="#2f9e6e" />
          <path d="M 98 88 Q 125 102 152 88" fill="none" stroke="#2f9e6e" strokeWidth="2.2" />
          <text x="180" y="84" fontSize="9.8" fill="#475569">
            Tek vuruş, süre toplanır!
          </text>

          <rect x="306" y="42" width="274" height="68" rx="8" fill="#ffffff" stroke="#e2e8f0" />
          <text x="318" y="59" fontSize="10.5" fontWeight="800" fill="#3d5afe">
            Slur (İfade Bağı) — FARKLI NOTALAR
          </text>
          <circle cx="355" cy="84" r="5.5" fill="#3d5afe" />
          <circle cx="395" cy="74" r="5.5" fill="#3d5afe" />
          <circle cx="435" cy="80" r="5.5" fill="#3d5afe" />
          <path d="M 355 70 Q 395 58 435 68" fill="none" stroke="#3d5afe" strokeWidth="2.2" />
          <text x="454" y="84" fontSize="9.8" fill="#475569">
            Kesintisiz bağlı (legato)
          </text>

          {/* Repeat Navigation Roadmap: ||: A :|| -> 1./2. Dolap -> D.C. al Fine / Coda */}
          <rect x="20" y="118" width="560" height="66" rx="8" fill="#ffffff" stroke="#e2e8f0" />
          <text x="32" y="135" fontSize="10.2" fontWeight="800" fill="#d97706">
            Tekrar &amp; Yol İşaretleri Akışı (||: :|| · 1./2. Dolap · D.C. al Fine · Coda ⊕)
          </text>
          {[
            {
              x: 32,
              w: 96,
              lbl: '||: A Bölümü',
              sub: '1. & 2. tur',
              fill: '#eef1ff',
              stroke: '#3d5afe',
              tc: '#3d5afe',
            },
            {
              x: 146,
              w: 86,
              lbl: '1. Dolap :||',
              sub: '2. turda ATLA!',
              fill: '#fff7ed',
              stroke: '#d97706',
              tc: '#b45309',
            },
            {
              x: 250,
              w: 90,
              lbl: '2. Dolap → B',
              sub: 'Kontrast bölüm',
              fill: '#ecfdf5',
              stroke: '#2f9e6e',
              tc: '#15803d',
            },
            {
              x: 358,
              w: 98,
              lbl: 'D.C. al Fine',
              sub: 'Başa dön → Fine',
              fill: '#f5f3ff',
              stroke: '#7c3aed',
              tc: '#6d28d9',
            },
            {
              x: 474,
              w: 94,
              lbl: '⊕ Coda',
              sub: 'Final bitişi',
              fill: '#fef2f2',
              stroke: '#dc2626',
              tc: '#b91c1c',
            },
          ].map((b, i) => (
            <g key={b.lbl}>
              <rect
                x={b.x}
                y="143"
                width={b.w}
                height="33"
                rx="6"
                fill={b.fill}
                stroke={b.stroke}
                strokeWidth="1.2"
              />
              <text x={b.x + b.w / 2} y="157" textAnchor="middle" fontSize="9.6" fontWeight="800" fill={b.tc}>
                {b.lbl}
              </text>
              <text x={b.x + b.w / 2} y="170" textAnchor="middle" fontSize="8.3" fill="#475569">
                {b.sub}
              </text>
              {i < 4 && (
                <text
                  x={b.x + b.w + 9}
                  y="163"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#94a3b8"
                >
                  →
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // Default: staff_spectrogram
  return (
    <div
      style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        padding: 14,
      }}
    >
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
            <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#191919">
              {p.label}
            </text>
          </g>
        ))}
        <text x="315" y="120" textAnchor="middle" fontSize="10" fontWeight="700" fill="#3d5afe">
          Zaman Ekseni (Soldan Sağa →)
        </text>
      </svg>
    </div>
  );
};
