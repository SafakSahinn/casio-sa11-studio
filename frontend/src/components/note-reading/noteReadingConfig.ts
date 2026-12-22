import { SA11_KEYS } from '../../data/sa11Data';
import { audioEngine } from '../../audio/audioEngine';
import type { AccidentalStyle, KeySignatureId } from '../MusicStaffSVG';
import type { CuriosityVisualType } from '../CuriosityVisualLab';

export type QuizLevel =
  'level1' | 'level2' | 'level3' | 'level4' | 'level4b' | 'level5' | 'level6' | 'level7';
export type StudySubTab = 'all' | 'theory' | 'practice' | 'check';

export function getVisualTypeForLesson(id: string): CuriosityVisualType {
  if (id === 'read-0-0-sound-silence') return 'wave_vs_noise';
  if (id === 'read-0-0b-four-properties') return 'harmonics_adsr';
  if (id === 'read-0-4-fingers' || id === 'read-28-hanon-technique') return 'hand_fingering_map';
  if (id === 'read-11-bass-clef' || id === 'read-27-beyer-two-hands') return 'grand_staff_symmetry';
  if (id === 'read-16-expression-form' || id === 'read-16b-repeats-form') return 'expression_roadmap';
  if (id === 'read-29-musical-forms') return 'musical_form_blocks';
  if (id === 'read-33-turkish-makam-bridge') return 'makam_koma_ruler';
  if (
    id === 'read-0-0c-pulse-kodaly' ||
    id === 'read-8-durations' ||
    id === 'read-17-meters-syncopation' ||
    id === 'read-17b-aksak-syncopation'
  ) {
    return 'rhythm_tree';
  }
  if (id === 'read-22-church-modes') {
    return 'modes_wheel';
  }
  if (id === 'read-26-math-z12-plr') {
    return 'z12_clock_plr';
  }
  if (
    id === 'read-18-chord-inversions' ||
    id === 'read-23-cadences-phrases' ||
    id === 'read-24-secondary-dominants' ||
    id === 'read-25-counterpoint-melody' ||
    id === 'read-30-jazz-pop-ii-v-i' ||
    id === 'read-32-chromatic-harmony'
  ) {
    return 'voice_leading_graph';
  }
  if (
    id === 'read-0-0d-sol-mi' ||
    id === 'read-7-intervals' ||
    id === 'read-14-triads' ||
    id === 'read-15-harmony' ||
    id === 'read-20-seventh-chord-types' ||
    id === 'read-31-counterpoint-species'
  ) {
    return 'consonance_waves';
  }
  if (
    id === 'read-0-1-low-high' ||
    id === 'read-0-2-black-groups' ||
    id === 'read-0-3-seven-notes' ||
    id === 'read-6-accidentals' ||
    id === 'read-21-pentatonic-blues'
  ) {
    return 'log_freq_curve';
  }
  if (
    id === 'read-4-scale-step' ||
    id === 'read-12-minor-scales' ||
    id === 'read-13-circle-fifths' ||
    id === 'read-19-diatonic-chords' ||
    id === 'read-34-capstone-composition'
  ) {
    return 'circle_of_fifths';
  }
  return 'staff_spectrogram';
}

export const FAST_PDF_MAX_PAGES: Record<string, number> = {
  'mount-fundamentals': 148,
  'beyer-op101': 28,
};

export function extractStartPage(hint?: string): number | null {
  if (!hint) return null;
  const match = hint.match(/s\.\s*(\d+)/i);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) && n >= 1 ? n : null;
}

export const EAR_INTERVALS: Array<{ id: string; label: string; semitones: number; hint: string }> = [
  { id: 'm2', label: 'Küçük 2’li (m2)', semitones: 1, hint: '1 ys · Jaws gerilimi' },
  { id: 'M2', label: 'Büyük 2’li (M2)', semitones: 2, hint: '2 ys · Do → Re adımı' },
  { id: 'm3', label: 'Küçük 3’lü (m3)', semitones: 3, hint: '3 ys · Hüzünlü / Sol–Mi' },
  { id: 'M3', label: 'Büyük 3’lü (M3)', semitones: 4, hint: '4 ys · Parlak Majör' },
  { id: 'P4', label: 'Tam 4’lü (P4)', semitones: 5, hint: '5 ys · Düğün Marşı' },
  { id: 'tritone', label: 'Triton (♯4 / ♭5)', semitones: 6, hint: '6 ys · Gerilim (Fa–Si)' },
  { id: 'P5', label: 'Tam 5’li (P5)', semitones: 7, hint: '7 ys · Star Wars' },
  { id: 'm6', label: 'Küçük 6’lı (m6)', semitones: 8, hint: '8 ys · Dramatik özlem' },
  { id: 'M6', label: 'Büyük 6’lı (M6)', semitones: 9, hint: '9 ys · Sıcak romantik' },
  { id: 'm7', label: 'Küçük 7’li (m7)', semitones: 10, hint: '10 ys · Blues & caz' },
  { id: 'M7', label: 'Büyük 7’li (M7)', semitones: 11, hint: '11 ys · Parlak yeden' },
  { id: 'P8', label: 'Oktav (P8)', semitones: 12, hint: '12 ys · 2:1 aynı nota' },
];

export type EarIntervalTier = 'beginner' | 'diatonic' | 'all';
export const EAR_INTERVAL_TIERS: Record<EarIntervalTier, { label: string; ids: string[] }> = {
  beginner: {
    label: 'Seviye 1 · Başlangıç (m3, M3, P5, P8)',
    ids: ['m3', 'M3', 'P5', 'P8'],
  },
  diatonic: {
    label: 'Seviye 2 · Diyatonik (M2–P8)',
    ids: ['M2', 'm3', 'M3', 'P4', 'P5', 'M6', 'M7', 'P8'],
  },
  all: {
    label: 'Seviye 3 · Tam 12 Aralık',
    ids: EAR_INTERVALS.map((i) => i.id),
  },
};

export const EAR_CHORDS: Array<{ id: string; label: string; intervals: number[]; hint: string }> = [
  { id: 'maj', label: 'Majör (Üçlü)', intervals: [0, 4, 7], hint: 'Parlak & neşeli' },
  { id: 'min', label: 'Minör (Üçlü)', intervals: [0, 3, 7], hint: 'Hüzünlü & sıcak' },
  { id: 'dim', label: 'Eksik (dim)', intervals: [0, 3, 6], hint: 'Gergin & dramatik' },
  { id: 'aug', label: 'Artık (aug)', intervals: [0, 4, 8], hint: 'Asılı & rüya gibi' },
  { id: 'sus4', label: 'Süspansiyon (sus4)', intervals: [0, 5, 7], hint: 'Askıda / çözüm bekler' },
  { id: 'maj7', label: 'Majör 7 (Maj7)', intervals: [0, 4, 7, 11], hint: 'Rüya gibi lo-fi' },
  { id: 'dom7', label: 'Dominant 7 (7)', intervals: [0, 4, 7, 10], hint: 'Blues & kadans çekimi' },
  { id: 'min7', label: 'Minör 7 (m7)', intervals: [0, 3, 7, 10], hint: 'Yumuşak caz / R&B' },
  { id: 'halfdim7', label: 'Yarı-Eksik (m7♭5)', intervals: [0, 3, 6, 10], hint: 'Ø7 · Minör hazırlık' },
  { id: 'dim7', label: 'Tam Eksik (°7)', intervals: [0, 3, 6, 9], hint: 'Simetrik film gerilimi' },
];

export type EarChordTier = 'basic' | 'all';
export const EAR_CHORD_TIERS: Record<EarChordTier, { label: string; ids: string[] }> = {
  basic: {
    label: 'Temel Üçlüler (Maj, Min, dim, sus4 · Adım 22+)',
    ids: ['maj', 'min', 'dim', 'sus4'],
  },
  all: {
    label: 'Tam 10 Akor (7’liler Dahil · Adım 30+)',
    ids: EAR_CHORDS.map((c) => c.id),
  },
};

export type DictationLevel = 'beginner' | 'intermediate' | 'advanced';
export const DICTATION_POOLS: Record<DictationLevel, { label: string; length: number; scale: number[] }> = {
  beginner: {
    label: 'Başlangıç · 3 Nota (Do4–Sol4 · 5 Parmak)',
    length: 3,
    scale: [60, 62, 64, 65, 67],
  },
  intermediate: {
    label: 'Orta · 4 Nota (Do4–Do5 · 1 Oktav)',
    length: 4,
    scale: [60, 62, 64, 65, 67, 69, 71, 72],
  },
  advanced: {
    label: 'İleri · 4 Nota (La Armonik Minör · Siyah Tuşlu)',
    length: 4,
    scale: [69, 71, 72, 74, 76, 77, 80, 81],
  },
};

export function generateMelodicDictation(level: DictationLevel): number[] {
  const { length, scale } = DICTATION_POOLS[level];
  const result: number[] = [];
  // Start on a stable anchor (root, 3rd, or 5th)
  const startIndices = level === 'beginner' ? [0, 2, 4] : [0, 2, 4, 7];
  let idx = startIndices[Math.floor(Math.random() * startIndices.length)];
  result.push(scale[idx]);
  for (let i = 1; i < length; i++) {
    // Musical stepwise or small-skip motion (±1 or ±2 scale steps)
    const deltas = [-2, -1, 1, 2].filter((d) => idx + d >= 0 && idx + d < scale.length);
    const delta = deltas[Math.floor(Math.random() * deltas.length)] ?? 0;
    idx += delta;
    result.push(scale[idx]);
  }
  return result;
}

export const LESSON_RECOMMENDED_SONGS: Record<string, { songId: string; title: string; reason: string }> = {
  'read-0-4-fingers': {
    songId: 'beethoven-ode-to-joy',
    title: 'Neşeye Övgü (Beethoven)',
    reason: 'Tamamen 5 parmak (Do–Sol) pozisyonunda çalınır',
  },
  'read-0-0d-sol-mi': {
    songId: 'beethoven-ode-to-joy',
    title: 'Neşeye Övgü (Beethoven)',
    reason: 'İlk gerçek 5 notalık melodi köprüsü',
  },
  'read-3-spaces': {
    songId: 'pachelbel-canon',
    title: 'Canon in D (Pachelbel)',
    reason: 'Beyaz tuşlarla porte çizgi–boşluk pratiği',
  },
  'read-4-scale-step': {
    songId: 'vivaldi-spring',
    title: 'İlkbahar (Vivaldi)',
    reason: 'Majör gam adımlarını gerçek eserde pekiştir',
  },
  'read-6-accidentals': {
    songId: 'beethoven-fur-elise',
    title: 'Für Elise (Beethoven)',
    reason: 'Re♯5 (siyah tuş) değiştirici pratiği',
  },
  'read-11-bass-clef': {
    songId: 'beethoven-moonlight',
    title: 'Ay Işığı Sonatı (Beethoven)',
    reason: 'Yumuşak arpej ve kalın/orta bölge geçişi',
  },
  'read-12-minor-scales': {
    songId: 'tchaikovsky-swan-lake',
    title: 'Kuğu Gölü (Çaykovski)',
    reason: 'Minör tınıyı efsanevi bir temada hisset',
  },
  'read-13-circle-fifths': {
    songId: 'bach-minuet-in-g',
    title: 'Sol Majör Minuet (J.S. Bach)',
    reason: '1♯ Sol Majör donanımında klasik eser',
  },
  'read-14-triads': {
    songId: 'satie-gymnopedie-1',
    title: 'Gymnopédie No.1 (Erik Satie)',
    reason: 'Sakin akor rengi ve yumuşak eşlik',
  },
  'read-15-harmony': {
    songId: 'mozart-eine-kleine',
    title: 'Küçük Bir Gece Müziği (Mozart)',
    reason: 'Güçlü I–V fonksiyonel armoni arpejleri',
  },
  'read-16-expression-form': {
    songId: 'chopin-nocturne',
    title: 'Nocturne Op. 9 No. 2 (Chopin)',
    reason: 'Legato, nefes ve dinamik ifade uygulaması',
  },
  'read-17-meters-syncopation': {
    songId: 'traditional-greensleeves',
    title: 'Greensleeves (6/8 Klasik)',
    reason: '6/8 bileşik salınım ölçüsünü gerçek eserde çal',
  },
  'read-17b-aksak-syncopation': {
    songId: 'cokertme-ege',
    title: 'Çökertme (Ege Zeybeği · 9/8)',
    reason: '9/8 aksak usul hissini melodiyle birleştir',
  },
  'read-22-church-modes': {
    songId: 'sari-gelin',
    title: 'Sarı Gelin (Anadolu)',
    reason: 'Modal ve lirik ezgi karakterini deneyimle',
  },
  'read-27-beyer-two-hands': {
    songId: 'mozart-turkish-march',
    title: 'Türk Marşı (Mozart)',
    reason: 'Çevik parmak tekniği ve klasik etüt köprüsü',
  },
  'read-29-musical-forms': {
    songId: 'beethoven-fur-elise',
    title: 'Für Elise (Rondo · Beethoven)',
    reason: 'A–B–A–C–A Rondo formunun en ünlü örneği',
  },
  'read-30-jazz-pop-ii-v-i': {
    songId: 'uskudara-gider-iken',
    title: 'Üsküdar’a Gider İken (Kâtibim)',
    reason: 'Ritmik akış ve karakteristik armoni rengi',
  },
  'read-33-turkish-makam-bridge': {
    songId: 'asik-veysel-uzun-ince',
    title: 'Uzun İnce Bir Yoldayım (Âşık Veysel)',
    reason: 'Türk müziği seyir ve makam hissini klavyede uygula',
  },
};

export const TRANSPOSE_OPTIONS: Array<{
  id: KeySignatureId;
  label: string;
  semitonesFromC: number;
  accidentalStyle: AccidentalStyle;
}> = [
  { id: 'C', label: 'C (0)', semitonesFromC: 0, accidentalStyle: 'sharp' },
  { id: 'G', label: 'G (1♯)', semitonesFromC: 7, accidentalStyle: 'sharp' },
  { id: 'F', label: 'F (1♭)', semitonesFromC: 5, accidentalStyle: 'flat' },
  { id: 'D', label: 'D (2♯)', semitonesFromC: 2, accidentalStyle: 'sharp' },
];

export const TRANSPOSABLE_LESSON_IDS = new Set([
  'read-4-scale-step',
  'read-13-circle-fifths',
  'read-15-harmony',
  'read-19-diatonic-chords',
]);

export const STEP20_MINOR_VARIANTS: Record<
  'natural' | 'harmonic' | 'melodic',
  { label: string; subtitle: string; midis: number[]; fingerings: number[]; keySig?: KeySignatureId }
> = {
  natural: {
    label: 'Doğal Minör',
    subtitle: 'La4–Si4–Do5–Re5–Mi5–Fa5–Sol5–La5 (tamamen beyaz tuşlar)',
    midis: [69, 71, 72, 74, 76, 77, 79, 81],
    fingerings: [1, 2, 3, 1, 2, 3, 4, 5],
  },
  harmonic: {
    label: 'Armonik Minör (G♯)',
    subtitle: '7. derece tiz (Sol♯5) → Fa5–Sol♯5 arası dramatik 3 yarım ses sıçrama!',
    midis: [69, 71, 72, 74, 76, 77, 80, 81, 80, 77, 76, 74, 72, 71, 69],
    fingerings: [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1],
  },
  melodic: {
    label: 'Melodik Minör (Çıkış ♯6–♯7 / İniş ♮)',
    subtitle: 'Çıkarken Fa♯5–Sol♯5 tizleşir; inerken Sol♮5–Fa♮5 doğal minöre döner!',
    midis: [69, 71, 72, 74, 76, 78, 80, 81, 79, 77, 76, 74, 72, 71, 69],
    fingerings: [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1],
  },
};

export const WEAK_LESSONS_STORAGE_KEY = 'sa11_weak_lessons_v1';
export const LAST_LESSON_STORAGE_KEY = 'sa11_last_lesson_v1';
export const CONCEPT_ANSWERS_STORAGE_KEY = 'sa11_concept_answers_v1';
export const GRAND_COMPLETED_STORAGE_KEY = 'sa11_grand_completed_v1';
export const EXAM_MODES_DONE_STORAGE_KEY = 'sa11_exam_modes_done_v1';

const PC_SHARP_SYM = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const PC_FLAT_SYM = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
const PC_SHARP_TR = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];
const PC_FLAT_TR = ['Do', 'Re♭', 'Re', 'Mi♭', 'Mi', 'Fa', 'Sol♭', 'Sol', 'La♭', 'La', 'Si♭', 'Si'];

const NOTE_SYM_TO_PC: Record<string, number> = {
  C: 0,
  'C#': 1,
  'C♯': 1,
  Db: 1,
  'D♭': 1,
  D: 2,
  'D#': 3,
  'D♯': 3,
  Eb: 3,
  'E♭': 3,
  E: 4,
  F: 5,
  'F#': 6,
  'F♯': 6,
  Gb: 6,
  'G♭': 6,
  G: 7,
  'G#': 8,
  'G♯': 8,
  Ab: 8,
  'A♭': 8,
  A: 9,
  'A#': 10,
  'A♯': 10,
  Bb: 10,
  'B♭': 10,
  B: 11,
};

/** Transposes chord symbol (e.g. "I · C", "V7 · G7", "vii° · B°") and Turkish name cleanly */
export function transposeChordDisplay(
  symbol: string,
  name: string,
  deltaSemitones: number,
  accidentalStyle: AccidentalStyle
): { symbol: string; name: string } {
  if (deltaSemitones === 0) return { symbol, name };
  const syms = accidentalStyle === 'flat' ? PC_FLAT_SYM : PC_SHARP_SYM;
  const trs = accidentalStyle === 'flat' ? PC_FLAT_TR : PC_SHARP_TR;

  // Match optional Roman prefix ("I · ") + chord root ("C", "B♭", "F♯") + suffix ("m", "7", "°", "maj7", etc.)
  const match = symbol.match(/^((?:[ivIV°♭♯\d]+\s*·\s*)?)([A-G][#♯b♭]?)(.*)$/);
  if (!match) return { symbol, name };
  const [, prefix, rootStr, suffix] = match;
  const origPc = NOTE_SYM_TO_PC[rootStr];
  if (origPc === undefined) return { symbol, name };
  const newPc = (((origPc + deltaSemitones) % 12) + 12) % 12;
  const newSymbol = `${prefix}${syms[newPc]}${suffix}`;

  // Replace leading Turkish note name in `name` if present (e.g. "Do Majör" -> "Sol Majör")
  const trNoteRegex = /^(Do|Re|Mi|Fa|Sol|La|Si)([#♯b♭]?)\b/;
  const newName = trNoteRegex.test(name) ? name.replace(trNoteRegex, trs[newPc]) : name;
  return { symbol: newSymbol, name: newName };
}

export function loadWeakLessons(): string[] {
  try {
    const raw = localStorage.getItem(WEAK_LESSONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function loadLastLessonId(validIds: string[], fallbackId: string): string {
  try {
    const saved = localStorage.getItem(LAST_LESSON_STORAGE_KEY);
    if (saved && validIds.includes(saved)) return saved;
  } catch {
    // ignore
  }
  return fallbackId;
}

export function loadConceptAnswers(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CONCEPT_ANSWERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const clean: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        clean[k] = Math.floor(v);
      }
    }
    return clean;
  } catch {
    return {};
  }
}

export const QUIZ_POOLS: Record<
  QuizLevel,
  {
    label: string;
    desc: string;
    midis: number[];
    clef?: 'treble' | 'bass';
    accidentalStyle?: AccidentalStyle;
    keySignature?: KeySignatureId;
  }
> = {
  level1: {
    label: 'Seviye 1 · Orta Do–Sol (5 Tuş)',
    desc: 'C4, D4, E4, F4, G4 — İlk kez nota okuyanlar için',
    midis: [60, 62, 64, 65, 67],
    clef: 'treble',
  },
  level2: {
    label: 'Seviye 2 · 1 Oktav Doğal (C4–C5)',
    desc: 'Do4 ile Do5 arasındaki tüm beyaz tuşlar',
    midis: [60, 62, 64, 65, 67, 69, 71, 72],
    clef: 'treble',
  },
  level3: {
    label: 'Seviye 3 · Tüm SA-11 Beyaz Tuşlar',
    desc: 'Ek çizgili kalın (F3–B3) ve ince (D5–C6) notalar dahil',
    midis: SA11_KEYS.filter((k) => !k.isBlack).map((k) => k.midi),
    clef: 'treble',
  },
  level4: {
    label: 'Seviye 4 · Diyezler Dahil (♯)',
    desc: 'Siyah tuşlar (C♯, D♯, F♯, G♯, A♯) dahil tam okuma',
    midis: SA11_KEYS.filter((k) => k.midi >= 60 && k.midi <= 77).map((k) => k.midi),
    clef: 'treble',
    accidentalStyle: 'sharp',
  },
  level4b: {
    label: 'Seviye 4b · Bemoller Dahil (♭)',
    desc: 'Gerçek bemol okuma: Re♭, Mi♭, Sol♭, La♭, Si♭',
    midis: SA11_KEYS.filter((k) => k.midi >= 60 && k.midi <= 77).map((k) => k.midi),
    clef: 'treble',
    accidentalStyle: 'flat',
  },
  level5: {
    label: 'Seviye 5 · 𝄢 Fa (Bas) Anahtarı (F3–C4 · Adım 19+)',
    desc: 'Sol el bölgesi: Fa3, Sol3, La3, Si3, Orta Do (C4) — Adım 19 sonrası önerilir',
    midis: [53, 55, 57, 59, 60],
    clef: 'bass',
  },
  level6: {
    label: 'Seviye 6 · Sol Majör Donanımı (1♯ · Adım 21+)',
    desc: 'Donanımda Fa♯! Portede gördüğün Fa notasında Fa♯ siyah tuşuna bas — Adım 21 sonrası önerilir',
    midis: [62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79],
    clef: 'treble',
    accidentalStyle: 'sharp',
    keySignature: 'G',
  },
  level7: {
    label: 'Seviye 7 · Fa Majör Donanımı (1♭ · Adım 21+)',
    desc: 'Donanımda Si♭! Portede gördüğün Si notasında Si♭ siyah tuşuna bas — Adım 21 sonrası önerilir',
    midis: [60, 62, 64, 65, 67, 69, 70, 72, 74, 76, 77],
    clef: 'treble',
    accidentalStyle: 'flat',
    keySignature: 'F',
  },
};

export const NOTE_DURATIONS = [
  {
    symbol: '𝅝',
    name: 'Birlik Nota',
    beats: '4 Vuruş',
    desc: 'İçi boş, sapsız (1–2–3–4).',
    durationMs: 1600,
  },
  {
    symbol: '𝅗𝅥.',
    name: 'Noktalı İkilik',
    beats: '3 Vuruş',
    desc: '2 + 1 = 3 vuruş (3/4’ü doldurur).',
    durationMs: 1200,
  },
  { symbol: '𝅗𝅥', name: 'İkilik Nota', beats: '2 Vuruş', desc: 'İçi boş, saplı (1–2).', durationMs: 800 },
  {
    symbol: '♩.',
    name: 'Noktalı Dörtlük',
    beats: '1.5 Vuruş',
    desc: '1 + ½ = 1.5 vuruş (sık sekizlikle eşleşir).',
    durationMs: 600,
  },
  {
    symbol: '♩',
    name: 'Dörtlük Nota',
    beats: '1 Vuruş',
    desc: 'İçi dolu, saplı (1 vuruş).',
    durationMs: 400,
  },
  {
    symbol: '♪',
    name: 'Sekizlik Nota',
    beats: '½ Vuruş',
    desc: 'İçi dolu, çengelli (hızlı).',
    durationMs: 200,
  },
  { symbol: '𝄽', name: 'Dörtlük Sus', beats: '1 Vuruş Es', desc: '1 vuruş sessiz bekleme.', durationMs: 0 },
];

export function pickNextRandom(pool: number[], prev: number | null): number {
  const candidates = pool.length > 1 ? pool.filter((m) => m !== prev) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function generateMeasure(pool: number[]): number[] {
  const arr: number[] = [];
  let prev: number | null = null;
  for (let i = 0; i < 4; i++) {
    const n = pickNextRandom(pool, prev);
    arr.push(n);
    prev = n;
  }
  return arr;
}

export function playMetronomeClick(accent: boolean) {
  audioEngine.playMetronomeTick(accent);
}

/**
 * Generates an instant, beginner-friendly directional hint when a wrong key is pressed.
 */
export function formatWrongKeyHint(pressedMidi: number, targetMidi: number): string {
  const pressedKey = SA11_KEYS.find((k) => k.midi === pressedMidi);
  const targetKey = SA11_KEYS.find((k) => k.midi === targetMidi);
  const pLabel = pressedKey ? `${pressedKey.solfege} (${pressedKey.note})` : `MIDI ${pressedMidi}`;
  const tLabel = targetKey ? `${targetKey.solfege} (${targetKey.note})` : `MIDI ${targetMidi}`;

  if (pressedMidi % 12 === targetMidi % 12) {
    const octDiff = Math.round((targetMidi - pressedMidi) / 12);
    const dir = octDiff > 0 ? 'daha KALIN — sağa (inceye) kay ➔' : 'daha İNCE — sola (kalına) kay ⬅';
    return `Bastığın nota hedefle aynı adda ama ${Math.abs(octDiff)} oktav ${dir} (Hedef: ${tLabel})`;
  }
  const dir = targetMidi > pressedMidi ? 'sağa git ➔' : 'sola git ⬅';
  return `${pLabel} bastın — hedef ${tLabel} (${dir})`;
}

/**
 * Generates a pitch-direction clue for Ear Training without spoiling the exact note name.
 */
export function formatEarDirectionHint(pressedMidi: number, targetMidi: number): string {
  if (pressedMidi < targetMidi) {
    return 'Bastığın ses hedeften daha KALIN — daha İNCE bir tuşa (sağa ➔) bas!';
  }
  return 'Bastığın ses hedeften daha İNCE — daha KALIN bir tuşa (sola ⬅) bas!';
}
