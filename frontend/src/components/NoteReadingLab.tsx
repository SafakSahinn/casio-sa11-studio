// Sıfırdan Akademik Müzik & Nota Okuma Akademisi
// Geniş Ekranlı Çalışma Arayüzü + Sıfırdan Başlayanlar İçin Adım Adım Rehber + Mini Kavram Testi + Hızlı Uygulama İçi PDF Okuyucu

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  GraduationCap,
  ListChecks,
  Maximize2,
  Minimize2,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import {
  ACADEMIC_BOOKS,
  ACADEMIC_CURRICULUM,
  AcademicBook,
  resolveBookUrl,
  VisualDemoCard,
} from '../data/academicCurriculum';
import { BEGINNER_STUDY_GUIDES } from '../data/beginnerStudyGuides';
import { audioEngine } from '../audio/audioEngine';
import { AccidentalStyle, KeySignatureId, MusicStaffSVG, formatStaffNoteLabel } from './MusicStaffSVG';
import { IncomingCapstoneComposition } from './MusicMakerPanel';
import { CapstoneComposerWorkshop, TheoryFlashcardsModal } from './CapstoneAndTools';
import {
  CONCEPT_ANSWERS_STORAGE_KEY,
  DictationLevel,
  EAR_CHORD_TIERS,
  EAR_CHORDS,
  EAR_INTERVAL_TIERS,
  EAR_INTERVALS,
  EarChordTier,
  EarIntervalTier,
  EXAM_MODES_DONE_STORAGE_KEY,
  extractStartPage,
  FAST_PDF_MAX_PAGES,
  formatEarDirectionHint,
  formatWrongKeyHint,
  generateMeasure,
  generateMelodicDictation,
  GRAND_COMPLETED_STORAGE_KEY,
  LAST_LESSON_STORAGE_KEY,
  LESSON_RECOMMENDED_SONGS,
  loadConceptAnswers,
  loadLastLessonId,
  loadWeakLessons,
  pickNextRandom,
  playMetronomeClick,
  QUIZ_POOLS,
  QuizLevel,
  STEP20_MINOR_VARIANTS,
  StudySubTab,
  TRANSPOSABLE_LESSON_IDS,
  TRANSPOSE_OPTIONS,
  transposeChordDisplay,
  WEAK_LESSONS_STORAGE_KEY,
} from './note-reading/noteReadingConfig';
import { ConceptCheckSection } from './note-reading/ConceptCheckSection';
import { AcademicLibraryView } from './note-reading/AcademicLibraryView';
import { RoadmapDrawer, RoadmapFilter } from './note-reading/RoadmapDrawer';
import { LessonTheorySection } from './note-reading/LessonTheorySection';
import { RhythmTappingSection } from './note-reading/RhythmTappingSection';
import { LessonDemosSection } from './note-reading/LessonDemosSection';
import { ExamAndEarLabSection } from './note-reading/ExamAndEarLabSection';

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
  onStartFirstSong?: () => void;
  onOpenSong?: (songId: string) => void;
}

export const NoteReadingLab: React.FC<NoteReadingLabProps> = React.memo(
  ({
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
    onStartFirstSong,
    onOpenSong,
  }) => {
    const [viewMode, setViewMode] = useState<'course' | 'library'>('course');
    const [showRoadmap, setShowRoadmap] = useState<boolean>(false);
    const [showFlashcards, setShowFlashcards] = useState<boolean>(false);
    const [studyTab, setStudyTab] = useState<StudySubTab>('theory');
    const [selectedStepId, setSelectedStepId] = useState<string>(() =>
      loadLastLessonId(
        ACADEMIC_CURRICULUM.map((s) => s.id),
        ACADEMIC_CURRICULUM[0].id
      )
    );
    const [showNames, setShowNames] = useState<boolean>(true);
    const [showFingerings, setShowFingerings] = useState<boolean>(true);
    const [show3DHint, setShow3DHint] = useState<boolean>(true);
    const [minorVariant, setMinorVariant] = useState<'natural' | 'harmonic' | 'melodic'>('natural');
    const [transposeKey, setTransposeKey] = useState<KeySignatureId>('C');
    const [rhythmPatternIdx, setRhythmPatternIdx] = useState<number>(0);
    const [intervalDescending, setIntervalDescending] = useState<boolean>(false);
    const [isDrilling, setIsDrilling] = useState<boolean>(false);
    const [wrongKeyHint, setWrongKeyHint] = useState<string | null>(null);
    const [earDirHint, setEarDirHint] = useState<string | null>(null);
    const wrongHintTimerRef = useRef<number | null>(null);

    useEffect(() => {
      setWrongKeyHint(null);
      setEarDirHint(null);
      setShowDetailedReading(false);
      try {
        localStorage.setItem(LAST_LESSON_STORAGE_KEY, selectedStepId);
      } catch {
        // ignore storage errors
      }
      return () => {
        if (wrongHintTimerRef.current !== null) {
          window.clearTimeout(wrongHintTimerRef.current);
          wrongHintTimerRef.current = null;
        }
      };
    }, [selectedStepId]);
    const [practiceStyle, setPracticeStyle] = useState<'arpeggio' | 'chord'>('chord');
    const [chordStepIdx, setChordStepIdx] = useState<number>(0);
    const [chordJustMatched, setChordJustMatched] = useState<boolean>(false);
    // Live Two-Hand Grand Staff Practice (Steps 19, 22, 23, 37, 41, 44)
    const [grandActive, setGrandActive] = useState<boolean>(false);
    const [grandColIdx, setGrandColIdx] = useState<number>(0);
    const [grandJustMatched, setGrandJustMatched] = useState<boolean>(false);
    const [grandCompletedIds, setGrandCompletedIds] = useState<string[]>(() => {
      try {
        const raw = localStorage.getItem(GRAND_COMPLETED_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
      } catch {
        return [];
      }
    });
    const [examModesDone, setExamModesDone] = useState<string[]>(() => {
      try {
        const raw = localStorage.getItem(EXAM_MODES_DONE_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
      } catch {
        return [];
      }
    });

    // In-App Fast PDF Reader state
    const [activePdfBook, setActivePdfBook] = useState<AcademicBook | null>(null);
    const [activePdfUseFull, setActivePdfUseFull] = useState<boolean>(false);
    const [activePdfPage, setActivePdfPage] = useState<number | null>(null);

    // Mini Concept Check answers & weak-lesson spaced repetition tracker
    const [conceptAnswers, setConceptAnswers] = useState<Record<string, number>>(() => loadConceptAnswers());
    const [weakLessons, setWeakLessons] = useState<string[]>(() => loadWeakLessons());

    useEffect(() => {
      try {
        localStorage.setItem(CONCEPT_ANSWERS_STORAGE_KEY, JSON.stringify(conceptAnswers));
      } catch {
        // ignore storage errors
      }
    }, [conceptAnswers]);
    const [roadmapFilter, setRoadmapFilter] = useState<RoadmapFilter>('core');
    const [showTechFormula, setShowTechFormula] = useState<boolean>(false);
    const [showDetailedReading, setShowDetailedReading] = useState<boolean>(false);
    const [durationCheckMode, setDurationCheckMode] = useState<boolean>(false);
    const [durationFeedback, setDurationFeedback] = useState<{ label: string; tone: 'ok' | 'warn' } | null>(
      null
    );
    const activeHoldRef = useRef<{ midi: number; startMs: number; expectedBeats: number } | null>(null);
    const holdCompleteTimerRef = useRef<number | null>(null);

    // Live Metronome
    const [metroOn, setMetroOn] = useState(false);
    const [metroBpm, setMetroBpm] = useState(76);
    const [metroBeat, setMetroBeat] = useState(0);

    // Lesson-embedded Rhythm Tapping Trainer (with 1-bar count-in + custom BPM)
    const [rhythmActive, setRhythmActive] = useState(false);
    const [rhythmTickBeat, setRhythmTickBeat] = useState(0);
    const [rhythmCountIn, setRhythmCountIn] = useState(0);
    const [rhythmBpmOverride, setRhythmBpmOverride] = useState<number | null>(null);
    const [rhythmLastGrade, setRhythmLastGrade] = useState<{
      label: string;
      deltaMs: number;
      tone: 'ok' | 'warn' | 'danger';
    } | null>(null);
    const [rhythmScores, setRhythmScores] = useState<number[]>([]);
    const rhythmStartRef = useRef<number>(0);
    const rhythmCountInRef = useRef<number>(0);

    // Step 17: 4-Note Measure Sight-Reading
    const [measureLevel, setMeasureLevel] = useState<QuizLevel>('level1');
    const [measureNotes, setMeasureNotes] = useState<number[]>(() =>
      generateMeasure(QUIZ_POOLS.level1.midis)
    );
    const [measureIdx, setMeasureIdx] = useState(0);
    const [measureActive, setMeasureActive] = useState(false);
    const [measuresDone, setMeasuresDone] = useState(0);

    // Step 18: Exam & Ear Training (Sight + Note Ear + Tiered Interval Ear + Tiered Chord Ear + Melodic Dictation)
    const [examMode, setExamMode] = useState<'sight' | 'ear' | 'interval' | 'chord' | 'dictation'>('sight');
    const [level, setLevel] = useState<QuizLevel>('level1');
    const [intervalTier, setIntervalTier] = useState<EarIntervalTier>('beginner');
    const [chordTier, setChordTier] = useState<EarChordTier>('basic');
    const [dictationLevel, setDictationLevel] = useState<DictationLevel>('beginner');
    const [dictationSeq, setDictationSeq] = useState<number[]>(() => generateMelodicDictation('beginner'));
    const [dictationIdx, setDictationIdx] = useState<number>(0);
    const [quizActive, setQuizActive] = useState(false);
    const [quizTargetMidi, setQuizTargetMidi] = useState<number>(60);
    const [intervalQuestion, setIntervalQuestion] = useState<{
      root: number;
      item: (typeof EAR_INTERVALS)[number];
    }>(() => ({
      root: 60,
      item: EAR_INTERVALS[3], // M3 default
    }));
    const [chordQuestion, setChordQuestion] = useState<{ root: number; item: (typeof EAR_CHORDS)[number] }>(
      () => ({
        root: 60,
        item: EAR_CHORDS[0], // Major default
      })
    );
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

    // Embedded Lesson Rhythm Tapping loop (supports multiple meters + count-in + custom BPM + rest-tap warning + asymmetric Aksak accents!)
    const rhythmChoices =
      currentLesson.rhythmPatterns ?? (currentLesson.rhythmPattern ? [currentLesson.rhythmPattern] : []);
    const activeRhythm = rhythmChoices[rhythmPatternIdx] ?? rhythmChoices[0];
    const effectiveRhythmBpm = rhythmBpmOverride ?? activeRhythm?.bpm ?? 80;

    useEffect(() => {
      setRhythmBpmOverride(null);
    }, [selectedStepId, rhythmPatternIdx]);

    const handleRhythmTapRef = useRef<() => void>(() => {});
    handleRhythmTapRef.current = () => {
      if (!rhythmActive || !activeRhythm || rhythmCountInRef.current > 0) return;
      const beatMs = (60 / effectiveRhythmBpm) * 1000;
      const loopMs = activeRhythm.totalBeats * beatMs;
      const elapsed = (((performance.now() - rhythmStartRef.current) % loopMs) + loopMs) % loopMs;
      // Check if user accidentally tapped during an explicit Rest (Es) beat!
      if (activeRhythm.restOffsets && activeRhythm.restOffsets.length > 0) {
        for (const ro of activeRhythm.restOffsets) {
          let rDiff = elapsed - ro * beatMs;
          if (rDiff > loopMs / 2) rDiff -= loopMs;
          if (rDiff < -loopMs / 2) rDiff += loopMs;
          if (Math.abs(rDiff) <= 120) {
            setRhythmLastGrade({
              label: 'Sus (Es) anında vurdun!',
              deltaMs: Math.round(rDiff),
              tone: 'danger',
            });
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
        setRhythmCountIn(0);
        rhythmCountInRef.current = 0;
        return;
      }
      const totalHalfBeats = Math.round(activeRhythm.totalBeats * 2);
      const accents = activeRhythm.accentHalfBeats;
      const halfBeatMs = Math.round(((60 / effectiveRhythmBpm) * 1000) / 2);
      // 4-beat count-in (8 half-beats) before beat 0 starts
      let countInHalfBeats = 7;
      rhythmCountInRef.current = 4;
      setRhythmCountIn(4);
      setRhythmTickBeat(-1);
      playMetronomeClick(true);
      let halfBeat = -1;
      const id = window.setInterval(() => {
        if (countInHalfBeats > 0) {
          countInHalfBeats -= 1;
          if (countInHalfBeats % 2 === 1) {
            const remainingBeats = Math.ceil(countInHalfBeats / 2);
            rhythmCountInRef.current = remainingBeats;
            setRhythmCountIn(remainingBeats);
            playMetronomeClick(false);
          }
          return;
        }
        if (halfBeat === -1) {
          rhythmCountInRef.current = 0;
          setRhythmCountIn(0);
          halfBeat = 0;
          rhythmStartRef.current = performance.now();
          playMetronomeClick(true);
          setRhythmTickBeat(0);
          return;
        }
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
    }, [rhythmActive, activeRhythm, effectiveRhythmBpm, viewMode, studyTab]);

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
    const baseKeySemitones =
      currentLesson.keySignature === 'G' ? 7 : currentLesson.keySignature === 'F' ? 5 : 0;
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
      : (currentLesson.accidentalStyle ?? 'sharp');

    const isStepDrillKind =
      currentLesson.kind === 'basics' ||
      currentLesson.kind === 'guided' ||
      currentLesson.kind === 'durations';
    const chordDrills = useMemo(() => {
      const base = currentLesson.chordDrills ?? [];
      if (!isTransposable || rawTransposeDelta === 0) return base;
      return base.map((ch) => {
        const shiftedMidis = shiftNotesSafely(ch.midis, rawTransposeDelta);
        const disp = transposeChordDisplay(
          ch.symbol,
          ch.name,
          rawTransposeDelta,
          transposeMeta.accidentalStyle
        );
        const noteNames = shiftedMidis
          .map((m) => formatStaffNoteLabel(m, transposeMeta.accidentalStyle).solfege)
          .join(' + ');
        return {
          ...ch,
          midis: shiftedMidis,
          symbol: disp.symbol,
          name: disp.name,
          accidentalStyle: transposeMeta.accidentalStyle,
          hint: `${noteNames} (${transposeMeta.label} tonunda)`,
        };
      });
    }, [currentLesson, isTransposable, rawTransposeDelta, transposeMeta]);
    const hasChordDrills = chordDrills.length > 0;
    const isChordPractice = hasChordDrills && practiceStyle === 'chord';
    const chordFinished = isChordPractice && chordStepIdx >= chordDrills.length;
    const activeChordItem =
      isChordPractice && chordStepIdx < chordDrills.length ? chordDrills[chordStepIdx] : null;

    const drillStep = progressMap[currentLesson.id] ?? 0;
    const drillFinished = isStepDrillKind && drillStep >= activeDrillMidis.length;
    const nextExpectedMidi =
      isStepDrillKind && !isChordPractice && drillStep < activeDrillMidis.length
        ? activeDrillMidis[drillStep]
        : null;
    const currentDrillTarget = isDrilling ? nextExpectedMidi : null;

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
        (isChordPractice ||
          grandActive ||
          (currentLesson.kind === 'quiz' && quizActive && examMode === 'chord'));
      onChordModeChange?.(active);
      return () => onChordModeChange?.(false);
    }, [viewMode, isChordPractice, grandActive, currentLesson.kind, quizActive, examMode, onChordModeChange]);

    // Sync blue 3D keyboard hint target(s) ONLY when the user has explicitly started practice/exam
    const onSetSightTargetRef = useRef(onSetSightTarget);
    onSetSightTargetRef.current = onSetSightTarget;
    const onSetSightTargetsRef = useRef(onSetSightTargets);
    onSetSightTargetsRef.current = onSetSightTargets;

    useEffect(() => {
      const setTargets = (midis: number[]) => {
        if (onSetSightTargetsRef.current) {
          onSetSightTargetsRef.current(midis);
        } else {
          onSetSightTargetRef.current(midis[0] ?? null);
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

    const playIntervalQuestionAudio = (
      q: { root: number; item: (typeof EAR_INTERVALS)[number] },
      desc = intervalDescending
    ) => {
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

    const playChordQuestionAudio = (q: { root: number; item: (typeof EAR_CHORDS)[number] }) => {
      if (earAudioTimerRef.current !== null) {
        window.clearTimeout(earAudioTimerRef.current);
        earAudioTimerRef.current = null;
      }
      const midis = q.item.intervals.map((iv) => q.root + iv).filter((m) => m >= 53 && m <= 84);
      audioEngine.playChord(midis, selectedToneRef.current, 850);
    };

    const playDictationAudio = (seq: number[]) => {
      stopLessonDemo();
      seq.forEach((m, idx) => {
        const id = window.setTimeout(() => {
          audioEngine.playShortNote(m, selectedToneRef.current, 420);
        }, idx * 480);
        demoTimersRef.current.push(id);
      });
    };
    const playDictationAudioRef = useRef(playDictationAudio);
    playDictationAudioRef.current = playDictationAudio;

    const nextIntervalQuestion = (prevId?: string, tierOverride?: EarIntervalTier) => {
      const tier = tierOverride ?? intervalTier;
      const allowedIds = new Set(EAR_INTERVAL_TIERS[tier].ids);
      const tierPool = EAR_INTERVALS.filter((x) => allowedIds.has(x.id));
      const pool = tierPool.filter((x) => x.id !== prevId);
      const item = pool[Math.floor(Math.random() * pool.length)] ?? tierPool[0] ?? EAR_INTERVALS[0];
      const root = 60 + Math.floor(Math.random() * 8); // C4..G4 so +12 stays <= G5
      return { root, item };
    };

    const nextChordQuestion = (prevId?: string, tierOverride?: EarChordTier) => {
      const tier = tierOverride ?? chordTier;
      const allowedIds = new Set(EAR_CHORD_TIERS[tier].ids);
      const tierPool = EAR_CHORDS.filter((x) => allowedIds.has(x.id));
      const pool = tierPool.filter((x) => x.id !== prevId);
      const item = pool[Math.floor(Math.random() * pool.length)] ?? tierPool[0] ?? EAR_CHORDS[0];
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
        if (nextStreak >= 5) {
          onUpdateStepProgressRef.current('read-10-quiz', 1);
          setExamModesDone((prev) => {
            if (prev.includes(examMode)) return prev;
            const next = [...prev, examMode];
            try {
              localStorage.setItem(EXAM_MODES_DONE_STORAGE_KEY, JSON.stringify(next));
            } catch {}
            return next;
          });
          setWeakLessons((prev) => prev.filter((id) => id !== 'read-10-quiz'));
        }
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
        setWrongCount((w) => {
          const nextW = w + 1;
          if (nextW >= 3 && streak === 0) {
            setWeakLessons((prev) => (prev.includes('read-10-quiz') ? prev : [...prev, 'read-10-quiz']));
          }
          return nextW;
        });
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

    const submitEarChoiceRef = useRef(submitEarChoice);
    submitEarChoiceRef.current = submitEarChoice;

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
        submitEarChoiceRef.current(chordQuestion.item.id);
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
            setGrandCompletedIds((prev) => {
              if (prev.includes(currentLesson.id)) return prev;
              const next = [...prev, currentLesson.id];
              try {
                localStorage.setItem(GRAND_COMPLETED_STORAGE_KEY, JSON.stringify(next));
              } catch {}
              return next;
            });
          }
        }, 420);
      }
    }, [
      viewMode,
      grandActive,
      activeGrandPair,
      grandJustMatched,
      userPlayedMidis,
      grandColIdx,
      grandTotalCols,
      currentLesson.id,
    ]);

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

    // Monitor key release when Duration Check Mode is active on long notes (half / dotted-half / whole)
    useEffect(() => {
      const hold = activeHoldRef.current;
      if (!hold) return;
      if (!userPlayedMidis.includes(hold.midi)) {
        if (holdCompleteTimerRef.current !== null) {
          window.clearTimeout(holdCompleteTimerRef.current);
          holdCompleteTimerRef.current = null;
        }
        const heldMs = performance.now() - hold.startMs;
        const beatMs = 60000 / Math.max(50, metroBpm);
        const minRequiredMs = hold.expectedBeats * beatMs * 0.58;
        activeHoldRef.current = null;
        if (heldMs >= minRequiredMs) {
          setDurationFeedback({
            label: `✓ Harika süre! ${(heldMs / 1000).toFixed(1)} sn tuttun (${hold.expectedBeats} vuruş)`,
            tone: 'ok',
          });
          const nextStep = drillStep + 1;
          const reportedStep =
            nextStep >= activeDrillMidis.length ? Math.max(nextStep, currentLesson.midis.length) : nextStep;
          onUpdateStepProgressRef.current(currentLesson.id, reportedStep);
        } else {
          setDurationFeedback({
            label: `⏱ Biraz erken bıraktın (${(heldMs / 1000).toFixed(1)} sn) — ${hold.expectedBeats} vuruş (~${((hold.expectedBeats * beatMs) / 1000).toFixed(1)} sn) basılı tut!`,
            tone: 'warn',
          });
        }
      }
    }, [
      userPlayedMidis,
      metroBpm,
      currentLesson.id,
      currentLesson.midis.length,
      activeDrillMidis.length,
      drillStep,
    ]);

    useEffect(() => {
      return () => {
        if (holdCompleteTimerRef.current !== null) {
          window.clearTimeout(holdCompleteTimerRef.current);
          holdCompleteTimerRef.current = null;
        }
        activeHoldRef.current = null;
      };
    }, [selectedStepId, durationCheckMode]);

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
        if (isChordPractice || nextExpectedMidi === null) return;
        // Zero-friction auto-start: if user is on Practice tab and presses the target key, start drilling automatically!
        if (!isDrilling) {
          if ((studyTab === 'practice' || studyTab === 'all') && newlyPressed.includes(nextExpectedMidi)) {
            setIsDrilling(true);
          } else {
            return;
          }
        }
        if (newlyPressed.includes(nextExpectedMidi)) {
          setWrongKeyHint(null);
          const expectedBeats = currentLesson.durations?.[drillStep];
          if (durationCheckMode && expectedBeats !== undefined && expectedBeats >= 1.5) {
            const beatMs = 60000 / Math.max(50, metroBpm);
            const holdTargetMs = Math.round(expectedBeats * beatMs * 0.72);
            activeHoldRef.current = {
              midi: nextExpectedMidi,
              startMs: performance.now(),
              expectedBeats,
            };
            setDurationFeedback({
              label: `⏳ Tuşu basılı tut… (${expectedBeats} vuruş ≈ ${((expectedBeats * beatMs) / 1000).toFixed(1)} sn)`,
              tone: 'ok',
            });
            if (holdCompleteTimerRef.current !== null) {
              window.clearTimeout(holdCompleteTimerRef.current);
            }
            const stepAtPress = drillStep;
            const lessonIdAtPress = currentLesson.id;
            holdCompleteTimerRef.current = window.setTimeout(() => {
              holdCompleteTimerRef.current = null;
              if (activeHoldRef.current) {
                const heldSec = ((performance.now() - activeHoldRef.current.startMs) / 1000).toFixed(1);
                activeHoldRef.current = null;
                setDurationFeedback({
                  label: `✓ Tam süre! (${expectedBeats} vuruş · ${heldSec} sn)`,
                  tone: 'ok',
                });
                const nextStep = stepAtPress + 1;
                const reportedStep =
                  nextStep >= activeDrillMidis.length
                    ? Math.max(nextStep, currentLesson.midis.length)
                    : nextStep;
                onUpdateStepProgressRef.current(lessonIdAtPress, reportedStep);
              }
            }, holdTargetMs);
          } else {
            if (durationCheckMode && expectedBeats !== undefined) {
              setDurationFeedback({
                label: `✓ Dörtlük / Sekizlik net vuruş (${expectedBeats} vuruş)`,
                tone: 'ok',
              });
            }
            const nextStep = drillStep + 1;
            const reportedStep =
              nextStep >= activeDrillMidis.length ? Math.max(nextStep, currentLesson.midis.length) : nextStep;
            onUpdateStepProgressRef.current(currentLesson.id, reportedStep);
          }
        } else {
          const wrongMidi = newlyPressed[0];
          if (wrongMidi !== undefined) {
            setWrongKeyHint(formatWrongKeyHint(wrongMidi, nextExpectedMidi));
            if (wrongHintTimerRef.current !== null) window.clearTimeout(wrongHintTimerRef.current);
            wrongHintTimerRef.current = window.setTimeout(() => setWrongKeyHint(null), 2600);
          }
        }
        return;
      }

      if (currentLesson.kind === 'measure') {
        if (!measureActive || measureIdx >= measureNotes.length) return;
        if (newlyPressed.includes(measureNotes[measureIdx])) {
          setWrongKeyHint(null);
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
        } else {
          const wrongMidi = newlyPressed[0];
          if (wrongMidi !== undefined) {
            setWrongKeyHint(formatWrongKeyHint(wrongMidi, measureNotes[measureIdx]));
            if (wrongHintTimerRef.current !== null) window.clearTimeout(wrongHintTimerRef.current);
            wrongHintTimerRef.current = window.setTimeout(() => setWrongKeyHint(null), 2600);
          }
        }
        return;
      }

      if (!quizActive || quizFeedback === 'ok' || examMode === 'interval' || examMode === 'chord') return;

      if (examMode === 'dictation') {
        const targetNote = dictationSeq[dictationIdx];
        if (targetNote === undefined) return;
        if (newlyPressed.includes(targetNote)) {
          setEarDirHint(null);
          const nextIdx = dictationIdx + 1;
          setDictationIdx(nextIdx);
          if (nextIdx >= dictationSeq.length) {
            const nextStreak = streak + 1;
            setQuizFeedback('ok');
            setCorrectCount((c) => c + 1);
            setStreak(nextStreak);
            setBestStreak((b) => Math.max(b, nextStreak));
            if (nextStreak >= 5) {
              onUpdateStepProgressRef.current('read-10-quiz', 1);
              setExamModesDone((prev) => {
                if (prev.includes('dictation')) return prev;
                const next = [...prev, 'dictation'];
                try {
                  localStorage.setItem(EXAM_MODES_DONE_STORAGE_KEY, JSON.stringify(next));
                } catch {}
                return next;
              });
              setWeakLessons((prev) => prev.filter((id) => id !== 'read-10-quiz'));
            }
            if (quizAdvanceTimerRef.current !== null) {
              window.clearTimeout(quizAdvanceTimerRef.current);
            }
            const lv = dictationLevel;
            quizAdvanceTimerRef.current = window.setTimeout(() => {
              quizAdvanceTimerRef.current = null;
              const nextSeq = generateMelodicDictation(lv);
              setDictationSeq(nextSeq);
              setDictationIdx(0);
              setQuizFeedback('idle');
              playDictationAudioRef.current(nextSeq);
            }, 750);
          }
        } else {
          const wrongMidi = newlyPressed[0];
          setQuizFeedback('wrong');
          if (wrongMidi !== undefined) {
            setEarDirHint(formatEarDirectionHint(wrongMidi, targetNote));
          }
          setWrongCount((w) => {
            const nextW = w + 1;
            if (nextW >= 3 && streak === 0) {
              setWeakLessons((prev) => (prev.includes('read-10-quiz') ? prev : [...prev, 'read-10-quiz']));
            }
            return nextW;
          });
          setStreak(0);
        }
        return;
      }

      if (newlyPressed.includes(quizTargetMidi)) {
        const nextStreak = streak + 1;
        setQuizFeedback('ok');
        setEarDirHint(null);
        setCorrectCount((c) => c + 1);
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        if (nextStreak >= 5) {
          onUpdateStepProgressRef.current('read-10-quiz', 1);
          setExamModesDone((prev) => {
            if (prev.includes(examMode)) return prev;
            const next = [...prev, examMode];
            try {
              localStorage.setItem(EXAM_MODES_DONE_STORAGE_KEY, JSON.stringify(next));
            } catch {}
            return next;
          });
          setWeakLessons((prev) => prev.filter((id) => id !== 'read-10-quiz'));
        }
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
        const wrongMidi = newlyPressed[0];
        setQuizFeedback('wrong');
        if (examMode === 'ear' && wrongMidi !== undefined) {
          setEarDirHint(formatEarDirectionHint(wrongMidi, quizTargetMidi));
        } else if (examMode === 'sight' && wrongMidi !== undefined) {
          setEarDirHint(formatWrongKeyHint(wrongMidi, quizTargetMidi));
        }
        setWrongCount((w) => {
          const nextW = w + 1;
          if (nextW >= 3 && streak === 0) {
            setWeakLessons((prev) => (prev.includes('read-10-quiz') ? prev : [...prev, 'read-10-quiz']));
          }
          return nextW;
        });
        setStreak(0);
      }
    }, [
      viewMode,
      userPlayedMidis,
      isStepDrillKind,
      isChordPractice,
      isDrilling,
      nextExpectedMidi,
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
      durationCheckMode,
      metroBpm,
      dictationSeq,
      dictationIdx,
      dictationLevel,
      activeDrillMidis.length,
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
          try {
            src.disconnect();
          } catch {}
          try {
            g.disconnect();
          } catch {}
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

    const playLessonDemo = (
      midis: Array<number | null>,
      durs?: Array<4 | 3 | 2 | 1.5 | 1 | 0.5>,
      forcePlay = false
    ) => {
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
      const endTid = window.setTimeout(
        () => {
          demoTimersRef.current = [];
          setIsDemoPlaying(false);
        },
        cols * stepMs + 120
      );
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
      const needsFullForPage = targetPage !== null && typeof fastCap === 'number' && targetPage > fastCap;
      setActivePdfBook(found);
      setActivePdfUseFull(useFull || needsFullForPage || !found.fastFilename);
      setActivePdfPage(targetPage);
      setViewMode('library');
    };

    const curIdx = ACADEMIC_CURRICULUM.findIndex((l) => l.id === currentLesson.id);
    const prevLesson = curIdx > 0 ? ACADEMIC_CURRICULUM[curIdx - 1] : null;
    const nextLesson =
      curIdx >= 0 && curIdx + 1 < ACADEMIC_CURRICULUM.length ? ACADEMIC_CURRICULUM[curIdx + 1] : null;
    const accuracy =
      correctCount + wrongCount > 0 ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 100;
    const quizTargetKey = SA11_KEYS.find((k) => k.midi === quizTargetMidi);
    const activePdfUrl = activePdfBook
      ? `${resolveBookUrl(
          activePdfUseFull || !activePdfBook.fastFilename
            ? activePdfBook.filename
            : activePdfBook.fastFilename
        )}${activePdfPage ? `#page=${activePdfPage}&view=FitH` : ''}`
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
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
              flex: '1 1 360px',
              minWidth: 0,
            }}
          >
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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  flex: '1 1 240px',
                  minWidth: 0,
                  maxWidth: 460,
                }}
              >
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ padding: '5px 8px' }}
                  disabled={!prevLesson}
                  onClick={() => prevLesson && selectLesson(prevLesson.id)}
                  title="Önceki Adım"
                  aria-label="Önceki Adım"
                >
                  <ChevronLeft size={14} aria-hidden="true" />
                </button>

                <select
                  className="select"
                  aria-label="Müfredat adımı seç"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    padding: '5px 9px',
                    fontSize: 12.6,
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  value={currentLesson.id}
                  onChange={(e) => selectLesson(e.target.value)}
                >
                  {ACADEMIC_CURRICULUM.map((step) => {
                    const p = progressMap[step.id] ?? 0;
                    const done =
                      step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
                    return (
                      <option key={step.id} value={step.id}>
                        {done ? '✓ ' : ''}
                        {step.title}
                      </option>
                    );
                  })}
                </select>

                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  style={{ padding: '5px 8px' }}
                  disabled={!nextLesson}
                  onClick={() => nextLesson && selectLesson(nextLesson.id)}
                  title="Sonraki Adım"
                  aria-label="Sonraki Adım"
                >
                  <ChevronRight size={14} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
            {viewMode === 'course' && (
              <>
                <button
                  type="button"
                  aria-expanded={showFlashcards}
                  className={`btn btn-sm ${showFlashcards ? 'btn-primary' : ''}`}
                  onClick={() => setShowFlashcards((v) => !v)}
                  title="2 dakikalık hızlı teori ve donanım bilgi kartları"
                >
                  <Sparkles size={13} aria-hidden="true" /> Bilgi Kartları
                </button>
                <button
                  type="button"
                  aria-expanded={showRoadmap}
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
              {metroOn ? (
                <>
                  <Square size={11} /> {metroBpm} BPM
                </>
              ) : (
                <>
                  <Gauge size={13} /> Metronom
                </>
              )}
            </button>

            {metroOn && (
              <>
                <input
                  type="range"
                  aria-label="Metronom hızı (BPM)"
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
                        background:
                          metroBeat === b ? (b === 1 ? 'var(--danger)' : 'var(--accent)') : 'var(--side)',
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
                {focusStudyMode ? (
                  <>
                    <Minimize2 size={13} /> Klavyeyi Göster
                  </>
                ) : (
                  <>
                    <Maximize2 size={13} /> Tam Ekran
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* VIEW 1: ACADEMIC PDF LIBRARY + FAST IN-APP PDF READER             */}
        {/* ================================================================= */}
        {viewMode === 'library' ? (
          <AcademicLibraryView
            activePdfBook={activePdfBook}
            activePdfUseFull={activePdfUseFull}
            activePdfPage={activePdfPage}
            activePdfUrl={activePdfUrl}
            onSetActivePdfBook={setActivePdfBook}
            onSetActivePdfUseFull={setActivePdfUseFull}
            onSetActivePdfPage={setActivePdfPage}
            onOpenBookInReader={openBookInReader}
          />
        ) : (
          /* ================================================================= */
          /* VIEW 2: SPACIOUS FULL-WIDTH 44-STEP STUDY WORKSPACE               */
          /* ================================================================= */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Quick 2-Minute Theory Flashcards Deck */}
            {showFlashcards && <TheoryFlashcardsModal onClose={() => setShowFlashcards(false)} />}

            {/* Optional Collapsible Grouped Roadmap Drawer (All Phases + Weak-Lesson Filter) */}
            {showRoadmap && (
              <RoadmapDrawer
                currentLessonId={currentLesson.id}
                progressMap={progressMap}
                weakLessons={weakLessons}
                conceptAnswers={conceptAnswers}
                completedSteps={completedSteps}
                roadmapFilter={roadmapFilter}
                onSetRoadmapFilter={setRoadmapFilter}
                onSelectLesson={selectLesson}
                onClose={() => setShowRoadmap(false)}
                onImportProgress={
                  onImportProgressMap
                    ? (impMap, impWeak, impConcept, impGrand, impExam) => {
                        onImportProgressMap(impMap);
                        setWeakLessons(impWeak);
                        if (impConcept) setConceptAnswers(impConcept);
                        if (impGrand) setGrandCompletedIds(impGrand);
                        if (impExam) setExamModesDone(impExam);
                      }
                    : undefined
                }
              />
            )}

            {/* MAIN SPACIOUS LESSON CARD (Full 100% Width!) */}
            <div className="card lesson-main-card">
              {/* Lesson Header + Section Sub-tabs */}
              <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: 16 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    flexWrap: 'wrap',
                    gap: 12,
                  }}
                >
                  <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        flexWrap: 'wrap',
                        marginBottom: 8,
                      }}
                    >
                      <span className="chip accent" style={{ fontWeight: 700 }}>
                        Adım {currentLesson.stepNo} / {ACADEMIC_CURRICULUM.length}
                      </span>
                      <span className="chip ok">{currentLesson.phase}</span>
                      <span className="chip">{currentLesson.badge}</span>
                    </div>
                    <h2
                      style={{
                        fontSize: 24,
                        fontWeight: 800,
                        color: 'var(--text-h)',
                        letterSpacing: '-0.4px',
                        lineHeight: 1.25,
                      }}
                    >
                      {currentLesson.title}
                    </h2>
                    <p style={{ color: 'var(--text)', marginTop: 8, fontSize: 15.2, lineHeight: 1.65 }}>
                      {currentLesson.intro}
                    </p>
                  </div>

                  {beginnerGuide && (
                    <button
                      className="btn btn-sm"
                      style={{
                        alignSelf: 'flex-start',
                        whiteSpace: 'normal',
                        textAlign: 'left',
                        maxWidth: '100%',
                      }}
                      onClick={() =>
                        openBookInReader(
                          beginnerGuide.recommendedBookId,
                          false,
                          extractStartPage(beginnerGuide.bookChapterHint)
                        )
                      }
                      title="Bu dersin ilgili kitabını doğrudan ilgili sayfa numarasından uygulama içi PDF okuyucuda aç"
                    >
                      <BookOpen size={14} color="var(--accent)" style={{ flexShrink: 0 }} /> Kaynak Kitabı Aç
                      ({beginnerGuide.bookChapterHint})
                    </button>
                  )}
                </div>

                {/* Clean Study Section Tabs */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                  {(
                    [
                      { id: 'theory', label: '1. Sıfırdan Rehber & Teori' },
                      { id: 'practice', label: '2. Klavye Uygulaması & Porte' },
                      { id: 'check', label: '3. Mini Kavram Testi' },
                      { id: 'all', label: 'Tümü (Tek Sayfa)' },
                    ] as Array<{ id: StudySubTab; label: string }>
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      className={`btn btn-sm ${studyTab === tab.id ? 'btn-primary' : ''}`}
                      onClick={() => {
                        if (tab.id !== 'all' && tab.id !== 'practice') {
                          setRhythmActive(false);
                          clearMeasureAndQuizTimers();
                        }
                        setStudyTab(tab.id);
                        if (tab.id === 'practice') {
                          if (onEnsureKeyboardVisible) onEnsureKeyboardVisible();
                          if (isStepDrillKind && !drillFinished && !chordFinished) {
                            setIsDrilling(true);
                          }
                        }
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
                <>
                  <LessonTheorySection
                    currentLesson={currentLesson}
                    beginnerGuide={beginnerGuide}
                    showDetailedReading={showDetailedReading}
                    onToggleDetailedReading={() => setShowDetailedReading((v) => !v)}
                    showTechFormula={showTechFormula}
                    onToggleTechFormula={() => setShowTechFormula((v) => !v)}
                    onCloseTechFormula={() => setShowTechFormula(false)}
                    onPreviewChord={(midis) => playChordWithVisual(midis, 780)}
                    onPreviewScale={(midis) => playLessonDemo(midis, undefined, true)}
                  />
                  {studyTab === 'theory' && (
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                        padding: '12px 16px',
                        borderRadius: 10,
                        background: 'var(--panel)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <span style={{ fontSize: 13, color: 'var(--muted)' }}>
                        Teoriyi kavradıysan şimdi 3D klavye ve porte üzerinde canlı uygulamaya geç!
                      </span>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          setStudyTab('practice');
                          if (onEnsureKeyboardVisible) onEnsureKeyboardVisible();
                          if (isStepDrillKind && !drillFinished && !chordFinished) {
                            setIsDrilling(true);
                          }
                        }}
                      >
                        2. Klavye Uygulaması & Porte’ye Geç →
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* =============================================================== */}
              {/* SECTION 2: INTERACTIVE DEMOS + STAFF + KEYBOARD DRILLS          */}
              {/* =============================================================== */}
              {showPracticeSection && (
                <div className="flex-col-gap-16">
                  <LessonDemosSection
                    currentLesson={currentLesson}
                    isDemoPlaying={isDemoPlaying}
                    showNames={showNames}
                    showFingerings={showFingerings}
                    userPlayedMidis={userPlayedMidis}
                    grandActive={grandActive}
                    grandFinished={grandFinished}
                    grandEverCompleted={grandCompletedIds.includes(currentLesson.id)}
                    grandColIdx={grandColIdx}
                    grandTotalCols={grandTotalCols}
                    onRunDemoAction={runDemoAction}
                    onPlayNoteWithVisual={playNoteWithVisual}
                    onPlayChordWithVisual={playChordWithVisual}
                    onPlayLessonDemo={(seq, durs) => playLessonDemo(seq, durs)}
                    onPlayGrandStaffDemo={playGrandStaffDemo}
                    onToggleGrandActive={() => {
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
                  />

                  {activeRhythm && (
                    <RhythmTappingSection
                      activeRhythm={activeRhythm}
                      rhythmChoices={rhythmChoices}
                      rhythmPatternIdx={rhythmPatternIdx}
                      rhythmActive={rhythmActive}
                      rhythmTickBeat={rhythmTickBeat}
                      rhythmScores={rhythmScores}
                      rhythmLastGrade={rhythmLastGrade}
                      rhythmBpm={effectiveRhythmBpm}
                      rhythmCountIn={rhythmCountIn}
                      onChangeBpm={(nextBpm) => setRhythmBpmOverride(nextBpm)}
                      onSelectPattern={(rpIdx) => {
                        setRhythmActive(false);
                        setRhythmPatternIdx(rpIdx);
                        setRhythmLastGrade(null);
                        setRhythmScores([]);
                      }}
                      onToggleActive={() => {
                        if (!rhythmActive) {
                          setMetroOn(false);
                          setIsDrilling(false);
                          setRhythmLastGrade(null);
                          setRhythmScores([]);
                        }
                        setRhythmActive((v) => !v);
                      }}
                      onTap={() => handleRhythmTapRef.current()}
                    />
                  )}

                  {/* Step 44: Interactive 8-Bar Capstone Composer -> Music Maker Bridge */}
                  {currentLesson.id === 'read-34-capstone-composition' && (
                    <CapstoneComposerWorkshop
                      onPlayChord={(midis) => playChordWithVisual(midis, 780)}
                      onPlaySequence={(midis) => playLessonDemo(midis, undefined, true)}
                      onSendToMusicMaker={
                        onSendToMusicMaker
                          ? (comp) => {
                              onUpdateStepProgress(
                                'read-34-capstone-composition',
                                currentLesson.midis.length
                              );
                              onSendToMusicMaker(comp);
                            }
                          : undefined
                      }
                    />
                  )}

                  {/* STEPS 1–16 & 19–42: Interactive Practice */}
                  {isStepDrillKind && (
                    <div
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: '18px 20px',
                        background: 'var(--card-bg)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 10,
                          marginBottom: 14,
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontWeight: 800,
                              fontSize: 15.5,
                              color: 'var(--text-h)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              flexWrap: 'wrap',
                            }}
                          >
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
                                    if (!drillFinished) onUpdateStepProgress(currentLesson.id, 0);
                                  }}
                                >
                                  {STEP20_MINOR_VARIANTS[mv].label}
                                </button>
                              ))}
                            </div>
                          )}
                          {/* Multi-Key Transposition Switcher on Steps 12, 21, 23, 27 */}
                          {isTransposable && (
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                marginTop: 8,
                                flexWrap: 'wrap',
                              }}
                            >
                              <span style={{ fontSize: 11.8, fontWeight: 700, color: 'var(--muted)' }}>
                                Ton (Transpozisyon):
                              </span>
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
                                      if (!drillFinished) onUpdateStepProgress(currentLesson.id, 0);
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
                          {isStepDrillKind &&
                            !isChordPractice &&
                            (currentLesson.id === 'read-27-beyer-two-hands' ||
                              currentLesson.id === 'read-28-hanon-technique') && (
                              <div
                                style={{ display: 'flex', gap: 4, alignItems: 'center' }}
                                title="Etüt hızını seçip metronomu otomatik başlat"
                              >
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
                              {isDemoPlaying ? (
                                <>
                                  <Square size={12} /> Dinlemeyi Durdur
                                </>
                              ) : (
                                <>
                                  <Play size={13} /> Önce Dinle
                                </>
                              )}
                            </button>
                          )}
                          {!isChordPractice &&
                            currentLesson.durations &&
                            currentLesson.durations.length > 0 && (
                              <button
                                type="button"
                                className={`btn btn-sm ${durationCheckMode ? 'btn-ok' : ''}`}
                                onClick={() => {
                                  const next = !durationCheckMode;
                                  setDurationCheckMode(next);
                                  setDurationFeedback(null);
                                  if (next && !metroOn) setMetroOn(true);
                                }}
                                title="Nota sürelerini (Birlik, İkilik, Dörtlük) gerçek tuş basılı tutma süresiyle ölç"
                              >
                                <Gauge size={13} />{' '}
                                {durationCheckMode ? 'Süre Kontrolü: Açık' : 'Süre Kontrolü'}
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
                          <div
                            style={{
                              fontSize: 12.8,
                              color: 'var(--muted)',
                              background: 'var(--panel)',
                              padding: '9px 12px',
                              borderRadius: 8,
                              border: '1px solid var(--border)',
                            }}
                          >
                            💡 3D klavyede <strong>mavi yanan tüm tuşlara aynı anda</strong> basın (Casio
                            SA-11 Line-In ile 3–4 ses aynı anda algılanır; PC klavyesinde de yanındaki
                            harflere birlikte basabilirsiniz). Herhangi bir akor kartına tıklayıp sesini
                            dinleyebilirsiniz.
                          </div>
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
                              gap: 10,
                            }}
                          >
                            {chordDrills.map((ch, idx) => {
                              const isDone = idx < chordStepIdx;
                              const isCurrent = idx === chordStepIdx;
                              const isMatchedNow = isCurrent && chordJustMatched;
                              return (
                                <div
                                  key={`${ch.symbol}-${idx}`}
                                  role="button"
                                  tabIndex={0}
                                  onClick={() => playChordWithVisual(ch.midis, 820)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      playChordWithVisual(ch.midis, 820);
                                    }
                                  }}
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
                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: 6,
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: 19,
                                        fontWeight: 800,
                                        color:
                                          isDone || isMatchedNow
                                            ? 'var(--ok)'
                                            : isCurrent
                                              ? 'var(--accent)'
                                              : 'var(--text-h)',
                                      }}
                                    >
                                      {ch.symbol}
                                    </span>
                                    <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>
                                      {isDone || isMatchedNow
                                        ? '✓ Tamam'
                                        : isCurrent && isDrilling
                                          ? 'Şimdi Bas!'
                                          : `#${idx + 1}`}
                                    </span>
                                  </div>
                                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-h)' }}>
                                    {ch.name}
                                  </div>
                                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                                    {ch.midis.map((m) => {
                                      const lbl = formatStaffNoteLabel(
                                        m,
                                        ch.accidentalStyle ?? activeAccidentalStyle
                                      );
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
                                            background: heldNow || isDone ? 'var(--ok)' : 'var(--card-bg)',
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
                          {isDrilling &&
                            chordDrills[chordStepIdx] &&
                            !chordJustMatched &&
                            userPlayedMidis.length > 0 &&
                            (() => {
                              const activeChord = chordDrills[chordStepIdx];
                              const targetSet = new Set(activeChord.midis);
                              const missing = activeChord.midis.filter((m) => !userPlayedMidis.includes(m));
                              const extra = userPlayedMidis.filter((m) => !targetSet.has(m));
                              if (missing.length === 0 && extra.length === 0) return null;
                              const fmt = (m: number) =>
                                formatStaffNoteLabel(m, activeChord.accidentalStyle ?? activeAccidentalStyle)
                                  .solfege;
                              return (
                                <div
                                  style={{
                                    padding: '9px 13px',
                                    borderRadius: 9,
                                    background:
                                      extra.length > 0 ? 'rgba(217, 119, 6, 0.12)' : 'var(--accent-soft)',
                                    border: `1px solid ${extra.length > 0 ? 'rgba(217, 119, 6, 0.35)' : 'rgba(61, 90, 254, 0.25)'}`,
                                    color: extra.length > 0 ? 'var(--warn)' : 'var(--accent)',
                                    fontSize: 12.8,
                                    fontWeight: 700,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 10,
                                  }}
                                >
                                  {missing.length > 0 && (
                                    <span>Eksik nota: {missing.map(fmt).join(' + ')}</span>
                                  )}
                                  {extra.length > 0 && (
                                    <span>Fazla / yanlış tuş: {extra.map(fmt).join(', ')}</span>
                                  )}
                                </div>
                              );
                            })()}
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
                                role="button"
                                tabIndex={0}
                                onClick={() => playNoteWithVisual(midi)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    playNoteWithVisual(midi);
                                  }
                                }}
                                style={{
                                  minWidth: 84,
                                  padding: '12px 14px',
                                  borderRadius: 10,
                                  textAlign: 'center',
                                  cursor: 'pointer',
                                  border: `2px solid ${isDone ? 'var(--ok)' : isCurrent ? 'var(--accent)' : 'var(--border)'}`,
                                  background: isDone
                                    ? 'var(--ok-soft)'
                                    : isCurrent
                                      ? 'var(--accent-soft)'
                                      : 'var(--panel)',
                                }}
                              >
                                <div
                                  style={{
                                    fontWeight: 800,
                                    fontSize: 17,
                                    color: isCurrent
                                      ? 'var(--accent)'
                                      : isDone
                                        ? 'var(--ok)'
                                        : 'var(--text-h)',
                                  }}
                                >
                                  {k?.solfege.replace(/\d/, '')}
                                </div>
                                <div className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
                                  {k?.note}
                                </div>
                                {currentLesson.fingerings?.[idx] !== undefined && (
                                  <div
                                    className="mono"
                                    style={{
                                      marginTop: 4,
                                      fontSize: 11,
                                      fontWeight: 700,
                                      color: isCurrent ? 'var(--accent)' : 'var(--muted)',
                                    }}
                                  >
                                    {currentLesson.fingerings[idx]}. Parmak
                                  </div>
                                )}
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

                      {wrongKeyHint && isDrilling && !drillFinished && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: '9px 13px',
                            borderRadius: 9,
                            background: 'rgba(217, 119, 6, 0.12)',
                            border: '1px solid rgba(217, 119, 6, 0.35)',
                            color: 'var(--warn)',
                            fontSize: 13,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          <AlertTriangle size={15} />
                          <span>{wrongKeyHint}</span>
                        </div>
                      )}

                      {durationFeedback && durationCheckMode && (
                        <div
                          style={{
                            marginTop: 10,
                            padding: '9px 13px',
                            borderRadius: 9,
                            background:
                              durationFeedback.tone === 'ok' ? 'var(--ok-soft)' : 'rgba(217, 119, 6, 0.12)',
                            border: `1px solid ${durationFeedback.tone === 'ok' ? 'var(--ok)' : 'rgba(217, 119, 6, 0.35)'}`,
                            color: durationFeedback.tone === 'ok' ? 'var(--ok)' : 'var(--warn)',
                            fontSize: 13,
                            fontWeight: 700,
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                          }}
                        >
                          <Gauge size={15} />
                          <span>{durationFeedback.label}</span>
                        </div>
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
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <CheckCircle2 size={18} /> Tebrikler! Adım {currentLesson.stepNo} başarıyla
                              tamamlandı.
                            </span>
                            {beginnerGuide &&
                              beginnerGuide.conceptCheck.some(
                                (_, idx) => conceptAnswers[`${currentLesson.id}-q${idx}`] === undefined
                              ) && (
                                <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>
                                  {studyTab === 'all'
                                    ? 'Son adım: Aşağıdaki 2 soruluk Mini Kavram Kontrolü’nü çözerek öğrendiklerini pekiştir ↓'
                                    : 'Son adım: 2 soruluk Mini Kavram Testini çözerek öğrendiklerini pekiştir!'}
                                </span>
                              )}
                          </div>
                          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                            {studyTab === 'practice' && beginnerGuide && (
                              <button className="btn btn-sm btn-primary" onClick={() => setStudyTab('check')}>
                                3. Mini Kavram Testini Çöz →
                              </button>
                            )}
                            {(() => {
                              const rec = LESSON_RECOMMENDED_SONGS[currentLesson.id];
                              if (!rec) return null;
                              const handleOpen = onOpenSong
                                ? () => onOpenSong(rec.songId)
                                : onStartFirstSong && rec.songId === 'beethoven-ode-to-joy'
                                  ? onStartFirstSong
                                  : null;
                              if (!handleOpen) return null;
                              return (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-ok"
                                  onClick={handleOpen}
                                  title={rec.reason}
                                >
                                  🎹 Bu Dersten Sonra Çal: {rec.title} →
                                </button>
                              );
                            })()}
                            <button
                              className="btn btn-sm"
                              onClick={() => {
                                if (isChordPractice) {
                                  setChordStepIdx(0);
                                  setChordJustMatched(false);
                                } else {
                                  onUpdateStepProgress(currentLesson.id, 0);
                                }
                                setWrongKeyHint(null);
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

                  {/* STEPS 17 & 18: Measure Sight-Reading + Full Exam & Ear Lab */}
                  <ExamAndEarLabSection
                    lessonKind={currentLesson.kind}
                    selectedTone={selectedTone}
                    userPlayedMidis={userPlayedMidis}
                    showNames={showNames}
                    setShowNames={setShowNames}
                    show3DHint={show3DHint}
                    setShow3DHint={setShow3DHint}
                    isDemoPlaying={isDemoPlaying}
                    wrongKeyHint={wrongKeyHint}
                    earDirHint={earDirHint}
                    setEarDirHint={setEarDirHint}
                    onEnsureKeyboardVisible={onEnsureKeyboardVisible}
                    clearMeasureAndQuizTimers={clearMeasureAndQuizTimers}
                    playNoteWithVisual={playNoteWithVisual}
                    playLessonDemo={(seq, durs) => playLessonDemo(seq, durs)}
                    measureLevel={measureLevel}
                    setMeasureLevel={setMeasureLevel}
                    measureNotes={measureNotes}
                    setMeasureNotes={setMeasureNotes}
                    measureIdx={measureIdx}
                    setMeasureIdx={setMeasureIdx}
                    measureActive={measureActive}
                    setMeasureActive={setMeasureActive}
                    measuresDone={measuresDone}
                    examMode={examMode}
                    setExamMode={setExamMode}
                    level={level}
                    setLevel={setLevel}
                    intervalTier={intervalTier}
                    setIntervalTier={setIntervalTier}
                    intervalDescending={intervalDescending}
                    setIntervalDescending={setIntervalDescending}
                    chordTier={chordTier}
                    setChordTier={setChordTier}
                    dictationLevel={dictationLevel}
                    setDictationLevel={setDictationLevel}
                    dictationSeq={dictationSeq}
                    setDictationSeq={setDictationSeq}
                    dictationIdx={dictationIdx}
                    setDictationIdx={setDictationIdx}
                    quizActive={quizActive}
                    setQuizActive={setQuizActive}
                    quizTargetMidi={quizTargetMidi}
                    setQuizTargetMidi={setQuizTargetMidi}
                    quizTargetKey={quizTargetKey}
                    intervalQuestion={intervalQuestion}
                    setIntervalQuestion={setIntervalQuestion}
                    chordQuestion={chordQuestion}
                    setChordQuestion={setChordQuestion}
                    earPickedId={earPickedId}
                    setEarPickedId={setEarPickedId}
                    streak={streak}
                    bestStreak={bestStreak}
                    accuracy={accuracy}
                    quizFeedback={quizFeedback}
                    setQuizFeedback={setQuizFeedback}
                    nextIntervalQuestion={nextIntervalQuestion}
                    nextChordQuestion={nextChordQuestion}
                    playIntervalQuestionAudio={playIntervalQuestionAudio}
                    playChordQuestionAudio={playChordQuestionAudio}
                    playDictationAudio={playDictationAudio}
                    submitEarChoice={submitEarChoice}
                    examModesDone={examModesDone}
                  />
                </div>
              )}

              {/* =============================================================== */}
              {/* SECTION 3: INTERACTIVE 2-QUESTION MINI CONCEPT CHECK            */}
              {/* =============================================================== */}
              {showCheckSection && beginnerGuide && beginnerGuide.conceptCheck.length > 0 && (
                <ConceptCheckSection
                  lessonId={currentLesson.id}
                  conceptCheck={beginnerGuide.conceptCheck}
                  conceptAnswers={conceptAnswers}
                  onSelectAnswer={(ansKey, optionIdx, isCorrect, allRight) => {
                    setConceptAnswers((prev) => ({ ...prev, [ansKey]: optionIdx }));
                    if (!isCorrect) {
                      setWeakLessons((prev) =>
                        prev.includes(currentLesson.id) ? prev : [...prev, currentLesson.id]
                      );
                    } else if (allRight) {
                      setWeakLessons((prev) => prev.filter((id) => id !== currentLesson.id));
                    }
                  }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
