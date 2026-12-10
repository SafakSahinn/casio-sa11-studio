// Sıfırdan Akademik Müzik & Nota Okuma Akademisi
// Geniş Ekranlı Çalışma Arayüzü + Sıfırdan Başlayanlar İçin Adım Adım Rehber + Mini Kavram Testi + Hızlı Uygulama İçi PDF Okuyucu

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import {
  ACADEMIC_BOOKS,
  ACADEMIC_CURRICULUM,
  AcademicBook,
  VisualDemoCard,
} from '../data/academicCurriculum';
import { BEGINNER_STUDY_GUIDES } from '../data/beginnerStudyGuides';
import { audioEngine } from '../audio/audioEngine';
import { AccidentalStyle, KeySignatureId, MusicStaffSVG, GrandStaffSVG, formatStaffNoteLabel } from './MusicStaffSVG';
import { CuriosityVisualLab, CuriosityVisualType } from './CuriosityVisualLab';
import { IncomingCapstoneComposition } from './MusicMakerPanel';
import { CapstoneComposerWorkshop, ProgressBackupToolbar, TheoryFlashcardsModal } from './CapstoneAndTools';

function getVisualTypeForLesson(id: string): CuriosityVisualType {
  if (id === 'read-0-0-sound-silence') return 'wave_vs_noise';
  if (id === 'read-0-0b-four-properties') return 'harmonics_adsr';
  if (id === 'read-0-4-fingers-posture' || id === 'read-28-hanon-technique') return 'hand_fingering_map';
  if (id === 'read-11-bass-clef' || id === 'read-27-beyer-two-hands') return 'grand_staff_symmetry';
  if (id === 'read-16-expression-form') return 'expression_roadmap';
  if (id === 'read-29-musical-forms') return 'musical_form_blocks';
  if (id === 'read-33-turkish-makam-bridge') return 'makam_koma_ruler';
  if (
    id === 'read-0-0c-pulse-kodaly' ||
    id === 'read-8-durations' ||
    id === 'read-17-meters-syncopation'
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

const FAST_PDF_MAX_PAGES: Record<string, number> = {
  'mount-fundamentals': 148,
  'beyer-op101': 28,
};

function extractStartPage(hint?: string): number | null {
  if (!hint) return null;
  const match = hint.match(/s\.\s*(\d+)/i);
  if (!match) return null;
  const n = Number(match[1]);
  return Number.isFinite(n) && n >= 1 ? n : null;
}

const EAR_INTERVALS: Array<{ id: string; label: string; semitones: number; hint: string }> = [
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

const EAR_CHORDS: Array<{ id: string; label: string; intervals: number[]; hint: string }> = [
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

// Transposition presets for breaking out of C Major on Steps 12, 21, 23, 27
const TRANSPOSE_OPTIONS: Array<{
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

const TRANSPOSABLE_LESSON_IDS = new Set([
  'read-4-scale-step',
  'read-13-circle-fifths',
  'read-15-harmony',
  'read-19-diatonic-chords',
]);

// Step 20: Interactive 3-Variant A Minor Scale Drills
const STEP20_MINOR_VARIANTS: Record<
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

const WEAK_LESSONS_STORAGE_KEY = 'sa11_weak_lessons_v1';

function loadWeakLessons(): string[] {
  try {
    const raw = localStorage.getItem(WEAK_LESSONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Ear,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Flame,
  Gauge,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  RotateCcw,
  Sigma,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';

interface NoteReadingLabProps {
  selectedToneCode: string;
  userPlayedMidis: number[];
  progressMap: Record<string, number>;
  focusStudyMode?: boolean;
  onToggleFocusStudyMode?: () => void;
  onEnsureKeyboardVisible?: () => void;
  onUpdateStepProgress: (key: string, step: number) => void;
  onPreviewNote: (midi: number | null) => void;
  onPreviewChord?: (midis: number[]) => void;
  onSetSightTarget: (midi: number | null) => void;
  onSetSightTargets?: (midis: number[]) => void;
  onChordModeChange?: (active: boolean) => void;
  onImportProgressMap?: (imported: Record<string, number>) => void;
  onSendToMusicMaker?: (comp: IncomingCapstoneComposition) => void;
}

type QuizLevel = 'level1' | 'level2' | 'level3' | 'level4' | 'level4b' | 'level5' | 'level6' | 'level7';
type StudySubTab = 'all' | 'theory' | 'practice' | 'check';

const QUIZ_POOLS: Record<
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
    label: 'Seviye 5 · 𝄢 Fa (Bas) Anahtarı (F3–C4)',
    desc: 'Sol el bölgesi: Fa3, Sol3, La3, Si3, Orta Do (C4)',
    midis: [53, 55, 57, 59, 60],
    clef: 'bass',
  },
  level6: {
    label: 'Seviye 6 · Sol Majör Donanımı (1♯: Fa♯)',
    desc: 'Donanımda Fa♯! Portede gördüğün Fa notasında Fa♯ siyah tuşuna bas!',
    midis: [62, 64, 66, 67, 69, 71, 72, 74, 76, 78, 79],
    clef: 'treble',
    accidentalStyle: 'sharp',
    keySignature: 'G',
  },
  level7: {
    label: 'Seviye 7 · Fa Majör Donanımı (1♭: Si♭)',
    desc: 'Donanımda Si♭! Portede gördüğün Si notasında Si♭ siyah tuşuna bas!',
    midis: [60, 62, 64, 65, 67, 69, 70, 72, 74, 76, 77],
    clef: 'treble',
    accidentalStyle: 'flat',
    keySignature: 'F',
  },
};

const NOTE_DURATIONS = [
  { symbol: '𝅝', name: 'Birlik Nota', beats: '4 Vuruş', desc: 'İçi boş, sapsız (1–2–3–4).', durationMs: 1600 },
  { symbol: '𝅗𝅥.', name: 'Noktalı İkilik', beats: '3 Vuruş', desc: '2 + 1 = 3 vuruş (3/4’ü doldurur).', durationMs: 1200 },
  { symbol: '𝅗𝅥', name: 'İkilik Nota', beats: '2 Vuruş', desc: 'İçi boş, saplı (1–2).', durationMs: 800 },
  { symbol: '♩.', name: 'Noktalı Dörtlük', beats: '1.5 Vuruş', desc: '1 + ½ = 1.5 vuruş (sık sekizlikle eşleşir).', durationMs: 600 },
  { symbol: '♩', name: 'Dörtlük Nota', beats: '1 Vuruş', desc: 'İçi dolu, saplı (1 vuruş).', durationMs: 400 },
  { symbol: '♪', name: 'Sekizlik Nota', beats: '½ Vuruş', desc: 'İçi dolu, çengelli (hızlı).', durationMs: 200 },
  { symbol: '𝄽', name: 'Dörtlük Sus', beats: '1 Vuruş Es', desc: '1 vuruş sessiz bekleme.', durationMs: 0 },
];

function pickNextRandom(pool: number[], prev: number | null): number {
  const candidates = pool.length > 1 ? pool.filter((m) => m !== prev) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function generateMeasure(pool: number[]): number[] {
  const arr: number[] = [];
  let prev: number | null = null;
  for (let i = 0; i < 4; i++) {
    const n = pickNextRandom(pool, prev);
    arr.push(n);
    prev = n;
  }
  return arr;
}

function playMetronomeClick(accent: boolean) {
  audioEngine.playMetronomeTick(accent);
}

export const NoteReadingLab: React.FC<NoteReadingLabProps> = ({
  selectedToneCode,
  userPlayedMidis,
  progressMap,
  focusStudyMode = false,
  onToggleFocusStudyMode,
  onEnsureKeyboardVisible,
  onUpdateStepProgress,
  onPreviewNote,
  onPreviewChord,
  onSetSightTarget,
  onSetSightTargets,
  onChordModeChange,
  onImportProgressMap,
  onSendToMusicMaker,
}) => {
  const [viewMode, setViewMode] = useState<'course' | 'library'>('course');
  const [showRoadmap, setShowRoadmap] = useState<boolean>(false);
  const [showFlashcards, setShowFlashcards] = useState<boolean>(false);
  const [studyTab, setStudyTab] = useState<StudySubTab>('all');
  const [selectedStepId, setSelectedStepId] = useState<string>(ACADEMIC_CURRICULUM[0].id);
  const [showNames, setShowNames] = useState<boolean>(true);
  const [showFingerings, setShowFingerings] = useState<boolean>(true);
  const [show3DHint, setShow3DHint] = useState<boolean>(true);
  const [minorVariant, setMinorVariant] = useState<'natural' | 'harmonic' | 'melodic'>('natural');
  const [transposeKey, setTransposeKey] = useState<KeySignatureId>('C');
  const [rhythmPatternIdx, setRhythmPatternIdx] = useState<number>(0);
  const [intervalDescending, setIntervalDescending] = useState<boolean>(false);
  const [isDrilling, setIsDrilling] = useState<boolean>(false);
  const [practiceStyle, setPracticeStyle] = useState<'arpeggio' | 'chord'>('chord');
  const [chordStepIdx, setChordStepIdx] = useState<number>(0);
  const [chordJustMatched, setChordJustMatched] = useState<boolean>(false);
  // Live Two-Hand Grand Staff Practice (Steps 19, 35, 39)
  const [grandActive, setGrandActive] = useState<boolean>(false);
  const [grandColIdx, setGrandColIdx] = useState<number>(0);
  const [grandJustMatched, setGrandJustMatched] = useState<boolean>(false);

  // In-App Fast PDF Reader state
  const [activePdfBook, setActivePdfBook] = useState<AcademicBook | null>(null);
  const [activePdfUseFull, setActivePdfUseFull] = useState<boolean>(false);
  const [activePdfPage, setActivePdfPage] = useState<number | null>(null);

  // Mini Concept Check answers & weak-lesson spaced repetition tracker
  const [conceptAnswers, setConceptAnswers] = useState<Record<string, number>>({});
  const [weakLessons, setWeakLessons] = useState<string[]>(() => loadWeakLessons());
  const [roadmapFilter, setRoadmapFilter] = useState<'all' | 'weak' | 'done'>('all');
  const [showTechFormula, setShowTechFormula] = useState<boolean>(false);

  // Live Metronome
  const [metroOn, setMetroOn] = useState(false);
  const [metroBpm, setMetroBpm] = useState(76);
  const [metroBeat, setMetroBeat] = useState(0);

  // Lesson-embedded Rhythm Tapping Trainer (Steps 3, 16, 25)
  const [rhythmActive, setRhythmActive] = useState(false);
  const [rhythmTickBeat, setRhythmTickBeat] = useState(0);
  const [rhythmLastGrade, setRhythmLastGrade] = useState<{ label: string; deltaMs: number; tone: 'ok' | 'warn' | 'danger' } | null>(null);
  const [rhythmScores, setRhythmScores] = useState<number[]>([]);
  const rhythmStartRef = useRef<number>(0);

  // Step 17: 4-Note Measure Sight-Reading
  const [measureLevel, setMeasureLevel] = useState<QuizLevel>('level1');
  const [measureNotes, setMeasureNotes] = useState<number[]>(() => generateMeasure(QUIZ_POOLS.level1.midis));
  const [measureIdx, setMeasureIdx] = useState(0);
  const [measureActive, setMeasureActive] = useState(false);
  const [measuresDone, setMeasuresDone] = useState(0);

  // Step 18: Exam & Ear Training (Sight + Note Ear + Interval Ear + Chord Quality Ear)
  const [examMode, setExamMode] = useState<'sight' | 'ear' | 'interval' | 'chord'>('sight');
  const [level, setLevel] = useState<QuizLevel>('level1');
  const [quizActive, setQuizActive] = useState(false);
  const [quizTargetMidi, setQuizTargetMidi] = useState<number>(60);
  const [intervalQuestion, setIntervalQuestion] = useState<{ root: number; item: typeof EAR_INTERVALS[number] }>(() => ({
    root: 60,
    item: EAR_INTERVALS[3], // M3 default
  }));
  const [chordQuestion, setChordQuestion] = useState<{ root: number; item: typeof EAR_CHORDS[number] }>(() => ({
    root: 60,
    item: EAR_CHORDS[0], // Major default
  }));
  const [earPickedId, setEarPickedId] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');

  const prevPlayedSetRef = useRef<Set<number>>(new Set());
  const demoTimersRef = useRef<number[]>([]);
  const previewTimerRef = useRef<number | null>(null);
  const earAudioTimerRef = useRef<number | null>(null);
  const chordAdvanceTimerRef = useRef<number | null>(null);
  const grandAdvanceTimerRef = useRef<number | null>(null);
  const measureAdvanceTimerRef = useRef<number | null>(null);
  const quizAdvanceTimerRef = useRef<number | null>(null);
  const chordEarArmedRef = useRef<boolean>(true);
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(false);
  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );
  const selectedToneRef = useRef(selectedTone);
  selectedToneRef.current = selectedTone;
  const onPreviewNoteRef = useRef(onPreviewNote);
  onPreviewNoteRef.current = onPreviewNote;
  const onPreviewChordRef = useRef(onPreviewChord);
  onPreviewChordRef.current = onPreviewChord;
  const onUpdateStepProgressRef = useRef(onUpdateStepProgress);
  onUpdateStepProgressRef.current = onUpdateStepProgress;

  const currentLesson = useMemo(
    () => ACADEMIC_CURRICULUM.find((l) => l.id === selectedStepId) ?? ACADEMIC_CURRICULUM[0],
    [selectedStepId]
  );

  const beginnerGuide = BEGINNER_STUDY_GUIDES[currentLesson.id];

  // Persist weak-lesson review flags
  useEffect(() => {
    try {
      localStorage.setItem(WEAK_LESSONS_STORAGE_KEY, JSON.stringify(weakLessons));
    } catch {}
  }, [weakLessons]);

  // Pause any hidden practice/exam cleanly if user switches studyTab away from Practice/All
  useEffect(() => {
    if (studyTab === 'theory' || studyTab === 'check') {
      setIsDrilling(false);
      setGrandActive(false);
      setMeasureActive(false);
      setQuizActive(false);
      setRhythmActive(false);
    }
  }, [studyTab]);

  // Embedded Lesson Rhythm Tapping loop (supports multiple meters + rest-tap warning + asymmetric Aksak accents!)
  const rhythmChoices = currentLesson.rhythmPatterns ?? (currentLesson.rhythmPattern ? [currentLesson.rhythmPattern] : []);
  const activeRhythm = rhythmChoices[rhythmPatternIdx] ?? rhythmChoices[0];
  const handleRhythmTapRef = useRef<() => void>(() => {});
  handleRhythmTapRef.current = () => {
    if (!rhythmActive || !activeRhythm) return;
    const beatMs = (60 / activeRhythm.bpm) * 1000;
    const loopMs = activeRhythm.totalBeats * beatMs;
    const elapsed = ((performance.now() - rhythmStartRef.current) % loopMs + loopMs) % loopMs;
    // Check if user accidentally tapped during an explicit Rest (Es) beat!
    if (activeRhythm.restOffsets && activeRhythm.restOffsets.length > 0) {
      for (const ro of activeRhythm.restOffsets) {
        let rDiff = elapsed - ro * beatMs;
        if (rDiff > loopMs / 2) rDiff -= loopMs;
        if (rDiff < -loopMs / 2) rDiff += loopMs;
        if (Math.abs(rDiff) <= 120) {
          setRhythmLastGrade({ label: 'Sus (Es) anında vurdun!', deltaMs: Math.round(rDiff), tone: 'danger' });
          setRhythmScores((prev) => [...prev.slice(-11), 20]);
          return;
        }
      }
    }
    let bestDelta = Infinity;
    for (const off of activeRhythm.beatOffsets) {
      const targetMs = off * beatMs;
      let diff = elapsed - targetMs;
      if (diff > loopMs / 2) diff -= loopMs;
      if (diff < -loopMs / 2) diff += loopMs;
      if (Math.abs(diff) < Math.abs(bestDelta)) bestDelta = diff;
    }
    const absErr = Math.abs(bestDelta);
    const rounded = Math.round(bestDelta);
    const score = Math.max(0, Math.round(100 - (absErr / 180) * 100));
    const grade: { label: string; deltaMs: number; tone: 'ok' | 'warn' | 'danger' } =
      absErr <= 45
        ? { label: 'Mükemmel!', deltaMs: rounded, tone: 'ok' }
        : absErr <= 95
        ? { label: rounded < 0 ? 'İyi (Hafif Erken)' : 'İyi (Hafif Geç)', deltaMs: rounded, tone: 'warn' }
        : { label: rounded < 0 ? 'Erken' : 'Geç', deltaMs: rounded, tone: 'danger' };
    setRhythmLastGrade(grade);
    setRhythmScores((prev) => [...prev.slice(-11), score]);
    audioEngine.playShortNote(60, selectedToneRef.current, 140, 0.55);
  };

  useEffect(() => {
    const practiceVisible = studyTab === 'all' || studyTab === 'practice';
    if (!rhythmActive || !activeRhythm || viewMode !== 'course' || !practiceVisible) {
      setRhythmTickBeat(-1);
      return;
    }
    rhythmStartRef.current = performance.now();
    const totalHalfBeats = Math.round(activeRhythm.totalBeats * 2);
    const accents = activeRhythm.accentHalfBeats;
    let halfBeat = 0;
    playMetronomeClick(true);
    setRhythmTickBeat(0);
    const halfBeatMs = Math.round(((60 / activeRhythm.bpm) * 1000) / 2);
    const id = window.setInterval(() => {
      halfBeat = (halfBeat + 1) % totalHalfBeats;
      if (halfBeat === 0) {
        rhythmStartRef.current = performance.now();
      }
      if (accents && accents.length > 0) {
        if (accents.includes(halfBeat)) {
          playMetronomeClick(halfBeat === 0);
        }
      } else if (halfBeat % 2 === 0) {
        playMetronomeClick(halfBeat === 0);
      }
      setRhythmTickBeat(halfBeat);
    }, halfBeatMs);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) handleRhythmTapRef.current();
      }
    };
    const blockSpaceScroll = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keypress', blockSpaceScroll, true);
    window.addEventListener('keyup', blockSpaceScroll, true);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keypress', blockSpaceScroll, true);
      window.removeEventListener('keyup', blockSpaceScroll, true);
    };
  }, [rhythmActive, activeRhythm, viewMode, studyTab]);

  // Live Metronome loop
  useEffect(() => {
    if (!metroOn) {
      setMetroBeat(0);
      return;
    }
    let beat = 0;
    playMetronomeClick(true);
    setMetroBeat(1);
    const ms = Math.round((60 / metroBpm) * 1000);
    const id = window.setInterval(() => {
      beat = (beat + 1) % 4;
      playMetronomeClick(beat === 0);
      setMetroBeat(beat + 1);
    }, ms);
    return () => window.clearInterval(id);
  }, [metroOn, metroBpm]);

  // Derived drill data supporting Step 20 3-Minor Variant Switcher & Multi-Key Transposition (Steps 12, 21, 23, 27)
  const isTransposable = TRANSPOSABLE_LESSON_IDS.has(currentLesson.id);
  const transposeMeta = useMemo(
    () => TRANSPOSE_OPTIONS.find((t) => t.id === transposeKey) ?? TRANSPOSE_OPTIONS[0],
    [transposeKey]
  );
  const baseKeySemitones = currentLesson.keySignature === 'G' ? 7 : currentLesson.keySignature === 'F' ? 5 : 0;
  const rawTransposeDelta = isTransposable ? transposeMeta.semitonesFromC - baseKeySemitones : 0;

  const shiftNotesSafely = (arr: number[], delta: number): number[] => {
    if (delta === 0) return arr;
    let d = delta;
    const maxM = Math.max(...arr);
    const minM = Math.min(...arr);
    if (maxM + d > 84) d -= 12;
    if (minM + d < 53) d += 12;
    return arr.map((m) => Math.max(53, Math.min(84, m + d)));
  };

  const activeDrillMidis = useMemo(() => {
    if (currentLesson.id === 'read-12-minor-scales') {
      return STEP20_MINOR_VARIANTS[minorVariant].midis;
    }
    return shiftNotesSafely(currentLesson.midis, rawTransposeDelta);
  }, [currentLesson, minorVariant, rawTransposeDelta]);

  const activeDrillFingerings = useMemo(() => {
    if (currentLesson.id === 'read-12-minor-scales') {
      return STEP20_MINOR_VARIANTS[minorVariant].fingerings;
    }
    return currentLesson.fingerings;
  }, [currentLesson, minorVariant]);

  const activeKeySignature: KeySignatureId | undefined = isTransposable
    ? transposeMeta.id
    : currentLesson.keySignature;

  const activeAccidentalStyle: AccidentalStyle = isTransposable
    ? transposeMeta.accidentalStyle
    : currentLesson.accidentalStyle ?? 'sharp';

  const isStepDrillKind =
    currentLesson.kind === 'basics' || currentLesson.kind === 'guided' || currentLesson.kind === 'durations';
  const chordDrills = useMemo(() => {
    const base = currentLesson.chordDrills ?? [];
    if (!isTransposable || rawTransposeDelta === 0) return base;
    return base.map((ch) => ({
      ...ch,
      midis: shiftNotesSafely(ch.midis, rawTransposeDelta),
      symbol: `${ch.symbol} (${transposeMeta.id})`,
      hint: `${transposeMeta.label} tonunda transpoze`,
    }));
  }, [currentLesson, isTransposable, rawTransposeDelta, transposeMeta]);
  const hasChordDrills = chordDrills.length > 0;
  const isChordPractice = hasChordDrills && practiceStyle === 'chord';
  const chordFinished = isChordPractice && chordStepIdx >= chordDrills.length;
  const activeChordItem =
    isChordPractice && chordStepIdx < chordDrills.length ? chordDrills[chordStepIdx] : null;

  const drillStep = progressMap[currentLesson.id] ?? 0;
  const drillFinished = isStepDrillKind && drillStep >= activeDrillMidis.length;
  const currentDrillTarget =
    isDrilling && isStepDrillKind && !isChordPractice && drillStep < activeDrillMidis.length
      ? activeDrillMidis[drillStep]
      : null;

  const grandDemo = currentLesson.grandStaffDemo;
  const grandTotalCols = grandDemo ? Math.max(grandDemo.trebleMidis.length, grandDemo.bassMidis.length) : 0;
  const grandFinished = Boolean(grandDemo && grandTotalCols > 0 && grandColIdx >= grandTotalCols);
  const activeGrandPair = useMemo(() => {
    if (!grandDemo || !grandActive || grandColIdx >= grandTotalCols) return [];
    const bm = grandDemo.bassMidis[grandColIdx];
    const tm = grandDemo.trebleMidis[grandColIdx];
    return [bm, tm].filter((m): m is number => typeof m === 'number' && Number.isFinite(m));
  }, [grandDemo, grandActive, grandColIdx, grandTotalCols]);

  // Notify parent App when polyphonic chord detection should be enabled automatically
  useEffect(() => {
    const active =
      viewMode === 'course' &&
      (isChordPractice || grandActive || (currentLesson.kind === 'quiz' && quizActive && examMode === 'chord'));
    onChordModeChange?.(active);
    return () => onChordModeChange?.(false);
  }, [viewMode, isChordPractice, grandActive, currentLesson.kind, quizActive, examMode, onChordModeChange]);

  // Sync blue 3D keyboard hint target(s) ONLY when the user has explicitly started practice/exam
  useEffect(() => {
    const setTargets = (midis: number[]) => {
      if (onSetSightTargets) {
        onSetSightTargets(midis);
      } else {
        onSetSightTarget(midis[0] ?? null);
      }
    };

    if (viewMode !== 'course' || !show3DHint) {
      setTargets([]);
      return;
    }
    if (grandActive && activeGrandPair.length > 0) {
      setTargets(activeGrandPair);
    } else if (currentLesson.kind === 'quiz') {
      setTargets(quizActive && examMode === 'sight' ? [quizTargetMidi] : []);
    } else if (currentLesson.kind === 'measure') {
      setTargets(measureActive && measureIdx < measureNotes.length ? [measureNotes[measureIdx]] : []);
    } else if (isChordPractice) {
      setTargets(isDrilling && activeChordItem ? activeChordItem.midis : []);
    } else {
      setTargets(currentDrillTarget !== null ? [currentDrillTarget] : []);
    }
    return () => setTargets([]);
  }, [
    viewMode,
    currentLesson.kind,
    quizActive,
    show3DHint,
    examMode,
    quizTargetMidi,
    measureActive,
    measureIdx,
    measureNotes,
    isDrilling,
    isChordPractice,
    activeChordItem,
    currentDrillTarget,
    grandActive,
    activeGrandPair,
  ]);

  const playIntervalQuestionAudio = (q: { root: number; item: typeof EAR_INTERVALS[number] }, desc = intervalDescending) => {
    if (earAudioTimerRef.current !== null) {
      window.clearTimeout(earAudioTimerRef.current);
      earAudioTimerRef.current = null;
    }
    const high = Math.min(84, q.root + q.item.semitones);
    const first = desc ? high : q.root;
    const second = desc ? q.root : high;
    audioEngine.playShortNote(first, selectedToneRef.current, 420);
    earAudioTimerRef.current = window.setTimeout(() => {
      earAudioTimerRef.current = null;
      audioEngine.playShortNote(second, selectedToneRef.current, 520);
    }, 480);
  };

  const playChordQuestionAudio = (q: { root: number; item: typeof EAR_CHORDS[number] }) => {
    if (earAudioTimerRef.current !== null) {
      window.clearTimeout(earAudioTimerRef.current);
      earAudioTimerRef.current = null;
    }
    const midis = q.item.intervals.map((iv) => q.root + iv).filter((m) => m >= 53 && m <= 84);
    audioEngine.playChord(midis, selectedToneRef.current, 850);
  };

  const nextIntervalQuestion = (prevId?: string) => {
    const pool = EAR_INTERVALS.filter((x) => x.id !== prevId);
    const item = pool[Math.floor(Math.random() * pool.length)] ?? EAR_INTERVALS[0];
    const root = 60 + Math.floor(Math.random() * 8); // C4..G4 so +12 stays <= G5
    return { root, item };
  };

  const nextChordQuestion = (prevId?: string) => {
    const pool = EAR_CHORDS.filter((x) => x.id !== prevId);
    const item = pool[Math.floor(Math.random() * pool.length)] ?? EAR_CHORDS[0];
    const root = 57 + Math.floor(Math.random() * 8); // A3..E4 so +11 stays <= D#5
    return { root, item };
  };

  const submitEarChoice = (pickedId: string) => {
    if (!quizActive || quizFeedback === 'ok' || quizAdvanceTimerRef.current !== null) return;
    setEarPickedId(pickedId);
    const expectedId = examMode === 'interval' ? intervalQuestion.item.id : chordQuestion.item.id;
    if (pickedId === expectedId) {
      const nextStreak = streak + 1;
      setQuizFeedback('ok');
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      if (nextStreak >= 5) onUpdateStepProgressRef.current('read-10-quiz', 1);
      chordEarArmedRef.current = false;
      const modeAtSubmit = examMode;
      const prevIntId = intervalQuestion.item.id;
      const prevChId = chordQuestion.item.id;
      quizAdvanceTimerRef.current = window.setTimeout(() => {
        quizAdvanceTimerRef.current = null;
        setEarPickedId(null);
        setQuizFeedback('idle');
        if (modeAtSubmit === 'interval') {
          const nextQ = nextIntervalQuestion(prevIntId);
          setIntervalQuestion(nextQ);
          playIntervalQuestionAudio(nextQ);
        } else {
          const nextQ = nextChordQuestion(prevChId);
          setChordQuestion(nextQ);
          playChordQuestionAudio(nextQ);
        }
      }, 650);
    } else {
      setQuizFeedback('wrong');
      setWrongCount((w) => w + 1);
      setStreak(0);
    }
  };

  // Auto-play sound on new Ear Training target (single clean playback, no double-attack)
  useEffect(() => {
    if (viewMode !== 'course' || currentLesson.kind !== 'quiz' || !quizActive) return;
    if (examMode === 'ear') {
      audioEngine.playShortNote(quizTargetMidi, selectedToneRef.current, 550);
    }
  }, [viewMode, quizTargetMidi, quizActive, examMode, currentLesson.kind]);

  // Allow answering Chord Quality Ear Training directly by playing the EXACT chord on Casio SA-11!
  useEffect(() => {
    if (userPlayedMidis.length === 0) {
      chordEarArmedRef.current = true;
      return;
    }
    if (
      viewMode !== 'course' ||
      currentLesson.kind !== 'quiz' ||
      !quizActive ||
      examMode !== 'chord' ||
      quizFeedback === 'ok' ||
      !chordEarArmedRef.current
    ) {
      return;
    }
    const expectedMidis = chordQuestion.item.intervals.map((iv) => chordQuestion.root + iv);
    if (
      expectedMidis.length > 0 &&
      userPlayedMidis.length === expectedMidis.length &&
      expectedMidis.every((m) => userPlayedMidis.includes(m))
    ) {
      submitEarChoice(chordQuestion.item.id);
    }
  }, [viewMode, currentLesson.kind, quizActive, examMode, quizFeedback, chordQuestion, userPlayedMidis]);

  // Evaluate simultaneous two-hand column presses in Grand Staff Live Practice (Steps 19, 35, 39)
  useEffect(() => {
    if (viewMode !== 'course' || !grandActive || activeGrandPair.length === 0 || grandJustMatched) {
      return;
    }
    const allHeld = activeGrandPair.every((m) => userPlayedMidis.includes(m));
    if (allHeld) {
      setGrandJustMatched(true);
      if (grandAdvanceTimerRef.current !== null) {
        window.clearTimeout(grandAdvanceTimerRef.current);
      }
      grandAdvanceTimerRef.current = window.setTimeout(() => {
        grandAdvanceTimerRef.current = null;
        const nextCol = grandColIdx + 1;
        setGrandColIdx(nextCol);
        setGrandJustMatched(false);
        if (nextCol >= grandTotalCols) {
          setGrandActive(false);
        }
      }, 420);
    }
  }, [viewMode, grandActive, activeGrandPair, grandJustMatched, userPlayedMidis, grandColIdx, grandTotalCols]);

  // Evaluate simultaneous chord presses in Chord Practice Mode (Steps 22–23 & 26–42)
  useEffect(() => {
    if (viewMode !== 'course' || !isChordPractice || !isDrilling || !activeChordItem || chordJustMatched) {
      return;
    }
    const allHeld = activeChordItem.midis.every((m) => userPlayedMidis.includes(m));
    if (allHeld) {
      setChordJustMatched(true);
      if (chordAdvanceTimerRef.current !== null) {
        window.clearTimeout(chordAdvanceTimerRef.current);
      }
      chordAdvanceTimerRef.current = window.setTimeout(() => {
        chordAdvanceTimerRef.current = null;
        const nextIdx = chordStepIdx + 1;
        setChordStepIdx(nextIdx);
        setChordJustMatched(false);
        if (nextIdx >= chordDrills.length) {
          onUpdateStepProgressRef.current(currentLesson.id, currentLesson.midis.length);
        }
      }, 480);
    }
  }, [
    viewMode,
    isChordPractice,
    isDrilling,
    activeChordItem,
    chordJustMatched,
    userPlayedMidis,
    chordStepIdx,
    chordDrills.length,
    currentLesson.id,
    currentLesson.midis.length,
  ]);

  // Evaluate user key presses using exact new key-on edge detection (handles overlapping keys & repeated notes!)
  useEffect(() => {
    const prevSet = prevPlayedSetRef.current;
    const newlyPressed = userPlayedMidis.filter((m) => !prevSet.has(m));
    prevPlayedSetRef.current = new Set(userPlayedMidis);

    if (viewMode !== 'course' || newlyPressed.length === 0) {
      return;
    }

    // If lesson Rhythm Tapping Trainer is running (and visible), any SA-11/PC key press registers as a tap!
    if (rhythmActive && activeRhythm && (studyTab === 'all' || studyTab === 'practice')) {
      handleRhythmTapRef.current();
      return;
    }

    if (isStepDrillKind) {
      if (isChordPractice || !isDrilling || currentDrillTarget === null) return;
      if (newlyPressed.includes(currentDrillTarget)) {
        onUpdateStepProgressRef.current(currentLesson.id, drillStep + 1);
      }
      return;
    }

    if (currentLesson.kind === 'measure') {
      if (!measureActive || measureIdx >= measureNotes.length) return;
      if (newlyPressed.includes(measureNotes[measureIdx])) {
        const nextIdx = measureIdx + 1;
        setMeasureIdx(nextIdx);
        if (nextIdx >= measureNotes.length) {
          const nextDone = measuresDone + 1;
          setMeasuresDone(nextDone);
          if (nextDone >= 3) onUpdateStepProgressRef.current('read-9-measure', 1);
          if (measureAdvanceTimerRef.current !== null) {
            window.clearTimeout(measureAdvanceTimerRef.current);
          }
          const levelPool = QUIZ_POOLS[measureLevel].midis;
          measureAdvanceTimerRef.current = window.setTimeout(() => {
            measureAdvanceTimerRef.current = null;
            setMeasureNotes(generateMeasure(levelPool));
            setMeasureIdx(0);
          }, 380);
        }
      }
      return;
    }

    if (!quizActive || quizFeedback === 'ok' || examMode === 'interval' || examMode === 'chord') return;
    if (newlyPressed.includes(quizTargetMidi)) {
      const nextStreak = streak + 1;
      setQuizFeedback('ok');
      setCorrectCount((c) => c + 1);
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      if (nextStreak >= 5) onUpdateStepProgressRef.current('read-10-quiz', 1);
      if (quizAdvanceTimerRef.current !== null) {
        window.clearTimeout(quizAdvanceTimerRef.current);
      }
      const pool = QUIZ_POOLS[level].midis;
      quizAdvanceTimerRef.current = window.setTimeout(() => {
        quizAdvanceTimerRef.current = null;
        setQuizTargetMidi((prev) => pickNextRandom(pool, prev));
        setQuizFeedback('idle');
      }, 420);
    } else {
      setQuizFeedback('wrong');
      setWrongCount((w) => w + 1);
      setStreak(0);
    }
  }, [
    viewMode,
    userPlayedMidis,
    isStepDrillKind,
    isChordPractice,
    isDrilling,
    currentDrillTarget,
    currentLesson,
    drillStep,
    measureActive,
    measureIdx,
    measureNotes,
    measureLevel,
    measuresDone,
    quizActive,
    quizFeedback,
    quizTargetMidi,
    streak,
    level,
    examMode,
    rhythmActive,
    activeRhythm,
    studyTab,
  ]);

  const completedSteps = useMemo(
    () =>
      ACADEMIC_CURRICULUM.filter((l) =>
        l.kind === 'quiz' || l.kind === 'measure'
          ? (progressMap[l.id] ?? 0) >= 1
          : (progressMap[l.id] ?? 0) >= l.midis.length
      ).length,
    [progressMap]
  );

  const clearMeasureAndQuizTimers = () => {
    if (earAudioTimerRef.current !== null) {
      window.clearTimeout(earAudioTimerRef.current);
      earAudioTimerRef.current = null;
    }
    if (measureAdvanceTimerRef.current !== null) {
      window.clearTimeout(measureAdvanceTimerRef.current);
      measureAdvanceTimerRef.current = null;
      // Avoid leaving Step 17 locked at measureIdx === 4 if cancelled mid-transition
      setMeasureNotes(generateMeasure(QUIZ_POOLS[measureLevel].midis));
      setMeasureIdx(0);
    }
    if (quizAdvanceTimerRef.current !== null) {
      window.clearTimeout(quizAdvanceTimerRef.current);
      quizAdvanceTimerRef.current = null;
      // Avoid leaving Step 18 locked at quizFeedback === 'ok' if cancelled mid-transition
      setQuizFeedback('idle');
      setEarPickedId(null);
    }
  };

  const stopLessonDemo = () => {
    for (const id of demoTimersRef.current) {
      window.clearTimeout(id);
    }
    demoTimersRef.current = [];
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    if (chordAdvanceTimerRef.current !== null) {
      window.clearTimeout(chordAdvanceTimerRef.current);
      chordAdvanceTimerRef.current = null;
      setChordJustMatched(false);
    }
    if (grandAdvanceTimerRef.current !== null) {
      window.clearTimeout(grandAdvanceTimerRef.current);
      grandAdvanceTimerRef.current = null;
      setGrandJustMatched(false);
    }
    clearMeasureAndQuizTimers();
    audioEngine.noteOff(60);
    onPreviewChord?.([]);
    onPreviewNote(null);
    setIsDemoPlaying(false);
  };

  // Cleanup any running demo/preview/advance timers & 3D preview highlights on unmount
  useEffect(() => {
    return () => {
      for (const id of demoTimersRef.current) window.clearTimeout(id);
      if (previewTimerRef.current !== null) window.clearTimeout(previewTimerRef.current);
      if (earAudioTimerRef.current !== null) window.clearTimeout(earAudioTimerRef.current);
      if (chordAdvanceTimerRef.current !== null) window.clearTimeout(chordAdvanceTimerRef.current);
      if (grandAdvanceTimerRef.current !== null) window.clearTimeout(grandAdvanceTimerRef.current);
      if (measureAdvanceTimerRef.current !== null) window.clearTimeout(measureAdvanceTimerRef.current);
      if (quizAdvanceTimerRef.current !== null) window.clearTimeout(quizAdvanceTimerRef.current);
      onPreviewChordRef.current?.([]);
      onPreviewNoteRef.current(null);
    };
  }, []);

  const playNoteWithVisual = (midi: number, durationMs = 420) => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    audioEngine.playShortNote(midi, selectedTone, durationMs);
    onPreviewNote(midi);
    previewTimerRef.current = window.setTimeout(() => {
      previewTimerRef.current = null;
      onPreviewNote(null);
    }, durationMs);
  };

  const playChordWithVisual = (midis: number[], durationMs = 780) => {
    if (previewTimerRef.current !== null) {
      window.clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    audioEngine.playChord(midis, selectedTone, durationMs);
    if (onPreviewChord) {
      onPreviewChord(midis);
    } else if (midis.length > 0) {
      onPreviewNote(midis[0]);
    }
    previewTimerRef.current = window.setTimeout(() => {
      previewTimerRef.current = null;
      onPreviewChord?.([]);
      onPreviewNote(null);
    }, durationMs);
  };

  const runDemoAction = (action: NonNullable<VisualDemoCard['demoAction']>) => {
    stopLessonDemo();
    const ctx = audioEngine.ensureContext();
    const now = ctx.currentTime;
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      demoTimersRef.current.push(id);
    };
    if (action === 'musical_tone') {
      playNoteWithVisual(69, 750);
    } else if (action === 'noise') {
      const len = Math.floor(ctx.sampleRate * 0.55);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.25;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
      src.connect(g);
      g.connect(ctx.destination);
      src.onended = () => {
        try { src.disconnect(); } catch {}
        try { g.disconnect(); } catch {}
      };
      src.start(now);
    } else if (action === 'pitch_hl') {
      playNoteWithVisual(53, 450);
      schedule(() => playNoteWithVisual(77, 450), 550);
    } else if (action === 'dur_sl') {
      playNoteWithVisual(60, 140);
      schedule(() => playNoteWithVisual(60, 1100), 340);
    } else if (action === 'dyn_pf') {
      audioEngine.playShortNote(60, selectedTone, 420, 0.14);
      schedule(() => audioEngine.playShortNote(60, selectedTone, 480, 0.85), 550);
    } else if (action === 'timbre_cmp') {
      audioEngine.playShortNote(60, SA11_TONES[0], 420);
      schedule(() => audioEngine.playShortNote(60, SA11_TONES[23], 420), 520);
      schedule(() => audioEngine.playShortNote(60, SA11_TONES[6], 480), 1040);
    }
  };

  const playLessonDemo = (midis: Array<number | null>, durs?: Array<4 | 3 | 2 | 1.5 | 1 | 0.5>, forcePlay = false) => {
    // If already playing and not forcePlay, clicking again cleanly stops instead of stacking overlapping notes!
    if (isDemoPlaying && !forcePlay) {
      stopLessonDemo();
      return;
    }
    stopLessonDemo();
    if (midis.length === 0) return;

    setIsDemoPlaying(true);
    let accMs = 0;
    const beatMs = Math.round((60 / metroBpm) * 1000);
    midis.forEach((m, i) => {
      const noteDur = Math.round((durs?.[i] ?? 1) * beatMs * 0.85);
      const startAt = accMs;
      if (m !== null) {
        const tid = window.setTimeout(() => playNoteWithVisual(m, Math.max(150, noteDur)), startAt);
        demoTimersRef.current.push(tid);
      }
      accMs += Math.round((durs?.[i] ?? 1) * beatMs);
    });
    const endTid = window.setTimeout(() => {
      demoTimersRef.current = [];
      setIsDemoPlaying(false);
    }, accMs + 80);
    demoTimersRef.current.push(endTid);
  };

  const playGrandStaffDemo = () => {
    if (!grandDemo) return;
    if (isDemoPlaying) {
      stopLessonDemo();
      return;
    }
    stopLessonDemo();
    const cols = Math.max(grandDemo.trebleMidis.length, grandDemo.bassMidis.length);
    if (cols === 0) return;
    setIsDemoPlaying(true);
    const stepMs = Math.round((60 / Math.max(52, metroBpm)) * 1000);
    for (let c = 0; c < cols; c++) {
      const pair = [grandDemo.bassMidis[c], grandDemo.trebleMidis[c]].filter(
        (m): m is number => typeof m === 'number' && Number.isFinite(m)
      );
      const tid = window.setTimeout(() => {
        if (pair.length > 0) playChordWithVisual(pair, Math.max(240, Math.round(stepMs * 0.85)));
      }, c * stepMs);
      demoTimersRef.current.push(tid);
    }
    const endTid = window.setTimeout(() => {
      demoTimersRef.current = [];
      setIsDemoPlaying(false);
    }, cols * stepMs + 120);
    demoTimersRef.current.push(endTid);
  };

  const selectLesson = (stepId: string) => {
    stopLessonDemo();
    const targetLesson = ACADEMIC_CURRICULUM.find((l) => l.id === stepId);
    setSelectedStepId(stepId);
    setMinorVariant('natural');
    setTransposeKey(targetLesson?.keySignature ?? 'C');
    setRhythmPatternIdx(0);
    setIsDrilling(false);
    setGrandActive(false);
    setGrandColIdx(0);
    setGrandJustMatched(false);
    setRhythmActive(false);
    setRhythmLastGrade(null);
    setRhythmScores([]);
    setChordStepIdx(0);
    setChordJustMatched(false);
    setMeasureActive(false);
    setQuizActive(false);
    setEarPickedId(null);
    setQuizFeedback('idle');
    setShowTechFormula(false);
  };

  const openBookInReader = (bookId: string, useFull = false, targetPage: number | null = null) => {
    stopLessonDemo();
    setRhythmActive(false);
    const found = ACADEMIC_BOOKS.find((b) => b.id === bookId) ?? ACADEMIC_BOOKS[0];
    const fastCap = FAST_PDF_MAX_PAGES[found.id];
    const needsFullForPage =
      targetPage !== null && typeof fastCap === 'number' && targetPage > fastCap;
    setActivePdfBook(found);
    setActivePdfUseFull(useFull || needsFullForPage || !found.fastFilename);
    setActivePdfPage(targetPage);
    setViewMode('library');
  };

  const curIdx = ACADEMIC_CURRICULUM.findIndex((l) => l.id === currentLesson.id);
  const prevLesson = curIdx > 0 ? ACADEMIC_CURRICULUM[curIdx - 1] : null;
  const nextLesson = curIdx >= 0 && curIdx + 1 < ACADEMIC_CURRICULUM.length ? ACADEMIC_CURRICULUM[curIdx + 1] : null;
  const accuracy = correctCount + wrongCount > 0 ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 100;
  const quizTargetKey = SA11_KEYS.find((k) => k.midi === quizTargetMidi);
  const activePdfUrl = activePdfBook
    ? `./books/${activePdfUseFull || !activePdfBook.fastFilename ? activePdfBook.filename : activePdfBook.fastFilename}${
        activePdfPage ? `#page=${activePdfPage}&view=FitH` : ''
      }`
    : '';

  const showTheorySection = studyTab === 'all' || studyTab === 'theory';
  const showPracticeSection = studyTab === 'all' || studyTab === 'practice';
  const showCheckSection = studyTab === 'all' || studyTab === 'check';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* UNIFIED SLEEK STUDY BAR (Replaces 2 stacked bars with 1 calm, spacious bar!) */}
      <div
        className="card"
        style={{
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', flex: '1 1 360px', minWidth: 0 }}>
          {/* Clean Segmented Switch */}
          <div className="segmented-control">
            <button
              className={`seg-btn ${viewMode === 'course' ? 'active' : ''}`}
              onClick={() => setViewMode('course')}
            >
              <GraduationCap size={14} /> Müfredat ({currentLesson.stepNo}/{ACADEMIC_CURRICULUM.length})
            </button>
            <button
              className={`seg-btn ${viewMode === 'library' ? 'active' : ''}`}
              onClick={() => {
                stopLessonDemo();
                setRhythmActive(false);
                setViewMode('library');
              }}
            >
              <BookOpen size={14} /> Kütüphane ({ACADEMIC_BOOKS.length})
            </button>
          </div>

          {viewMode === 'course' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: '1 1 240px', minWidth: 0, maxWidth: 460 }}>
              <button
                className="btn btn-sm"
                style={{ padding: '5px 8px' }}
                disabled={!prevLesson}
                onClick={() => prevLesson && selectLesson(prevLesson.id)}
                title="Önceki Adım"
              >
                <ChevronLeft size={14} />
              </button>

              <select
                className="select"
                style={{ flex: 1, minWidth: 0, padding: '5px 9px', fontSize: 12.6, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                value={currentLesson.id}
                onChange={(e) => selectLesson(e.target.value)}
              >
                {ACADEMIC_CURRICULUM.map((step) => {
                  const p = progressMap[step.id] ?? 0;
                  const done = step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
                  return (
                    <option key={step.id} value={step.id}>
                      {done ? '✓ ' : ''}{step.title}
                    </option>
                  );
                })}
              </select>

              <button
                className="btn btn-sm btn-primary"
                style={{ padding: '5px 8px' }}
                disabled={!nextLesson}
                onClick={() => nextLesson && selectLesson(nextLesson.id)}
                title="Sonraki Adım"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
          {viewMode === 'course' && (
            <>
              <button
                className={`btn btn-sm ${showFlashcards ? 'btn-primary' : ''}`}
                onClick={() => setShowFlashcards((v) => !v)}
                title="2 dakikalık hızlı teori ve donanım bilgi kartları"
              >
                <Sparkles size={13} /> Bilgi Kartları
              </button>
              <button
                className={`btn btn-sm ${showRoadmap ? 'btn-primary' : ''}`}
                onClick={() => setShowRoadmap((v) => !v)}
                title={`Tamamlanan ders sayısı: ${completedSteps} / ${ACADEMIC_CURRICULUM.length}`}
              >
                <ListChecks size={13} /> Harita ({completedSteps}/{ACADEMIC_CURRICULUM.length})
              </button>
            </>
          )}

          <button
            className={`btn btn-sm ${metroOn ? 'btn-danger' : ''}`}
            onClick={() => {
              if (!metroOn) setRhythmActive(false);
              setMetroOn((v) => !v);
            }}
          >
            {metroOn ? <><Square size={11} /> {metroBpm} BPM</> : <><Gauge size={13} /> Metronom</>}
          </button>

          {metroOn && (
            <>
              <input
                type="range"
                min={50}
                max={140}
                step={2}
                value={metroBpm}
                onChange={(e) => setMetroBpm(Number(e.target.value))}
                style={{ width: 76 }}
              />
              <div style={{ display: 'flex', gap: 3 }}>
                {[1, 2, 3, 4].map((b) => (
                  <span
                    key={b}
                    className="mono"
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10.5,
                      fontWeight: 700,
                      border: '1px solid var(--border)',
                      background: metroBeat === b ? (b === 1 ? 'var(--danger)' : 'var(--accent)') : 'var(--side)',
                      color: metroBeat === b ? '#fff' : 'var(--muted)',
                    }}
                  >
                    {b}
                  </span>
                ))}
              </div>
            </>
          )}

          {onToggleFocusStudyMode && (
            <button
              className={`btn btn-sm ${focusStudyMode ? 'btn-ok' : ''}`}
              onClick={onToggleFocusStudyMode}
              title="Yan menüyü ve 3D klavyeyi gizleyerek tüm ekranı ders çalışmaya ayırır"
            >
              {focusStudyMode ? <><Minimize2 size={13} /> Klavyeyi Göster</> : <><Maximize2 size={13} /> Tam Ekran</>}
            </button>
          )}
        </div>
      </div>

      {/* ================================================================= */}
      {/* VIEW 1: ACADEMIC PDF LIBRARY + FAST IN-APP PDF READER             */}
      {/* ================================================================= */}
      {viewMode === 'library' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Embedded Fast PDF Reader when a book is selected */}
          {activePdfBook && (
            <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15.5, color: 'var(--text-h)' }}>
                    📖 {activePdfBook.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {activePdfBook.author} · Şu an açık:{' '}
                    <strong>
                      {activePdfUseFull || !activePdfBook.fastFilename
                        ? `Tam Kitap (${activePdfBook.fullSizeLabel})`
                        : `Hızlı Başlangıç Sürümü (${activePdfBook.fastSizeLabel})`}
                    </strong>
                    {activePdfPage !== null && (
                      <span className="chip accent mono" style={{ marginLeft: 8, fontSize: 11 }}>
                        Hedef Sayfa: s. {activePdfPage}
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                  {activePdfBook.fastFilename && (
                    <button
                      className={`btn btn-sm ${!activePdfUseFull ? 'btn-primary' : ''}`}
                      onClick={() => {
                        const fastCap = FAST_PDF_MAX_PAGES[activePdfBook.id];
                        if (activePdfPage !== null && typeof fastCap === 'number' && activePdfPage > fastCap) {
                          setActivePdfPage(null);
                        }
                        setActivePdfUseFull(false);
                      }}
                    >
                      ⚡ Hızlı Sürüm ({activePdfBook.fastSizeLabel})
                    </button>
                  )}
                  {activePdfBook.fastFilename && (
                    <button
                      className={`btn btn-sm ${activePdfUseFull ? 'btn-primary' : ''}`}
                      onClick={() => setActivePdfUseFull(true)}
                    >
                      📚 Tam Kitap ({activePdfBook.fullSizeLabel})
                    </button>
                  )}
                  <a className="btn btn-sm" href={activePdfUrl} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={12} /> Yeni Sekme
                  </a>
                  <a className="btn btn-sm btn-ok" href={`./books/${activePdfBook.filename}`} download>
                    <Download size={12} /> İndir (Yerel)
                  </a>
                  <button
                    className="btn btn-sm"
                    onClick={() => {
                      setActivePdfBook(null);
                      setActivePdfPage(null);
                    }}
                    title="Okuyucuyu Kapat"
                  >
                    <X size={14} /> Kapat
                  </button>
                </div>
              </div>
              <iframe
                key={activePdfUrl}
                src={activePdfUrl}
                title={activePdfBook.title}
                style={{
                  width: '100%',
                  height: '76vh',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  background: '#f3f2ee',
                }}
              />
            </div>
          )}

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-h)' }}>
                Akademik Kaynak Kütüphanesi (Sistem İçi Yerel PDF Ders Kitapları)
              </h2>
              <p style={{ color: 'var(--text)', marginTop: 6, fontSize: 13.8, lineHeight: 1.65 }}>
                Tüm PDF kitaplar dış bir siteden değil, <strong>doğrudan bu uygulamanın kendi dosyalarından</strong> (<span className="mono">docs/books/</span>) sunulur.
                820 sayfalık <strong>Andre Mount</strong> (21.2 MB) ve 88 sayfalık <strong>Beyer Op. 101</strong> (9.8 MB) gibi büyük kitapların tarayıcıda saniyeler içinde açılması için
                <strong> 2.9 MB’lık Hızlı Başlangıç (Part I)</strong> sürümleri eklendi. İsterseniz <em>İndir (Yerel)</em> ile bilgisayarınıza kaydedip anında da açabilirsiniz.
              </p>
            </div>

            <div className="grid-2">
              {ACADEMIC_BOOKS.map((book) => (
                <div
                  key={book.id}
                  style={{
                    padding: 18,
                    borderRadius: 12,
                    border: `1px solid ${activePdfBook?.id === book.id ? 'var(--accent)' : 'var(--border)'}`,
                    background: 'var(--panel)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                      <span className="chip accent">{book.badge}</span>
                      <span className="chip ok mono" style={{ fontSize: 11 }}>
                        {book.fastSizeLabel ? `⚡ Hızlı: ${book.fastSizeLabel}` : `⚡ ${book.fullSizeLabel}`}
                      </span>
                    </div>
                    <h3 style={{ fontSize: 16.5, fontWeight: 800, color: 'var(--text-h)' }}>{book.title}</h3>
                    <div style={{ fontSize: 12.8, fontWeight: 600, color: 'var(--accent)', marginTop: 2 }}>{book.author}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>{book.license}</div>
                    <p style={{ fontSize: 13.5, color: 'var(--text)', marginTop: 9, lineHeight: 1.6 }}>{book.description}</p>
                    {book.fastLabel && (
                      <div style={{ fontSize: 12, color: 'var(--ok)', marginTop: 6, fontWeight: 600 }}>
                        ⚡ Hızlı Sürüm İçeriği: {book.fastLabel}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => openBookInReader(book.id, false)}
                    >
                      <FileText size={13} /> {book.fastFilename ? 'Hızlı Oku (Uygulama İçi)' : 'Uygulama İçi Oku'}
                    </button>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <a
                        className="btn btn-sm"
                        href={`./books/${book.fastFilename ?? book.filename}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink size={12} /> Yeni Sekme
                      </a>
                      <a
                        className="btn btn-sm"
                        href={`./books/${book.filename}`}
                        download
                        title={`Tam kitabı indir (${book.fullSizeLabel})`}
                      >
                        <Download size={12} /> Tam İndir ({book.fullSizeLabel.split('·')[0].trim()})
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================= */
        /* VIEW 2: SPACIOUS FULL-WIDTH 24-STEP STUDY WORKSPACE               */
        /* ================================================================= */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Quick 2-Minute Theory Flashcards Deck */}
          {showFlashcards && <TheoryFlashcardsModal onClose={() => setShowFlashcards(false)} />}

          {/* Optional Collapsible Grouped Roadmap Drawer (All Phases + Weak-Lesson Filter) */}
          {showRoadmap && (() => {
            const phaseGroups: Array<{ phase: string; steps: typeof ACADEMIC_CURRICULUM }> = [];
            for (const step of ACADEMIC_CURRICULUM) {
              const p = progressMap[step.id] ?? 0;
              const isDone = step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
              const isWeak = weakLessons.includes(step.id);
              if (roadmapFilter === 'weak' && !isWeak) continue;
              if (roadmapFilter === 'done' && !isDone) continue;
              const existing = phaseGroups.find((g) => g.phase === step.phase);
              if (existing) existing.steps.push(step);
              else phaseGroups.push({ phase: step.phase, steps: [step] });
            }
            const totalPhaseCount = new Set(ACADEMIC_CURRICULUM.map((s) => s.phase)).size;
            return (
              <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--text-h)' }}>
                    {ACADEMIC_CURRICULUM.length} Adımlı {totalPhaseCount} Aşamalı Eksiksiz Müzik Yol Haritası
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <div className="segmented-control">
                      <button
                        className={`seg-btn ${roadmapFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setRoadmapFilter('all')}
                      >
                        Tümü ({ACADEMIC_CURRICULUM.length})
                      </button>
                      <button
                        className={`seg-btn ${roadmapFilter === 'weak' ? 'active' : ''}`}
                        onClick={() => setRoadmapFilter('weak')}
                      >
                        Tekrar Önerilen ({weakLessons.length})
                      </button>
                      <button
                        className={`seg-btn ${roadmapFilter === 'done' ? 'active' : ''}`}
                        onClick={() => setRoadmapFilter('done')}
                      >
                        Tamamlanan ({completedSteps})
                      </button>
                    </div>
                    <span className="chip ok mono">İlerleme: {completedSteps} / {ACADEMIC_CURRICULUM.length}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, padding: '8px 10px', borderRadius: 9, background: 'var(--panel)', border: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 12.2, color: 'var(--muted)' }}>
                    İlerlemeni JSON olarak yedekleyebilir veya başarı sertifikanı indirebilirsin:
                  </span>
                  <ProgressBackupToolbar
                    completedSteps={completedSteps}
                    totalSteps={ACADEMIC_CURRICULUM.length}
                    progressMap={progressMap}
                    weakLessons={weakLessons}
                    onImportProgress={
                      onImportProgressMap
                        ? (impMap, impWeak) => {
                            onImportProgressMap(impMap);
                            setWeakLessons(impWeak);
                          }
                        : undefined
                    }
                  />
                </div>
                {phaseGroups.length === 0 ? (
                  <div style={{ fontSize: 13, color: 'var(--muted)', padding: '12px 4px' }}>
                    {roadmapFilter === 'weak'
                      ? 'Harika! Şu an tekrar önerilen (Mini Kavram Testinde hata yapılan) bir adım yok.'
                      : 'Henüz tamamlanan adım yok — 1. adımdan başlayabilirsin!'}
                  </div>
                ) : (
                  phaseGroups.map((group) => {
                    const doneInGroup = group.steps.filter((s) => {
                      const p = progressMap[s.id] ?? 0;
                      return s.kind === 'quiz' || s.kind === 'measure' ? p >= 1 : p >= s.midis.length;
                    }).length;
                    return (
                      <div key={group.phase} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingBottom: 4, borderBottom: '1px solid var(--border)' }}>
                          <span style={{ fontSize: 12.2, fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.2px' }}>
                            {group.phase}
                          </span>
                          <span className="mono" style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>
                            {doneInGroup}/{group.steps.length}
                          </span>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))', gap: 8 }}>
                          {group.steps.map((step) => {
                            const isSel = step.id === currentLesson.id;
                            const p = progressMap[step.id] ?? 0;
                            const isDone = step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
                            const isWeak = weakLessons.includes(step.id);
                            return (
                              <div
                                key={step.id}
                                onClick={() => {
                                  selectLesson(step.id);
                                  setShowRoadmap(false);
                                }}
                                style={{
                                  padding: '10px 12px',
                                  borderRadius: 9,
                                  border: `1.5px solid ${isSel ? 'var(--accent)' : isWeak ? 'rgba(217,119,6,0.55)' : 'var(--border)'}`,
                                  background: isSel ? 'var(--active-bg)' : isWeak ? '#fffaf2' : '#fff',
                                  cursor: 'pointer',
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4, marginBottom: 4, flexWrap: 'wrap' }}>
                                  <span className="chip" style={{ fontSize: 10.5 }}>{step.badge}</span>
                                  <div style={{ display: 'flex', gap: 4 }}>
                                    {isWeak && (
                                      <span className="chip" style={{ fontSize: 10, background: 'rgba(217,119,6,0.14)', color: 'var(--warn)', fontWeight: 700 }}>
                                        ↻ Tekrar
                                      </span>
                                    )}
                                    {isDone && <span className="chip ok mono">✓ Tamam</span>}
                                  </div>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: 12.8, color: 'var(--text-h)' }}>{step.title}</div>
                                <div style={{ fontSize: 11.4, color: 'var(--muted)', marginTop: 2 }}>{step.subtitle}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })()}

          {/* MAIN SPACIOUS LESSON CARD (Full 100% Width!) */}
          <div className="card" style={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Lesson Header + Section Sub-tabs */}
            <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    <span className="chip accent" style={{ fontWeight: 700 }}>Adım {currentLesson.stepNo} / {ACADEMIC_CURRICULUM.length}</span>
                    <span className="chip ok">{currentLesson.phase}</span>
                    <span className="chip">{currentLesson.badge}</span>
                  </div>
                  <h2 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-h)', letterSpacing: '-0.4px', lineHeight: 1.25 }}>
                    {currentLesson.title}
                  </h2>
                  <p style={{ color: 'var(--text)', marginTop: 8, fontSize: 15.2, lineHeight: 1.65 }}>
                    {currentLesson.intro}
                  </p>
                </div>

                {beginnerGuide && (
                  <button
                    className="btn btn-sm"
                    style={{ alignSelf: 'flex-start', whiteSpace: 'normal', textAlign: 'left', maxWidth: '100%' }}
                    onClick={() =>
                      openBookInReader(
                        beginnerGuide.recommendedBookId,
                        false,
                        extractStartPage(beginnerGuide.bookChapterHint)
                      )
                    }
                    title="Bu dersin ilgili kitabını doğrudan ilgili sayfa numarasından uygulama içi PDF okuyucuda aç"
                  >
                    <BookOpen size={14} color="var(--accent)" style={{ flexShrink: 0 }} /> Kaynak Kitabı Aç ({beginnerGuide.bookChapterHint})
                  </button>
                )}
              </div>

              {/* Clean Study Section Tabs */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                {([
                  { id: 'all', label: 'Geniş Görünüm (Tümü)' },
                  { id: 'theory', label: '1. Sıfırdan Rehber & Teori' },
                  { id: 'practice', label: '2. Klavye Uygulaması & Porte' },
                  { id: 'check', label: '3. Mini Kavram Testi' },
                ] as Array<{ id: StudySubTab; label: string }>).map((tab) => (
                  <button
                    key={tab.id}
                    className={`btn btn-sm ${studyTab === tab.id ? 'btn-primary' : ''}`}
                    onClick={() => {
                      if (tab.id !== 'all' && tab.id !== 'practice') {
                        setRhythmActive(false);
                        clearMeasureAndQuizTimers();
                      }
                      setStudyTab(tab.id);
                      if (tab.id === 'practice' && onEnsureKeyboardVisible) onEnsureKeyboardVisible();
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* =============================================================== */}
            {/* SECTION 1: BEGINNER GUIDE + DEEP ENGINEERING THEORY + FORMULAS  */}
            {/* =============================================================== */}
            {showTheorySection && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Zero-Knowledge Beginner Blueprint */}
                {beginnerGuide && (
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #f5f8ff 0%, #f9fbff 100%)',
                      border: '1px solid rgba(61, 90, 254, 0.22)',
                      borderRadius: 12,
                      padding: '18px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 14,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15, color: 'var(--accent)' }}>
                      <Lightbulb size={18} /> Sıfırdan Başlayanlar İçin: Sezgisel Anlatım & Nasıl Çalışmalısın?
                    </div>

                    <p style={{ fontSize: 14.8, color: 'var(--text-h)', lineHeight: 1.7 }}>
                      <strong>Günlük Hayat Analojisi:</strong> {beginnerGuide.analogy}
                    </p>

                    <div className="grid-2" style={{ gap: 14 }}>
                      {/* 3-Step Practice Plan */}
                      <div style={{ background: '#ffffff', borderRadius: 10, padding: '14px 16px', border: '1px solid var(--border)' }}>
                        <div style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--text-h)', marginBottom: 8 }}>
                          🎯 Adım Adım Çalışma Planı (3 Mikro Adım)
                        </div>
                        <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13.8, color: 'var(--text)', lineHeight: 1.6 }}>
                          {beginnerGuide.howToStudy.map((stepText, idx) => (
                            <li key={idx}>{stepText}</li>
                          ))}
                        </ol>
                      </div>

                      {/* Common Mistake + SA-11 Practical Tip */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ background: '#fffaf2', borderRadius: 10, padding: '12px 14px', border: '1px solid rgba(217, 119, 6, 0.28)' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 750, fontSize: 13, color: 'var(--warn)', marginBottom: 4 }}>
                            <AlertTriangle size={14} /> Yeni Başlayanların Sık Yaptığı Hata
                          </div>
                          <div style={{ fontSize: 13.4, color: 'var(--text)', lineHeight: 1.55 }}>{beginnerGuide.commonMistake}</div>
                        </div>
                        <div style={{ background: '#f2fbf7', borderRadius: 10, padding: '12px 14px', border: '1px solid rgba(47, 158, 110, 0.28)' }}>
                          <div style={{ fontWeight: 750, fontSize: 13, color: 'var(--ok)', marginBottom: 4 }}>
                            🎹 Casio SA-11 Pratik İpucu
                          </div>
                          <div style={{ fontSize: 13.4, color: 'var(--text)', lineHeight: 1.55 }}>{beginnerGuide.sa11Tip}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Rich, Accessible Music Lesson Explanation + Compact Optional Physics/Math Sidebar */}
                <div className="grid-study-split">
                  {/* Left (Wider): Clear, Everyone-Can-Understand 3-Part Lesson Narrative */}
                  <div style={{ background: '#ffffff', borderRadius: 12, padding: '20px 22px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div style={{ fontWeight: 800, fontSize: 16, color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <BookOpen size={17} color="var(--accent)" /> Detaylı Konu Anlatımı
                    </div>
                    {beginnerGuide ? (
                      beginnerGuide.lessonSections.map((sec, i) => (
                        <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          <h3 style={{ fontSize: 14.8, fontWeight: 750, color: 'var(--text-h)' }}>{sec.heading}</h3>
                          <p style={{ fontSize: 14.8, color: 'var(--text)', lineHeight: 1.78, whiteSpace: 'pre-line' }}>
                            {sec.body}
                          </p>
                        </div>
                      ))
                    ) : (
                      currentLesson.deepTheory.map((para, i) => (
                        <p key={i} style={{ fontSize: 14.6, color: 'var(--text)', lineHeight: 1.75 }}>
                          {para}
                        </p>
                      ))
                    )}
                  </div>

                  {/* Right: Key Summary Rules + Light Optional Physics & Math Box */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    <div style={{ background: 'var(--side)', borderRadius: 12, padding: '16px 18px', border: '1px solid var(--border)' }}>
                      <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8, color: 'var(--text-h)' }}>
                        📌 Akılda Kalacak Özet Kurallar
                      </div>
                      <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 7, fontSize: 13.8, lineHeight: 1.65 }}>
                        {currentLesson.rules.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Light, Non-Intimidating Engineering / Math Side Note with Expand Trigger */}
                    <div
                      style={{
                        background: '#f7f8ff',
                        border: '1px solid rgba(61, 90, 254, 0.22)',
                        borderRadius: 12,
                        padding: '15px 17px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.2, fontWeight: 800, color: 'var(--accent)' }}>
                          <Sigma size={15} /> Meraklısına: Fizik, Dalga & Matematik
                        </span>
                        <button
                          className={`btn btn-sm ${showTechFormula ? 'btn-primary' : ''}`}
                          style={{ padding: '4px 10px', fontSize: 11.8, whiteSpace: 'normal', maxWidth: '100%' }}
                          onClick={() => setShowTechFormula((v) => !v)}
                        >
                          {showTechFormula ? 'Labı Daralt ▲' : '📊 Dalga Grafiği & Derin Analiz ▼'}
                        </button>
                      </div>

                      {beginnerGuide?.lightMathNote && (
                        <p style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.65 }}>
                          {beginnerGuide.lightMathNote}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* FULL-WIDTH EXPANDABLE "MERAKLISINA" VISUAL WAVE & MATH LAB */}
                {showTechFormula && (
                  <div
                    style={{
                      background: 'linear-gradient(180deg, #f5f7ff 0%, #fafbff 100%)',
                      border: '1.5px solid rgba(61, 90, 254, 0.28)',
                      borderRadius: 12,
                      padding: '18px 20px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 16,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Sigma size={17} /> Meraklısına Laboratuvarı — İnteraktif Grafik, Akustik & Matematiksel Analiz
                      </div>
                      <button className="btn btn-sm" onClick={() => setShowTechFormula(false)}>
                        <X size={13} /> Kapat
                      </button>
                    </div>

                    {/* Interactive SVG Wave / Harmonic / Circle of Fifths / Z12 PLR / Modes / Voice Leading Graph */}
                    <CuriosityVisualLab
                      visualType={getVisualTypeForLesson(currentLesson.id)}
                      onPreviewChord={(midis) => playChordWithVisual(midis, 780)}
                      onPreviewScale={(midis) => playLessonDemo(midis, undefined, true)}
                    />

                    {/* Deep Physics / Music-Math Analysis + Formula Box */}
                    <div className={currentLesson.formulaBox ? 'grid-2' : ''} style={{ gap: 14, alignItems: 'start' }}>
                      <div style={{ background: '#ffffff', borderRadius: 10, padding: '14px 16px', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--text-h)' }}>
                          🔬 Derin Akademik & Akustik Analiz
                        </div>
                        {currentLesson.deepTheory.map((para, i) => (
                          <p key={i} style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.68, whiteSpace: 'pre-line' }}>
                            {para}
                          </p>
                        ))}
                      </div>

                      {currentLesson.formulaBox && (
                        <div style={{ background: '#ffffff', borderRadius: 10, padding: '14px 16px', border: '1px solid rgba(61, 90, 254, 0.22)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--accent)' }}>
                            📐 {currentLesson.formulaBox.title}
                          </div>
                          <div
                            className="mono"
                            style={{
                              fontSize: 13.8,
                              fontWeight: 700,
                              color: 'var(--text-h)',
                              background: '#f4f6ff',
                              padding: '10px 12px',
                              borderRadius: 8,
                              border: '1px solid rgba(61, 90, 254, 0.16)',
                              overflowX: 'auto',
                            }}
                          >
                            {currentLesson.formulaBox.equation}
                          </div>
                          <div style={{ fontSize: 13.2, color: 'var(--text)', lineHeight: 1.6 }}>
                            {currentLesson.formulaBox.explanation}
                          </div>
                          <div style={{ fontSize: 11.8, color: 'var(--muted)', marginTop: 4 }}>
                            Kaynak: <strong>{currentLesson.bookRef}</strong>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 2: INTERACTIVE DEMOS + STAFF + KEYBOARD DRILLS          */}
            {/* =============================================================== */}
            {showPracticeSection && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Interactive Acoustic & Visual Demo Cards */}
                {currentLesson.visualCards && currentLesson.visualCards.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 10 }}>
                    {currentLesson.visualCards.map((vc, i) => (
                      <button
                        key={i}
                        onClick={() => {
                          if (vc.demoAction) runDemoAction(vc.demoAction);
                          else if (vc.midi) playNoteWithVisual(vc.midi, 480);
                        }}
                        style={{
                          textAlign: 'center',
                          padding: '14px 12px',
                          borderRadius: 12,
                          border: '1px solid var(--border)',
                          background: '#fff',
                          cursor: vc.demoAction || vc.midi ? 'pointer' : 'default',
                          transition: 'all 0.14s ease',
                        }}
                      >
                        <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent)', lineHeight: 1.2 }}>{vc.big}</div>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-h)', marginTop: 6 }}>{vc.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>{vc.sub}</div>
                      </button>
                    ))}
                  </div>
                )}

                {/* Step 16 Note Durations Reference */}
                {currentLesson.kind === 'durations' && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
                    {NOTE_DURATIONS.map((item) => (
                      <div
                        key={item.name}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 10,
                          padding: '11px 12px',
                          borderRadius: 10,
                          border: '1px solid var(--border)',
                          background: 'var(--panel)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 38,
                              height: 38,
                              borderRadius: 9,
                              background: '#fff',
                              border: '1px solid var(--border)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: 24,
                              color: 'var(--accent)',
                              flexShrink: 0,
                            }}
                          >
                            {item.symbol}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--text-h)' }}>{item.name}</div>
                            <div className="mono" style={{ fontSize: 11.5, color: 'var(--accent)', fontWeight: 700 }}>{item.beats}</div>
                            <div style={{ fontSize: 11.8, color: 'var(--muted)' }}>{item.desc}</div>
                          </div>
                        </div>
                        {item.durationMs > 0 && (
                          <button className="btn btn-sm" onClick={() => playNoteWithVisual(60, item.durationMs)}>
                            <Play size={12} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Step 16 Rests (Es) Live Staff Reference */}
                {currentLesson.restsDemo && (
                  <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: '14px 16px', background: '#fff', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 750, fontSize: 14, color: 'var(--text-h)' }}>
                          🤫 Portede Es (Sus) İşaretleri — Gerçek Sessizlik Notasyonu
                        </div>
                        <div style={{ fontSize: 12.2, color: 'var(--muted)', marginTop: 2 }}>
                          {currentLesson.restsDemo.caption}
                        </div>
                      </div>
                      <button
                        className={`btn btn-sm ${isDemoPlaying ? 'btn-danger' : ''}`}
                        onClick={() => playLessonDemo(currentLesson.restsDemo!.sequence, currentLesson.restsDemo!.durations)}
                      >
                        {isDemoPlaying ? <><Square size={12} /> Durdur</> : <><Play size={13} /> Es’lerle Dinle</>}
                      </button>
                    </div>
                    <MusicStaffSVG
                      midiSequence={currentLesson.restsDemo.sequence}
                      durations={currentLesson.restsDemo.durations}
                      timeSignature={currentLesson.restsDemo.timeSignature}
                      showNoteNames={showNames}
                      onNoteClick={(midi) => playNoteWithVisual(midi)}
                      compact
                    />
                  </div>
                )}

                {/* Embedded Interactive Rhythm Tapping Trainer (Steps 3, 16, 25) */}
                {activeRhythm && (
                  <div
                    style={{
                      border: '1px solid rgba(61, 90, 254, 0.25)',
                      borderRadius: 12,
                      padding: '16px 18px',
                      background: 'linear-gradient(180deg, #f7f9ff 0%, #ffffff 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span>🥁 Ders-İçi Ritim Vurma Pratiği</span>
                          <span className="chip accent mono" style={{ fontSize: 11 }}>{activeRhythm.timeSig} · {activeRhythm.bpm} BPM</span>
                        </div>
                        <div style={{ fontSize: 12.8, color: 'var(--muted)', marginTop: 2 }}>
                          {activeRhythm.name} — Başlat’a bas, ardından <strong>Boşluk (Space)</strong>, alttaki düğme veya herhangi bir <strong>Casio SA-11 tuşu</strong> ile ritmi yakala!
                        </div>
                        {rhythmChoices.length > 1 && (
                          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 8 }}>
                            {rhythmChoices.map((rp, rpIdx) => (
                              <button
                                key={rp.timeSig}
                                className={`btn btn-sm ${rhythmPatternIdx === rpIdx ? 'btn-primary' : ''}`}
                                style={{ padding: '3px 9px', fontSize: 11.2 }}
                                onClick={() => {
                                  setRhythmActive(false);
                                  setRhythmPatternIdx(rpIdx);
                                  setRhythmLastGrade(null);
                                  setRhythmScores([]);
                                }}
                              >
                                {rp.timeSig}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                        {rhythmScores.length > 0 && (
                          <span className="chip ok mono">
                            İsabet: %{Math.round(rhythmScores.reduce((a, b) => a + b, 0) / rhythmScores.length)}
                          </span>
                        )}
                        <button
                          className={`btn btn-sm ${rhythmActive ? 'btn-danger' : 'btn-primary'}`}
                          onClick={(e) => {
                            e.currentTarget.blur();
                            if (!rhythmActive) {
                              setMetroOn(false);
                              setIsDrilling(false);
                              setRhythmLastGrade(null);
                              setRhythmScores([]);
                            }
                            setRhythmActive((v) => !v);
                          }}
                        >
                          {rhythmActive ? <><Square size={12} /> Ritmi Durdur</> : <><Play size={13} /> Ritim Pratiğini Başlat</>}
                        </button>
                        {rhythmActive && (
                          <button
                            className="btn btn-sm btn-ok"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              handleRhythmTapRef.current();
                            }}
                          >
                            Vur! (Boşluk)
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${activeRhythm.labels.length}, minmax(0, 1fr))`, gap: 8 }}>
                      {activeRhythm.labels.map((lbl, idx) => {
                        const isRestTile = lbl.toLowerCase().includes('es');
                        const allSlots = [
                          ...activeRhythm.beatOffsets.map((o) => ({ o, rest: false })),
                          ...(activeRhythm.restOffsets ?? []).map((o) => ({ o, rest: true })),
                        ].sort((a, b) => a.o - b.o);
                        const slotObj = allSlots[idx];
                        const targetHalfBeat = slotObj ? Math.round(slotObj.o * 2) : -99;
                        const isLit = rhythmActive && rhythmTickBeat === targetHalfBeat;
                        return (
                          <div
                            key={`${lbl}-${idx}`}
                            style={{
                              padding: '10px 8px',
                              borderRadius: 9,
                              textAlign: 'center',
                              fontWeight: 700,
                              fontSize: 12.5,
                              border: `1.5px solid ${isLit ? (isRestTile ? 'var(--danger)' : 'var(--accent)') : isRestTile ? 'rgba(217,119,6,0.4)' : 'var(--border)'}`,
                              background: isLit ? (isRestTile ? 'var(--danger)' : 'var(--accent)') : isRestTile ? '#fffaf2' : '#ffffff',
                              color: isLit ? '#ffffff' : isRestTile ? 'var(--warn)' : 'var(--text-h)',
                              transition: 'all 0.1s ease',
                            }}
                          >
                            {lbl}
                          </div>
                        );
                      })}
                    </div>

                    {rhythmLastGrade && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                        <span
                          className={`chip ${rhythmLastGrade.tone === 'ok' ? 'ok' : rhythmLastGrade.tone === 'danger' ? 'danger' : ''}`}
                          style={
                            rhythmLastGrade.tone === 'warn'
                              ? { background: 'rgba(217,119,6,0.14)', color: 'var(--warn)', fontWeight: 700 }
                              : { fontWeight: 700 }
                          }
                        >
                          {rhythmLastGrade.label} ({rhythmLastGrade.deltaMs >= 0 ? `+${rhythmLastGrade.deltaMs}` : rhythmLastGrade.deltaMs} ms)
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                          Hedef: ±45 ms içi "Mükemmel", ±95 ms içi "İyi".
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 42: Interactive 8-Bar Capstone Composer -> Music Maker Bridge */}
                {currentLesson.id === 'read-34-capstone-composition' && (
                  <CapstoneComposerWorkshop
                    onPlayChord={(midis) => playChordWithVisual(midis, 780)}
                    onPlaySequence={(midis) => playLessonDemo(midis, undefined, true)}
                    onSendToMusicMaker={onSendToMusicMaker}
                  />
                )}

                {/* Real Piano Grand Staff (Treble + Bass Combined) with Live Two-Hand Tracking on Steps 19, 35, 39, 42 */}
                {currentLesson.grandStaffDemo && (
                  <GrandStaffSVG
                    trebleMidis={currentLesson.grandStaffDemo.trebleMidis}
                    bassMidis={currentLesson.grandStaffDemo.bassMidis}
                    trebleFingerings={currentLesson.grandStaffDemo.trebleFingerings}
                    bassFingerings={currentLesson.grandStaffDemo.bassFingerings}
                    showFingerings={showFingerings}
                    accidentalStyle={currentLesson.accidentalStyle ?? 'sharp'}
                    keySignature={currentLesson.keySignature}
                    timeSignature={currentLesson.timeSignature}
                    caption={currentLesson.grandStaffDemo.caption}
                    activeCol={grandActive && !grandFinished ? grandColIdx : -1}
                    completedCols={grandColIdx}
                    heldMidis={grandActive ? userPlayedMidis : []}
                    onPlayColumn={(midis) => playChordWithVisual(midis, 650)}
                    headerAction={
                      <>
                        {grandColIdx > 0 && (
                          <span className={`chip ${grandFinished ? 'ok' : 'accent'} mono`} style={{ fontSize: 11 }}>
                            {grandFinished ? `✓ İki El Tamam (${grandTotalCols}/${grandTotalCols})` : `İki El: ${grandColIdx}/${grandTotalCols}`}
                          </span>
                        )}
                        <button className={`btn btn-sm ${isDemoPlaying ? 'btn-danger' : ''}`} onClick={playGrandStaffDemo}>
                          {isDemoPlaying ? <><Square size={12} /> Durdur</> : <><Play size={12} /> İki Eli Dinle</>}
                        </button>
                        <button
                          className={`btn btn-sm ${grandActive ? 'btn-danger' : 'btn-primary'}`}
                          onClick={() => {
                            stopLessonDemo();
                            if (!grandActive) {
                              setIsDrilling(false);
                              setRhythmActive(false);
                              if (grandFinished) setGrandColIdx(0);
                              setGrandJustMatched(false);
                              if (onEnsureKeyboardVisible) onEnsureKeyboardVisible();
                            }
                            setGrandActive((v) => !v);
                          }}
                        >
                          <Sparkles size={12} />
                          {grandActive
                            ? 'İki El Pratiğini Durdur'
                            : grandFinished
                            ? 'İki El Tekrarla'
                            : 'İki El Canlı Pratik'}
                        </button>
                      </>
                    }
                  />
                )}

                {/* STEPS 1–16 & 19–42: Interactive Practice */}
                {isStepDrillKind && (
                  <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px', background: '#fff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 15.5, color: 'var(--text-h)', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span>
                            {isChordPractice
                              ? '🎹 Canlı Akor (Polifonik) Uygulaması'
                              : currentLesson.kind === 'basics'
                              ? '🎹 Klavye Uygulaması'
                              : '🎼 Porte Üzerinde Canlı Uygulama'}
                          </span>
                          {currentLesson.clef === 'bass' && (
                            <span className="chip accent" style={{ fontSize: 11.5 }}>
                              𝄢 Fa (Bas) Anahtarı
                            </span>
                          )}
                          {isChordPractice && (
                            <span className="chip ok" style={{ fontSize: 11.5 }}>
                              Polifonik Algılama Aktif
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 13.5, color: 'var(--muted)', marginTop: 2 }}>
                          {currentLesson.id === 'read-12-minor-scales'
                            ? STEP20_MINOR_VARIANTS[minorVariant].subtitle
                            : currentLesson.drillTitle}
                        </div>
                        {/* Step 20: Interactive 3-Variant Minor Switcher */}
                        {currentLesson.id === 'read-12-minor-scales' && (
                          <div className="segmented-control" style={{ marginTop: 8 }}>
                            {(['natural', 'harmonic', 'melodic'] as const).map((mv) => (
                              <button
                                key={mv}
                                className={`seg-btn ${minorVariant === mv ? 'active' : ''}`}
                                onClick={() => {
                                  stopLessonDemo();
                                  setMinorVariant(mv);
                                  onUpdateStepProgress(currentLesson.id, 0);
                                }}
                              >
                                {STEP20_MINOR_VARIANTS[mv].label}
                              </button>
                            ))}
                          </div>
                        )}
                        {/* Multi-Key Transposition Switcher on Steps 12, 21, 23, 27 */}
                        {isTransposable && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                            <span style={{ fontSize: 11.8, fontWeight: 700, color: 'var(--muted)' }}>Ton (Transpozisyon):</span>
                            <div className="segmented-control">
                              {TRANSPOSE_OPTIONS.map((opt) => (
                                <button
                                  key={opt.id}
                                  className={`seg-btn ${transposeKey === opt.id ? 'active' : ''}`}
                                  onClick={() => {
                                    stopLessonDemo();
                                    setTransposeKey(opt.id);
                                    setChordStepIdx(0);
                                    setChordJustMatched(false);
                                    onUpdateStepProgress(currentLesson.id, 0);
                                  }}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                        {hasChordDrills && (
                          <div className="segmented-control">
                            <button
                              className={`seg-btn ${practiceStyle === 'chord' ? 'active' : ''}`}
                              onClick={() => {
                                stopLessonDemo();
                                setPracticeStyle('chord');
                                setChordStepIdx(0);
                                setChordJustMatched(false);
                              }}
                            >
                              Akor (Aynı Anda Bas)
                            </button>
                            <button
                              className={`seg-btn ${practiceStyle === 'arpeggio' ? 'active' : ''}`}
                              onClick={() => {
                                stopLessonDemo();
                                setPracticeStyle('arpeggio');
                              }}
                            >
                              Arpej (Tek Tek)
                            </button>
                          </div>
                        )}
                        {currentLesson.kind !== 'basics' && !isChordPractice && (
                          <>
                            <button className="btn btn-sm" onClick={() => setShowNames((v) => !v)}>
                              {showNames ? <Eye size={13} /> : <EyeOff size={13} />}
                              {showNames ? 'Adlar Açık' : 'Adlar Gizli'}
                            </button>
                            {activeDrillFingerings && activeDrillFingerings.length > 0 && (
                              <button className="btn btn-sm" onClick={() => setShowFingerings((v) => !v)}>
                                {showFingerings ? 'Parmak No Açık' : 'Parmak No Gizli'}
                              </button>
                            )}
                          </>
                        )}
                        {isStepDrillKind && !isChordPractice && (currentLesson.stepNo === 35 || currentLesson.stepNo === 36) && (
                          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }} title="Etüt hızını seçip metronomu otomatik başlat">
                            {[60, 80, 100].map((bpm) => (
                              <button
                                key={bpm}
                                className={`btn btn-sm ${metroOn && metroBpm === bpm ? 'btn-primary' : ''}`}
                                style={{ padding: '4px 8px', fontSize: 11.2 }}
                                onClick={() => {
                                  setMetroBpm(bpm);
                                  setMetroOn(true);
                                }}
                              >
                                {bpm} BPM
                              </button>
                            ))}
                          </div>
                        )}
                        <button
                          className={`btn btn-sm ${show3DHint ? 'btn-ok' : ''}`}
                          onClick={() => {
                            const next = !show3DHint;
                            setShow3DHint(next);
                            if (next && onEnsureKeyboardVisible) onEnsureKeyboardVisible();
                          }}
                        >
                          {show3DHint ? <Eye size={13} /> : <EyeOff size={13} />}
                          {show3DHint ? '3D İpucu Açık' : '3D İpucu Kapalı'}
                        </button>
                        {isChordPractice ? (
                          <button
                            className="btn btn-sm"
                            onClick={() => {
                              const target = activeChordItem ?? chordDrills[0];
                              if (target) playChordWithVisual(target.midis, 820);
                            }}
                          >
                            <Volume2 size={13} /> Akoru Dinle
                          </button>
                        ) : (
                          <button
                            className={`btn btn-sm ${isDemoPlaying ? 'btn-danger' : ''}`}
                            onClick={() => playLessonDemo(activeDrillMidis, currentLesson.durations)}
                          >
                            {isDemoPlaying ? <><Square size={12} /> Dinlemeyi Durdur</> : <><Play size={13} /> Önce Dinle</>}
                          </button>
                        )}
                        <button
                          className={`btn btn-sm ${isDrilling ? 'btn-danger' : 'btn-primary'}`}
                          onClick={() => {
                            stopLessonDemo();
                            if (!isDrilling) {
                              setRhythmActive(false);
                              setGrandActive(false);
                              if (onEnsureKeyboardVisible) onEnsureKeyboardVisible();
                            }
                            if (isChordPractice) {
                              if (chordFinished) setChordStepIdx(0);
                              setChordJustMatched(false);
                            } else if (drillFinished) {
                              onUpdateStepProgress(currentLesson.id, 0);
                            }
                            setIsDrilling((v) => !v);
                          }}
                        >
                          <Sparkles size={13} />
                          {isDrilling
                            ? 'Durdur'
                            : isChordPractice
                            ? chordStepIdx > 0 && !chordFinished
                              ? `Devam Et (${chordStepIdx}/${chordDrills.length})`
                              : 'Akorları Uygula'
                            : drillStep > 0 && !drillFinished
                            ? `Devam Et (${drillStep}/${activeDrillMidis.length})`
                            : 'Klavyede Uygula'}
                        </button>
                      </div>
                    </div>

                    {isChordPractice ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ fontSize: 12.8, color: 'var(--muted)', background: 'var(--panel)', padding: '9px 12px', borderRadius: 8, border: '1px solid var(--border)' }}>
                          💡 3D klavyede <strong>mavi yanan tüm tuşlara aynı anda</strong> basın (Casio SA-11 Line-In ile 3–4 ses aynı anda algılanır; PC klavyesinde de yanındaki harflere birlikte basabilirsiniz). Herhangi bir akor kartına tıklayıp sesini dinleyebilirsiniz.
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 10 }}>
                          {chordDrills.map((ch, idx) => {
                            const isDone = idx < chordStepIdx;
                            const isCurrent = idx === chordStepIdx;
                            const isMatchedNow = isCurrent && chordJustMatched;
                            return (
                              <div
                                key={`${ch.symbol}-${idx}`}
                                onClick={() => playChordWithVisual(ch.midis, 820)}
                                style={{
                                  padding: '14px 14px',
                                  borderRadius: 11,
                                  cursor: 'pointer',
                                  border: `2px solid ${
                                    isDone || isMatchedNow
                                      ? 'var(--ok)'
                                      : isCurrent && isDrilling
                                      ? 'var(--accent)'
                                      : 'var(--border)'
                                  }`,
                                  background:
                                    isDone || isMatchedNow
                                      ? 'var(--ok-soft)'
                                      : isCurrent && isDrilling
                                      ? 'var(--accent-soft)'
                                      : 'var(--panel)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: 8,
                                  transition: 'all 0.14s ease',
                                }}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                                  <span style={{ fontSize: 19, fontWeight: 800, color: isDone || isMatchedNow ? 'var(--ok)' : isCurrent ? 'var(--accent)' : 'var(--text-h)' }}>
                                    {ch.symbol}
                                  </span>
                                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                                    {isDone || isMatchedNow ? '✓ Tamam' : isCurrent && isDrilling ? 'Şimdi Bas!' : `#${idx + 1}`}
                                  </span>
                                </div>
                                <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-h)' }}>{ch.name}</div>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                                  {ch.midis.map((m) => {
                                    const lbl = formatStaffNoteLabel(m, ch.accidentalStyle ?? activeAccidentalStyle);
                                    const heldNow = isCurrent && userPlayedMidis.includes(m);
                                    return (
                                      <span
                                        key={m}
                                        className="mono"
                                        style={{
                                          fontSize: 11.5,
                                          fontWeight: 700,
                                          padding: '3px 7px',
                                          borderRadius: 6,
                                          border: `1px solid ${heldNow || isDone ? 'var(--ok)' : 'var(--border)'}`,
                                          background: heldNow || isDone ? 'var(--ok)' : '#ffffff',
                                          color: heldNow || isDone ? '#ffffff' : 'var(--text-h)',
                                        }}
                                      >
                                        {lbl.solfege} ({lbl.note})
                                      </span>
                                    );
                                  })}
                                </div>
                                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{ch.hint}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : currentLesson.kind === 'basics' ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                        {currentLesson.midis.map((midi, idx) => {
                          const k = SA11_KEYS.find((x) => x.midi === midi);
                          const isDone = idx < drillStep;
                          const isCurrent = isDrilling && idx === drillStep;
                          return (
                            <div
                              key={`${midi}-${idx}`}
                              onClick={() => playNoteWithVisual(midi)}
                              style={{
                                minWidth: 84,
                                padding: '12px 14px',
                                borderRadius: 10,
                                textAlign: 'center',
                                cursor: 'pointer',
                                border: `2px solid ${isDone ? 'var(--ok)' : isCurrent ? 'var(--accent)' : 'var(--border)'}`,
                                background: isDone ? 'var(--ok-soft)' : isCurrent ? 'var(--accent-soft)' : 'var(--panel)',
                              }}
                            >
                              <div style={{ fontWeight: 800, fontSize: 17, color: isCurrent ? 'var(--accent)' : isDone ? 'var(--ok)' : 'var(--text-h)' }}>
                                {k?.solfege.replace(/\d/, '')}
                              </div>
                              <div className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>{k?.note}</div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <MusicStaffSVG
                        midiSequence={activeDrillMidis}
                        clef={currentLesson.clef ?? 'treble'}
                        accidentalStyle={activeAccidentalStyle}
                        noteSpellings={!isTransposable ? currentLesson.noteSpellings : undefined}
                        keySignature={activeKeySignature}
                        timeSignature={currentLesson.timeSignature}
                        durations={currentLesson.durations}
                        fingerings={activeDrillFingerings}
                        showFingerings={showFingerings}
                        currentIndex={isDrilling && !drillFinished ? drillStep : -1}
                        completedCount={drillStep}
                        livePlayedMidi={userPlayedMidis[0] ?? null}
                        showNoteNames={showNames}
                        onNoteClick={(midi) => playNoteWithVisual(midi)}
                      />
                    )}

                    {(isChordPractice ? chordFinished : drillFinished) && (
                      <div
                        style={{
                          marginTop: 14,
                          padding: '12px 16px',
                          borderRadius: 10,
                          background: 'var(--ok-soft)',
                          color: 'var(--ok)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: 10,
                          fontWeight: 700,
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <CheckCircle2 size={18} /> Tebrikler! Adım {currentLesson.stepNo} başarıyla tamamlandı.
                        </span>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="btn btn-sm"
                            onClick={() => {
                              if (isChordPractice) {
                                setChordStepIdx(0);
                                setChordJustMatched(false);
                              } else {
                                onUpdateStepProgress(currentLesson.id, 0);
                              }
                              setIsDrilling(true);
                            }}
                          >
                            <RotateCcw size={12} /> Tekrar Et
                          </button>
                          {nextLesson && (
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => selectLesson(nextLesson.id)}
                            >
                              Sonraki Adım: {nextLesson.stepNo}. Adım →
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* STEP 17: 4-Note Measure Sight-Reading */}
                {currentLesson.kind === 'measure' && (
                  <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px', background: '#fff' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <select
                          className="select"
                          style={{ width: 265 }}
                          value={measureLevel}
                          onChange={(e) => {
                            clearMeasureAndQuizTimers();
                            const lv = e.target.value as QuizLevel;
                            setMeasureLevel(lv);
                            setMeasureNotes(generateMeasure(QUIZ_POOLS[lv].midis));
                            setMeasureIdx(0);
                          }}
                        >
                          {(Object.keys(QUIZ_POOLS) as QuizLevel[]).map((k) => (
                            <option key={k} value={k}>{QUIZ_POOLS[k].label}</option>
                          ))}
                        </select>
                        <button
                          className={`btn btn-sm ${measureActive ? 'btn-danger' : 'btn-primary'}`}
                          onClick={() => {
                            clearMeasureAndQuizTimers();
                            if (!measureActive && onEnsureKeyboardVisible) onEnsureKeyboardVisible();
                            setMeasureActive((v) => !v);
                          }}
                        >
                          <Sparkles size={13} /> {measureActive ? 'Durdur' : 'Ölçü Deşifresini Başlat'}
                        </button>
                        <button className="btn btn-sm" onClick={() => setShowNames((v) => !v)}>
                          {showNames ? <Eye size={13} /> : <EyeOff size={13} />}
                          {showNames ? 'Adlar Açık' : 'Adlar Gizli'}
                        </button>
                        {examMode === 'interval' && (
                          <div className="segmented-control">
                            <button
                              className={`seg-btn ${!intervalDescending ? 'active' : ''}`}
                              onClick={() => {
                                setIntervalDescending(false);
                                if (quizActive) playIntervalQuestionAudio(intervalQuestion, false);
                              }}
                            >
                              ↗ Çıkıcı
                            </button>
                            <button
                              className={`seg-btn ${intervalDescending ? 'active' : ''}`}
                              onClick={() => {
                                setIntervalDescending(true);
                                if (quizActive) playIntervalQuestionAudio(intervalQuestion, true);
                              }}
                            >
                              ↘ İnici
                            </button>
                          </div>
                        )}

                        <button
                          className="btn btn-sm"
                          onClick={() => {
                            clearMeasureAndQuizTimers();
                            setMeasureNotes(generateMeasure(QUIZ_POOLS[measureLevel].midis));
                            setMeasureIdx(0);
                          }}
                        >
                          <RefreshCw size={13} /> Yeni Ölçü
                        </button>
                        <button
                          className={`btn btn-sm ${isDemoPlaying ? 'btn-danger' : ''}`}
                          onClick={() => playLessonDemo(measureNotes)}
                        >
                          {isDemoPlaying ? <><Square size={12} /> Durdur</> : <><Play size={13} /> Dinle</>}
                        </button>
                      </div>
                      <span className="chip ok mono">Tamamlanan Ölçü: {measuresDone}</span>
                    </div>

                    <MusicStaffSVG
                      midiSequence={measureNotes}
                      clef={QUIZ_POOLS[measureLevel].clef ?? 'treble'}
                      accidentalStyle={QUIZ_POOLS[measureLevel].accidentalStyle}
                      keySignature={QUIZ_POOLS[measureLevel].keySignature}
                      currentIndex={measureActive ? measureIdx : -1}
                      completedCount={measureIdx}
                      livePlayedMidi={userPlayedMidis[0] ?? null}
                      showNoteNames={showNames}
                      onNoteClick={(m) => playNoteWithVisual(m)}
                    />
                  </div>
                )}

                {/* STEP 18: Sight-Reading Exam + Note / Interval / Chord Ear Training */}
                {currentLesson.kind === 'quiz' && (
                  <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px', background: '#fff' }}>
                    <div style={{ display: 'flex', gap: 7, marginBottom: 12, flexWrap: 'wrap' }}>
                      <button
                        className={`btn btn-sm ${examMode === 'sight' ? 'btn-primary' : ''}`}
                        onClick={() => {
                          clearMeasureAndQuizTimers();
                          setExamMode('sight');
                          setEarPickedId(null);
                          setQuizFeedback('idle');
                        }}
                      >
                        <Eye size={13} /> Gözle Deşifre
                      </button>
                      <button
                        className={`btn btn-sm ${examMode === 'ear' ? 'btn-primary' : ''}`}
                        onClick={() => {
                          clearMeasureAndQuizTimers();
                          setExamMode('ear');
                          setEarPickedId(null);
                          setQuizFeedback('idle');
                        }}
                      >
                        <Ear size={13} /> Tek Nota Kulak
                      </button>
                      <button
                        className={`btn btn-sm ${examMode === 'interval' ? 'btn-primary' : ''}`}
                        onClick={() => {
                          clearMeasureAndQuizTimers();
                          setExamMode('interval');
                          setEarPickedId(null);
                          setQuizFeedback('idle');
                          const q = nextIntervalQuestion();
                          setIntervalQuestion(q);
                          if (quizActive) playIntervalQuestionAudio(q);
                        }}
                      >
                        <Ear size={13} /> Aralık Kulak (m2–P8)
                      </button>
                      <button
                        className={`btn btn-sm ${examMode === 'chord' ? 'btn-primary' : ''}`}
                        onClick={() => {
                          clearMeasureAndQuizTimers();
                          setExamMode('chord');
                          setEarPickedId(null);
                          setQuizFeedback('idle');
                          const q = nextChordQuestion();
                          setChordQuestion(q);
                          if (quizActive) playChordQuestionAudio(q);
                        }}
                      >
                        <Ear size={13} /> Akor Rengi (Maj/Min/7’li)
                      </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        {(examMode === 'sight' || examMode === 'ear') && (
                          <select
                            className="select"
                            style={{ width: 265 }}
                            value={level}
                            onChange={(e) => {
                              clearMeasureAndQuizTimers();
                              const nextLv = e.target.value as QuizLevel;
                              setLevel(nextLv);
                              setQuizTargetMidi(pickNextRandom(QUIZ_POOLS[nextLv].midis, null));
                              setQuizFeedback('idle');
                            }}
                          >
                            {(Object.keys(QUIZ_POOLS) as QuizLevel[]).map((k) => (
                              <option key={k} value={k}>{QUIZ_POOLS[k].label}</option>
                            ))}
                          </select>
                        )}

                        <button
                          className={`btn btn-sm ${quizActive ? 'btn-danger' : 'btn-primary'}`}
                          onClick={() => {
                            clearMeasureAndQuizTimers();
                            if (!quizActive) {
                              if ((examMode === 'sight' || examMode === 'ear' || examMode === 'chord') && onEnsureKeyboardVisible) {
                                onEnsureKeyboardVisible();
                              }
                              setEarPickedId(null);
                              setQuizFeedback('idle');
                              if (examMode === 'interval') {
                                const q = nextIntervalQuestion();
                                setIntervalQuestion(q);
                                playIntervalQuestionAudio(q);
                              } else if (examMode === 'chord') {
                                const q = nextChordQuestion();
                                setChordQuestion(q);
                                playChordQuestionAudio(q);
                              } else {
                                const nextM = pickNextRandom(QUIZ_POOLS[level].midis, null);
                                setQuizTargetMidi(nextM);
                              }
                            }
                            setQuizActive(!quizActive);
                          }}
                        >
                          {quizActive ? 'Sınavı Durdur' : 'Sınavı Başlat'}
                        </button>

                        {examMode === 'sight' && (
                          <button
                            className={`btn btn-sm ${show3DHint ? 'btn-ok' : ''}`}
                            onClick={() => setShow3DHint((h) => !h)}
                          >
                            {show3DHint ? <Eye size={13} /> : <EyeOff size={13} />}
                            {show3DHint ? 'İpucu Açık' : 'İpucu Kapalı'}
                          </button>
                        )}

                        {examMode === 'interval' && (
                          <div className="segmented-control">
                            <button
                              className={`seg-btn ${!intervalDescending ? 'active' : ''}`}
                              onClick={() => {
                                setIntervalDescending(false);
                                if (quizActive) playIntervalQuestionAudio(intervalQuestion, false);
                              }}
                            >
                              ↗ Çıkıcı
                            </button>
                            <button
                              className={`seg-btn ${intervalDescending ? 'active' : ''}`}
                              onClick={() => {
                                setIntervalDescending(true);
                                if (quizActive) playIntervalQuestionAudio(intervalQuestion, true);
                              }}
                            >
                              ↘ İnici
                            </button>
                          </div>
                        )}

                        <button
                          className="btn btn-sm"
                          onClick={() => {
                            clearMeasureAndQuizTimers();
                            setEarPickedId(null);
                            setQuizFeedback('idle');
                            if (examMode === 'interval') {
                              const q = nextIntervalQuestion(intervalQuestion.item.id);
                              setIntervalQuestion(q);
                              playIntervalQuestionAudio(q);
                            } else if (examMode === 'chord') {
                              const q = nextChordQuestion(chordQuestion.item.id);
                              setChordQuestion(q);
                              playChordQuestionAudio(q);
                            } else {
                              const nextM = pickNextRandom(QUIZ_POOLS[level].midis, quizTargetMidi);
                              setQuizTargetMidi(nextM);
                              if (!quizActive && examMode === 'ear') audioEngine.playShortNote(nextM, selectedTone, 550);
                            }
                          }}
                        >
                          <RefreshCw size={13} /> Yeni Soru
                        </button>

                        <button
                          className="btn btn-sm btn-ok"
                          onClick={() => {
                            if (examMode === 'interval') playIntervalQuestionAudio(intervalQuestion);
                            else if (examMode === 'chord') playChordQuestionAudio(chordQuestion);
                            else audioEngine.playShortNote(quizTargetMidi, selectedTone, 550);
                          }}
                        >
                          <Volume2 size={13} /> Sesi Tekrar Çal
                        </button>
                      </div>

                      <div style={{ display: 'flex', gap: 6 }}>
                        <span className="chip ok mono"><Flame size={13} /> Seri: {streak} (Rekor: {bestStreak})</span>
                        <span className="chip mono">Doğruluk: %{accuracy}</span>
                      </div>
                    </div>

                    {examMode === 'interval' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ fontSize: 13, color: 'var(--muted)', background: 'var(--side)', padding: '10px 12px', borderRadius: 9, border: '1px solid var(--border)' }}>
                          {quizActive ? (
                            <>
                              🎧 İki nota art arda çalınır — aradaki aralığı kulaktan seç! (Referans kök:{' '}
                              <strong>{SA11_KEYS.find((k) => k.midi === intervalQuestion.root)?.solfege}</strong>)
                            </>
                          ) : (
                            <>🎧 Aralık Kulak sınavını başlatmak için yukarıdaki <strong>Sınavı Başlat</strong> düğmesine tıklayın.</>
                          )}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 8 }}>
                          {EAR_INTERVALS.map((iv) => {
                            const isCorrectAns = quizFeedback === 'ok' && iv.id === intervalQuestion.item.id;
                            const isWrongPick = quizFeedback === 'wrong' && earPickedId === iv.id;
                            return (
                              <button
                                key={iv.id}
                                disabled={!quizActive}
                                onClick={() => submitEarChoice(iv.id)}
                                style={{
                                  textAlign: 'left',
                                  padding: '10px 12px',
                                  borderRadius: 9,
                                  cursor: quizActive ? 'pointer' : 'not-allowed',
                                  opacity: quizActive ? 1 : 0.6,
                                  border: `1.5px solid ${isCorrectAns ? 'var(--ok)' : isWrongPick ? 'var(--danger)' : 'var(--border)'}`,
                                  background: isCorrectAns ? 'var(--ok-soft)' : isWrongPick ? 'var(--danger-soft)' : '#fff',
                                  color: 'var(--text-h)',
                                }}
                              >
                                <div style={{ fontWeight: 800, fontSize: 13.2 }}>{iv.label}</div>
                                <div style={{ fontSize: 11.4, color: 'var(--muted)', marginTop: 2 }}>{iv.hint}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : examMode === 'chord' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        <div style={{ fontSize: 13, color: 'var(--muted)', background: 'var(--side)', padding: '10px 12px', borderRadius: 9, border: '1px solid var(--border)' }}>
                          {quizActive ? (
                            <>
                              🎹 Çalınan akorun rengini kulaktan seç veya Casio SA-11’de aynı akoru basarak yanıtla! (Kök:{' '}
                              <strong>{SA11_KEYS.find((k) => k.midi === chordQuestion.root)?.solfege}</strong>)
                            </>
                          ) : (
                            <>🎹 Akor Rengi sınavını başlatmak için yukarıdaki <strong>Sınavı Başlat</strong> düğmesine tıklayın.</>
                          )}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 8 }}>
                          {EAR_CHORDS.map((ch) => {
                            const isCorrectAns = quizFeedback === 'ok' && ch.id === chordQuestion.item.id;
                            const isWrongPick = quizFeedback === 'wrong' && earPickedId === ch.id;
                            return (
                              <button
                                key={ch.id}
                                disabled={!quizActive}
                                onClick={() => submitEarChoice(ch.id)}
                                style={{
                                  textAlign: 'left',
                                  padding: '10px 12px',
                                  borderRadius: 9,
                                  cursor: quizActive ? 'pointer' : 'not-allowed',
                                  opacity: quizActive ? 1 : 0.6,
                                  border: `1.5px solid ${isCorrectAns ? 'var(--ok)' : isWrongPick ? 'var(--danger)' : 'var(--border)'}`,
                                  background: isCorrectAns ? 'var(--ok-soft)' : isWrongPick ? 'var(--danger-soft)' : '#fff',
                                  color: 'var(--text-h)',
                                }}
                              >
                                <div style={{ fontWeight: 800, fontSize: 13.2 }}>{ch.label}</div>
                                <div style={{ fontSize: 11.4, color: 'var(--muted)', marginTop: 2 }}>{ch.hint}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : examMode === 'ear' && quizFeedback !== 'ok' ? (
                      <div
                        style={{
                          height: 154,
                          borderRadius: 10,
                          border: '1px dashed var(--border-strong)',
                          background: 'var(--side)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 8,
                          color: 'var(--text)',
                        }}
                      >
                        <Ear size={30} color="var(--accent)" />
                        <div style={{ fontWeight: 700, fontSize: 15 }}>Kulak Eğitimi Aktif — Sesi Dinleyin ve Doğru Tuşa Basın</div>
                        <div style={{ fontSize: 12.8, color: 'var(--muted)' }}>
                          Doğru tuşu bulduğunuzda nota portede açılacaktır.
                        </div>
                      </div>
                    ) : (
                      <MusicStaffSVG
                        midiSequence={[quizTargetMidi]}
                        clef={QUIZ_POOLS[level].clef ?? 'treble'}
                        accidentalStyle={QUIZ_POOLS[level].accidentalStyle}
                        keySignature={QUIZ_POOLS[level].keySignature}
                        currentIndex={0}
                        completedCount={quizFeedback === 'ok' ? 1 : 0}
                        livePlayedMidi={userPlayedMidis[0] ?? null}
                        showNoteNames={show3DHint || quizFeedback === 'ok'}
                        onNoteClick={(m) => playNoteWithVisual(m)}
                      />
                    )}

                    <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                      <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                        {examMode === 'interval'
                          ? '12 tam kromatik aralık: m2, M2, m3, M3, P4, Triton, P5, m6, M6, m7, M7 ve Oktav (P8)'
                          : examMode === 'chord'
                          ? '10 akor rengi: Maj, Min, dim, aug, sus4, Maj7, Dom7, m7, m7♭5 (Ø7) ve Tam Eksik (°7)'
                          : QUIZ_POOLS[level].desc}
                      </span>
                      {quizFeedback === 'ok' && (
                        <span className="chip ok" style={{ fontWeight: 700 }}>
                          <CheckCircle2 size={14} />{' '}
                          {examMode === 'interval'
                            ? `Doğru! ${intervalQuestion.item.label}`
                            : examMode === 'chord'
                            ? `Doğru! ${chordQuestion.item.label}`
                            : `Doğru! ${quizTargetKey?.note} (${quizTargetKey?.solfege})`}
                        </span>
                      )}
                      {quizFeedback === 'wrong' && (
                        <span className="chip danger" style={{ fontWeight: 700 }}>
                          Yanlış cevap — sesi tekrar dinleyip deneyin {examMode === 'sight' && show3DHint && quizTargetKey ? `(Hedef: ${quizTargetKey.solfege})` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* =============================================================== */}
            {/* SECTION 3: INTERACTIVE 2-QUESTION MINI CONCEPT CHECK            */}
            {/* =============================================================== */}
            {showCheckSection && beginnerGuide && beginnerGuide.conceptCheck.length > 0 && (
              <div style={{ border: '1px solid var(--border)', borderRadius: 12, padding: '18px 20px', background: 'var(--panel)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 15.2, color: 'var(--text-h)', marginBottom: 14 }}>
                  <HelpCircle size={17} color="var(--accent)" /> Mini Kavram Kontrolü (Anladığını Anında Doğrula)
                </div>

                <div className="grid-2" style={{ gap: 14 }}>
                  {beginnerGuide.conceptCheck.map((item, qIdx) => {
                    const ansKey = `${currentLesson.id}-q${qIdx}`;
                    const picked = conceptAnswers[ansKey];
                    const isAnswered = picked !== undefined;
                    const isRight = picked === item.correctIdx;

                    return (
                      <div
                        key={ansKey}
                        style={{
                          background: '#ffffff',
                          borderRadius: 10,
                          padding: '14px 16px',
                          border: '1px solid var(--border)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10,
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-h)', lineHeight: 1.5 }}>
                          {qIdx + 1}. {item.q}
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {item.options.map((opt, oIdx) => {
                            const selected = picked === oIdx;
                            const showOk = isAnswered && oIdx === item.correctIdx;
                            const showWrong = isAnswered && selected && !isRight;
                            return (
                              <button
                                key={oIdx}
                                onClick={() => {
                                  const nextAnswers = { ...conceptAnswers, [ansKey]: oIdx };
                                  setConceptAnswers(nextAnswers);
                                  if (oIdx !== item.correctIdx) {
                                    setWeakLessons((prev) =>
                                      prev.includes(currentLesson.id) ? prev : [...prev, currentLesson.id]
                                    );
                                  } else {
                                    const allRight = beginnerGuide.conceptCheck.every(
                                      (q, idx) => nextAnswers[`${currentLesson.id}-q${idx}`] === q.correctIdx
                                    );
                                    if (allRight) {
                                      setWeakLessons((prev) => prev.filter((id) => id !== currentLesson.id));
                                    }
                                  }
                                }}
                                style={{
                                  textAlign: 'left',
                                  padding: '9px 12px',
                                  borderRadius: 8,
                                  fontSize: 13.5,
                                  cursor: 'pointer',
                                  fontWeight: selected || showOk ? 700 : 500,
                                  border: `1.5px solid ${
                                    showOk
                                      ? 'var(--ok)'
                                      : showWrong
                                      ? 'var(--danger)'
                                      : selected
                                      ? 'var(--accent)'
                                      : 'var(--border)'
                                  }`,
                                  background: showOk
                                    ? 'var(--ok-soft)'
                                    : showWrong
                                    ? 'var(--danger-soft)'
                                    : '#fff',
                                  color: 'var(--text-h)',
                                }}
                              >
                                {String.fromCharCode(65 + oIdx)}) {opt}
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <div
                            style={{
                              fontSize: 13,
                              lineHeight: 1.55,
                              padding: '9px 11px',
                              borderRadius: 8,
                              background: isRight ? 'var(--ok-soft)' : 'var(--danger-soft)',
                              color: isRight ? 'var(--ok)' : 'var(--danger)',
                            }}
                          >
                            <strong>{isRight ? '✓ Doğru!' : '✗ Tekrar İncele:'}</strong> {item.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
