import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ACADEMIC_CURRICULUM, resolveBookUrl } from '../data/academicCurriculum';

function assertOk(condition: unknown, msg: string): void {
  if (!condition) throw new Error(`Assertion failed: ${msg}`);
}

function assertEqual<T>(actual: T, expected: T, msg: string): void {
  if (actual !== expected) {
    throw new Error(`Assertion failed (${msg}): expected ${String(expected)}, got ${String(actual)}`);
  }
}
import { SA11_TONES } from '../data/sa11Data';
import { ErrorBoundary } from './ErrorBoundary';
import { GrandStaffSVG, MusicStaffSVG } from './MusicStaffSVG';
import { ConceptCheckSection } from './note-reading/ConceptCheckSection';
import { RhythmTappingSection } from './note-reading/RhythmTappingSection';
import { LessonDemosSection } from './note-reading/LessonDemosSection';
import { ExamAndEarLabSection } from './note-reading/ExamAndEarLabSection';
import { EAR_CHORDS, EAR_INTERVALS } from './note-reading/noteReadingConfig';

export interface UiTestCase {
  name: string;
  run: () => void | Promise<void>;
}

export const UI_COMPONENT_TEST_CASES: UiTestCase[] = [
  {
    name: 'UI: MusicStaffSVG & GrandStaffSVG render clean SVG with zero NaN attributes',
    run: () => {
      const trebleHtml = renderToStaticMarkup(
        React.createElement(MusicStaffSVG, {
          midiSequence: [60, 62, 64, null, 65, 67],
          durations: [1, 1, 1, 1, 2, 2],
          clef: 'treble',
          keySignature: 'G',
          timeSignature: '4/4',
          showNoteNames: true,
        })
      );
      assertOk(trebleHtml.includes('<svg'), 'Treble MusicStaffSVG should emit <svg>');
      assertOk(!trebleHtml.includes('NaN'), 'Treble SVG must not contain NaN coordinates');

      const bassHtml = renderToStaticMarkup(
        React.createElement(MusicStaffSVG, {
          midiSequence: [53, 55, 57, 58, 60],
          clef: 'bass',
          keySignature: 'F',
          accidentalStyle: 'flat',
          showNoteNames: true,
        })
      );
      assertOk(bassHtml.includes('<svg'), 'Bass MusicStaffSVG should emit <svg>');
      assertOk(!bassHtml.includes('NaN'), 'Bass SVG must not contain NaN coordinates');

      const grandHtml = renderToStaticMarkup(
        React.createElement(GrandStaffSVG, {
          trebleMidis: [60, 64, 67],
          bassMidis: [53, 55, 60],
          keySignature: 'C',
          timeSignature: '4/4',
          caption: 'İki El Testi',
        })
      );
      assertOk(grandHtml.includes('<svg'), 'GrandStaffSVG should emit <svg>');
      assertOk(grandHtml.includes('İki El Testi'), 'GrandStaffSVG should render caption');
      assertOk(!grandHtml.includes('NaN'), 'GrandStaffSVG must not contain NaN coordinates');
    },
  },
  {
    name: 'UI: ErrorBoundary renders children cleanly',
    run: () => {
      const html = renderToStaticMarkup(
        <ErrorBoundary title="Hata">
          <div id="child-ok">SA-11 Ready</div>
        </ErrorBoundary>
      );
      assertOk(html.includes('SA-11 Ready'), 'ErrorBoundary should render child content');
    },
  },
  {
    name: 'UI: RhythmTappingSection renders pattern metadata, slots, and accuracy grade',
    run: () => {
      const pattern = {
        name: '4/4 Temel Yürüyüş',
        timeSig: '4/4',
        bpm: 80,
        beatOffsets: [0, 1, 2, 3],
        totalBeats: 4,
        labels: ['1', '2', '3', '4'],
      };
      const html = renderToStaticMarkup(
        React.createElement(RhythmTappingSection, {
          activeRhythm: pattern,
          rhythmChoices: [pattern],
          rhythmPatternIdx: 0,
          rhythmActive: true,
          rhythmTickBeat: 0,
          rhythmScores: [95, 100],
          rhythmLastGrade: { label: 'Mükemmel', deltaMs: 12, tone: 'ok' },
          onSelectPattern: () => undefined,
          onToggleActive: () => undefined,
          onTap: () => undefined,
        })
      );
      assertOk(html.includes('4/4 · 80 BPM'), 'RhythmTappingSection should show time signature and BPM');
      assertOk(html.includes('Vur! (Boşluk)'), 'RhythmTappingSection should render tap button when active');
      assertOk(html.includes('Mükemmel (+12 ms)'), 'RhythmTappingSection should render grade delta');
      assertOk(html.includes('İsabet: %98'), 'RhythmTappingSection should render average hit score');
    },
  },
  {
    name: 'UI: ConceptCheckSection renders questions and selected feedback',
    run: () => {
      const html = renderToStaticMarkup(
        React.createElement(ConceptCheckSection, {
          lessonId: 'test-lesson',
          conceptCheck: [
            {
              q: 'Orta Do hangi MIDI numarasıdır?',
              options: ['48', '60', '72'],
              correctIdx: 1,
              explanation: 'Orta Do (C4) MIDI 60 olarak tanımlanır.',
            },
          ],
          conceptAnswers: { 'test-lesson-q0': 1 },
          onSelectAnswer: () => undefined,
        })
      );
      assertOk(
        html.includes('Orta Do hangi MIDI numarasıdır?'),
        'ConceptCheckSection should render question'
      );
      assertOk(
        html.includes('Orta Do (C4) MIDI 60 olarak tanımlanır.'),
        'ConceptCheckSection should render explanation'
      );
    },
  },
  {
    name: 'UI: LessonDemosSection renders visual cards and rests staff for curriculum lessons',
    run: () => {
      const durationLesson = ACADEMIC_CURRICULUM.find((l) => l.kind === 'durations');
      if (!durationLesson) throw new Error('Curriculum must include durations lesson');
      const html = renderToStaticMarkup(
        React.createElement(LessonDemosSection, {
          currentLesson: durationLesson,
          isDemoPlaying: false,
          showNames: true,
          showFingerings: true,
          userPlayedMidis: [],
          grandActive: false,
          grandFinished: false,
          grandColIdx: 0,
          grandTotalCols: 0,
          onRunDemoAction: () => undefined,
          onPlayNoteWithVisual: () => undefined,
          onPlayChordWithVisual: () => undefined,
          onPlayLessonDemo: () => undefined,
          onPlayGrandStaffDemo: () => undefined,
          onToggleGrandActive: () => undefined,
        })
      );
      assertOk(html.includes('Portede Es (Sus) İşaretleri'), 'LessonDemosSection should render rests card');
      assertOk(!html.includes('NaN'), 'LessonDemosSection SVG must not contain NaN');
    },
  },
  {
    name: 'UI: ExamAndEarLabSection renders measure sight-reading and quiz modes',
    run: () => {
      const commonProps = {
        selectedTone: SA11_TONES[0],
        userPlayedMidis: [],
        showNames: true,
        setShowNames: () => undefined,
        show3DHint: true,
        setShow3DHint: () => undefined,
        isDemoPlaying: false,
        wrongKeyHint: null,
        earDirHint: null,
        setEarDirHint: () => undefined,
        clearMeasureAndQuizTimers: () => undefined,
        playNoteWithVisual: () => undefined,
        playLessonDemo: () => undefined,
        measureLevel: 'level1' as const,
        setMeasureLevel: () => undefined,
        measureNotes: [60, 62, 64, 65],
        setMeasureNotes: () => undefined,
        measureIdx: 0,
        setMeasureIdx: () => undefined,
        measureActive: false,
        setMeasureActive: () => undefined,
        measuresDone: 2,
        examMode: 'sight' as const,
        setExamMode: () => undefined,
        level: 'level1' as const,
        setLevel: () => undefined,
        intervalTier: 'beginner' as const,
        setIntervalTier: () => undefined,
        intervalDescending: false,
        setIntervalDescending: () => undefined,
        chordTier: 'basic' as const,
        setChordTier: () => undefined,
        dictationLevel: 'beginner' as const,
        setDictationLevel: () => undefined,
        dictationSeq: [60, 62, 64],
        setDictationIdx: () => undefined,
        setDictationSeq: () => undefined,
        dictationIdx: 0,
        quizActive: false,
        setQuizActive: () => undefined,
        quizTargetMidi: 60,
        setQuizTargetMidi: () => undefined,
        intervalQuestion: { root: 60, item: EAR_INTERVALS[0] },
        setIntervalQuestion: () => undefined,
        chordQuestion: { root: 60, item: EAR_CHORDS[0] },
        setChordQuestion: () => undefined,
        earPickedId: null,
        setEarPickedId: () => undefined,
        streak: 3,
        bestStreak: 5,
        accuracy: 92,
        quizFeedback: 'idle' as const,
        setQuizFeedback: () => undefined,
        nextIntervalQuestion: () => ({ root: 60, item: EAR_INTERVALS[0] }),
        nextChordQuestion: () => ({ root: 60, item: EAR_CHORDS[0] }),
        playIntervalQuestionAudio: () => undefined,
        playChordQuestionAudio: () => undefined,
        playDictationAudio: () => undefined,
        submitEarChoice: () => undefined,
      };

      const measureHtml = renderToStaticMarkup(
        React.createElement(ExamAndEarLabSection, { ...commonProps, lessonKind: 'measure' })
      );
      assertOk(measureHtml.includes('Tamamlanan Ölçü: 2'), 'Measure mode should show completed count');

      const quizHtml = renderToStaticMarkup(
        React.createElement(ExamAndEarLabSection, { ...commonProps, lessonKind: 'quiz' })
      );
      assertOk(quizHtml.includes('Gözle Deşifre'), 'Quiz mode should show Sight-Reading button');
      assertOk(quizHtml.includes('Melodik Dikte'), 'Quiz mode should show Dictation button');
      assertOk(quizHtml.includes('Seri: 3 (Rekor: 5)'), 'Quiz mode should show streak stats');
    },
  },
  {
    name: 'Config: resolveBookUrl supports default local ./books and external VITE_BOOKS_BASE_URL',
    run: () => {
      const prev = globalThis.__SA11_BOOKS_BASE_URL__;
      try {
        globalThis.__SA11_BOOKS_BASE_URL__ = undefined;
        assertEqual(resolveBookUrl('sample.pdf'), './books/sample.pdf', 'default local books base');

        globalThis.__SA11_BOOKS_BASE_URL__ = 'https://cdn.example.com/sa11-books/';
        assertEqual(
          resolveBookUrl('sample.pdf'),
          'https://cdn.example.com/sa11-books/sample.pdf',
          'external books CDN base'
        );
      } finally {
        globalThis.__SA11_BOOKS_BASE_URL__ = prev;
      }
    },
  },
];
