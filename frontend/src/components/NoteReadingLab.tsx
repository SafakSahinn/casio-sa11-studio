// Sıfırdan Akademik Müzik & Nota Okuma Akademisi
// 18 Aşamalı Yüksek Mühendis Düzeyi Anlatım + Formül Kutuları + Canlı Metronom + 4 PDF Akademik Kütüphane

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import {
  ACADEMIC_BOOKS,
  ACADEMIC_CURRICULUM,
  VisualDemoCard,
} from '../data/academicCurriculum';
import { audioEngine } from '../audio/audioEngine';
import { MusicStaffSVG } from './MusicStaffSVG';
import {
  BookOpen,
  CheckCircle2,
  Ear,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Flame,
  Gauge,
  GraduationCap,
  Play,
  RefreshCw,
  RotateCcw,
  Sigma,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';

interface NoteReadingLabProps {
  selectedToneCode: string;
  userPlayedMidis: number[];
  progressMap: Record<string, number>;
  onUpdateStepProgress: (key: string, step: number) => void;
  onPreviewNote: (midi: number | null) => void;
  onSetSightTarget: (midi: number | null) => void;
}

type QuizLevel = 'level1' | 'level2' | 'level3' | 'level4';

const QUIZ_POOLS: Record<QuizLevel, { label: string; desc: string; midis: number[] }> = {
  level1: {
    label: 'Seviye 1 · Orta Do–Sol (5 Tuş)',
    desc: 'C4, D4, E4, F4, G4 — İlk kez nota okuyanlar için',
    midis: [60, 62, 64, 65, 67],
  },
  level2: {
    label: 'Seviye 2 · 1 Oktav Doğal (C4–C5)',
    desc: 'Do4 ile Do5 arasındaki tüm beyaz tuşlar',
    midis: [60, 62, 64, 65, 67, 69, 71, 72],
  },
  level3: {
    label: 'Seviye 3 · Tüm SA-11 Beyaz Tuşlar',
    desc: 'Ek çizgili kalın (F3–B3) ve ince (D5–C6) notalar dahil',
    midis: SA11_KEYS.filter((k) => !k.isBlack).map((k) => k.midi),
  },
  level4: {
    label: 'Seviye 4 · Diyezler Dahil (♯)',
    desc: 'Siyah tuşlar (C♯, D♯, F♯, G♯, A♯) dahil tam okuma',
    midis: SA11_KEYS.filter((k) => k.midi >= 60 && k.midi <= 77).map((k) => k.midi),
  },
};

const NOTE_DURATIONS = [
  { symbol: '𝅝', name: 'Birlik Nota', beats: '4 Vuruş', desc: 'İçi boş, sapsız (1–2–3–4).', durationMs: 1600 },
  { symbol: '𝅗𝅥', name: 'İkilik Nota', beats: '2 Vuruş', desc: 'İçi boş, saplı (1–2).', durationMs: 800 },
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
  const ctx = audioEngine.ensureContext();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(accent ? 1200 : 820, now);
  g.gain.setValueAtTime(accent ? 0.24 : 0.14, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

export const NoteReadingLab: React.FC<NoteReadingLabProps> = ({
  selectedToneCode,
  userPlayedMidis,
  progressMap,
  onUpdateStepProgress,
  onPreviewNote,
  onSetSightTarget,
}) => {
  const [viewMode, setViewMode] = useState<'course' | 'library'>('course');
  const [selectedStepId, setSelectedStepId] = useState<string>(ACADEMIC_CURRICULUM[0].id);
  const [showNames, setShowNames] = useState<boolean>(true);
  const [show3DHint, setShow3DHint] = useState<boolean>(true);
  const [isDrilling, setIsDrilling] = useState<boolean>(false);

  // Live Metronome
  const [metroOn, setMetroOn] = useState(false);
  const [metroBpm, setMetroBpm] = useState(76);
  const [metroBeat, setMetroBeat] = useState(0);

  // Step 17: 4-Note Measure Sight-Reading
  const [measureLevel, setMeasureLevel] = useState<QuizLevel>('level1');
  const [measureNotes, setMeasureNotes] = useState<number[]>(() => generateMeasure(QUIZ_POOLS.level1.midis));
  const [measureIdx, setMeasureIdx] = useState(0);
  const [measureActive, setMeasureActive] = useState(false);
  const [measuresDone, setMeasuresDone] = useState(0);

  // Step 18: Exam & Ear Training
  const [examMode, setExamMode] = useState<'sight' | 'ear'>('sight');
  const [level, setLevel] = useState<QuizLevel>('level1');
  const [quizActive, setQuizActive] = useState(false);
  const [quizTargetMidi, setQuizTargetMidi] = useState<number>(60);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');

  const lastCheckedRef = useRef<number | null>(null);
  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );

  const currentLesson = useMemo(
    () => ACADEMIC_CURRICULUM.find((l) => l.id === selectedStepId) ?? ACADEMIC_CURRICULUM[0],
    [selectedStepId]
  );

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

  const isStepDrillKind =
    currentLesson.kind === 'basics' || currentLesson.kind === 'guided' || currentLesson.kind === 'durations';
  const drillStep = progressMap[currentLesson.id] ?? 0;
  const drillFinished = isStepDrillKind && drillStep >= currentLesson.midis.length;
  const currentDrillTarget =
    isDrilling && isStepDrillKind && drillStep < currentLesson.midis.length
      ? currentLesson.midis[drillStep]
      : null;

  // Sync blue 3D keyboard hint target
  useEffect(() => {
    if (viewMode !== 'course') {
      onSetSightTarget(null);
      return;
    }
    if (currentLesson.kind === 'quiz') {
      onSetSightTarget(quizActive && show3DHint && examMode === 'sight' ? quizTargetMidi : null);
    } else if (currentLesson.kind === 'measure') {
      const mTarget = measureActive && measureIdx < measureNotes.length ? measureNotes[measureIdx] : null;
      onSetSightTarget(mTarget !== null && show3DHint ? mTarget : null);
    } else {
      onSetSightTarget(currentDrillTarget !== null && show3DHint ? currentDrillTarget : null);
    }
    return () => onSetSightTarget(null);
  }, [viewMode, currentLesson.kind, quizActive, show3DHint, examMode, quizTargetMidi, measureActive, measureIdx, measureNotes, currentDrillTarget]);

  // Auto-play sound on new Ear Training target
  useEffect(() => {
    if (viewMode === 'course' && currentLesson.kind === 'quiz' && quizActive && examMode === 'ear') {
      audioEngine.playShortNote(quizTargetMidi, selectedTone, 550);
    }
  }, [viewMode, quizTargetMidi, quizActive, examMode, currentLesson.kind]);

  // Evaluate user key presses
  useEffect(() => {
    if (viewMode !== 'course' || userPlayedMidis.length === 0) {
      lastCheckedRef.current = null;
      return;
    }
    const played = userPlayedMidis[0];
    if (lastCheckedRef.current === played) return;

    if (isStepDrillKind) {
      if (!isDrilling || currentDrillTarget === null) return;
      if (played === currentDrillTarget) {
        lastCheckedRef.current = played;
        onUpdateStepProgress(currentLesson.id, drillStep + 1);
      }
      return;
    }

    if (currentLesson.kind === 'measure') {
      if (!measureActive || measureIdx >= measureNotes.length) return;
      if (played === measureNotes[measureIdx]) {
        lastCheckedRef.current = played;
        const nextIdx = measureIdx + 1;
        setMeasureIdx(nextIdx);
        if (nextIdx >= measureNotes.length) {
          const nextDone = measuresDone + 1;
          setMeasuresDone(nextDone);
          if (nextDone >= 3) onUpdateStepProgress('read-9-measure', 1);
          window.setTimeout(() => {
            setMeasureNotes(generateMeasure(QUIZ_POOLS[measureLevel].midis));
            setMeasureIdx(0);
          }, 380);
        }
      }
      return;
    }

    if (!quizActive) return;
    lastCheckedRef.current = played;
    if (played === quizTargetMidi) {
      setQuizFeedback('ok');
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        if (next >= 5) onUpdateStepProgress('read-10-quiz', 1);
        return next;
      });
      const pool = QUIZ_POOLS[level].midis;
      window.setTimeout(() => {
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
    quizTargetMidi,
    level,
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

  const playNoteWithVisual = (midi: number, durationMs = 420) => {
    audioEngine.playShortNote(midi, selectedTone, durationMs);
    onPreviewNote(midi);
    window.setTimeout(() => onPreviewNote(null), durationMs);
  };

  const runDemoAction = (action: NonNullable<VisualDemoCard['demoAction']>) => {
    const ctx = audioEngine.ensureContext();
    const now = ctx.currentTime;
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
      src.start(now);
    } else if (action === 'pitch_hl') {
      playNoteWithVisual(53, 450);
      window.setTimeout(() => playNoteWithVisual(77, 450), 550);
    } else if (action === 'dur_sl') {
      playNoteWithVisual(60, 140);
      window.setTimeout(() => playNoteWithVisual(60, 1100), 340);
    } else if (action === 'dyn_pf') {
      audioEngine.noteOn(60, selectedTone, 0.14);
      window.setTimeout(() => audioEngine.noteOff(60), 420);
      window.setTimeout(() => {
        audioEngine.noteOn(60, selectedTone, 0.85);
        window.setTimeout(() => audioEngine.noteOff(60), 480);
      }, 550);
    } else if (action === 'timbre_cmp') {
      audioEngine.playShortNote(60, SA11_TONES[0], 420);
      window.setTimeout(() => audioEngine.playShortNote(60, SA11_TONES[23], 420), 520);
      window.setTimeout(() => audioEngine.playShortNote(60, SA11_TONES[6], 480), 1040);
    }
  };

  const playLessonDemo = (midis: number[], durs?: Array<4 | 2 | 1 | 0.5>) => {
    let accMs = 0;
    const beatMs = Math.round((60 / metroBpm) * 1000);
    midis.forEach((m, i) => {
      const noteDur = Math.round((durs?.[i] ?? 1) * beatMs * 0.85);
      const startAt = accMs;
      window.setTimeout(() => playNoteWithVisual(m, Math.max(150, noteDur)), startAt);
      accMs += Math.round((durs?.[i] ?? 1) * beatMs);
    });
  };

  const curIdx = ACADEMIC_CURRICULUM.findIndex((l) => l.id === currentLesson.id);
  const nextLesson = curIdx >= 0 && curIdx + 1 < ACADEMIC_CURRICULUM.length ? ACADEMIC_CURRICULUM[curIdx + 1] : null;
  const accuracy = correctCount + wrongCount > 0 ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 100;
  const quizTargetKey = SA11_KEYS.find((k) => k.midi === quizTargetMidi);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top Bar: Course vs Academic PDF Library + Live Metronome */}
      <div
        className="card"
        style={{
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${viewMode === 'course' ? 'btn-primary' : ''}`}
            onClick={() => setViewMode('course')}
          >
            <GraduationCap size={14} /> 18 Adımlı Akademik Müfredat
          </button>
          <button
            className={`btn btn-sm ${viewMode === 'library' ? 'btn-primary' : ''}`}
            onClick={() => setViewMode('library')}
          >
            <BookOpen size={14} /> Akademik Kaynak Kütüphanesi ({ACADEMIC_BOOKS.length} PDF Kitap)
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${metroOn ? 'btn-danger' : ''}`}
            onClick={() => setMetroOn((v) => !v)}
          >
            {metroOn ? <><Square size={12} /> Metronom Durdur</> : <><Gauge size={13} /> Metronom</>}
          </button>
          <input
            type="range"
            min={50}
            max={140}
            step={2}
            value={metroBpm}
            onChange={(e) => setMetroBpm(Number(e.target.value))}
            style={{ width: 92 }}
          />
          <span className="chip mono">{metroBpm} BPM</span>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1, 2, 3, 4].map((b) => (
              <span
                key={b}
                className="mono"
                style={{
                  width: 21,
                  height: 21,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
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
          <span className="chip ok mono">
            {completedSteps}/{ACADEMIC_CURRICULUM.length} (%{Math.round((completedSteps / ACADEMIC_CURRICULUM.length) * 100)})
          </span>
        </div>
      </div>

      {/* VIEW 1: ACADEMIC PDF LIBRARY */}
      {viewMode === 'library' ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h2 style={{ fontSize: 19, fontWeight: 800, color: 'var(--text-h)' }}>
              Akademik Kaynak Kütüphanesi (Açık Lisanslı & Kamu Malı PDF Ders Kitapları)
            </h2>
            <p style={{ color: 'var(--muted)', marginTop: 4, fontSize: 13.2 }}>
              Bu 4 temel başvuru kitabı proje klasörüne (<span className="mono">docs/books/</span>) ve canlı siteye entegre edilmiştir.
              Özellikle <strong>Dave Benson — Music: A Mathematical Offering</strong> mühendislik ve akustik yaklaşımı için birincil kaynaktır.
            </p>
          </div>

          <div className="grid-2">
            {ACADEMIC_BOOKS.map((book) => (
              <div
                key={book.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--panel)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span className="chip accent">{book.badge}</span>
                    <span className="chip ok" style={{ fontSize: 10.5 }}>PDF Hazır</span>
                  </div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, color: 'var(--text-h)' }}>{book.title}</h3>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--accent)', marginTop: 2 }}>{book.author}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2 }}>{book.license}</div>
                  <p style={{ fontSize: 13, color: 'var(--text)', marginTop: 8 }}>{book.description}</p>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                  <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>Odak: <strong>{book.focus}</strong></span>
                  <a
                    className="btn btn-sm btn-primary"
                    href={`./books/${book.filename}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FileText size={13} /> PDF Aç / İndir <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* VIEW 2: 18-STEP DEEP ACADEMIC CURRICULUM */
        <div className="grid-asymmetric">
          {/* Left Column: 18-Step 4-Phase Roadmap */}
          <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10, height: 'fit-content' }}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <span className="card-title">Akademik Müfredat ({ACADEMIC_CURRICULUM.length} Adım)</span>
              <span className="chip ok mono">{completedSteps}/{ACADEMIC_CURRICULUM.length}</span>
            </div>

            <div style={{ width: '100%', height: 7, borderRadius: 99, background: '#eae9e5', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${Math.round((completedSteps / ACADEMIC_CURRICULUM.length) * 100)}%`,
                  height: '100%',
                  background: 'var(--ok)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 580, overflowY: 'auto', paddingRight: 2 }}>
              {ACADEMIC_CURRICULUM.map((step, idx) => {
                const isSel = step.id === currentLesson.id;
                const p = progressMap[step.id] ?? 0;
                const isDone =
                  step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
                const showPhase = idx === 0 || ACADEMIC_CURRICULUM[idx - 1].phase !== step.phase;
                return (
                  <React.Fragment key={step.id}>
                    {showPhase && (
                      <div
                        style={{
                          fontSize: 10.8,
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          letterSpacing: 0.45,
                          color: 'var(--accent)',
                          padding: idx === 0 ? '2px 4px' : '10px 4px 2px',
                        }}
                      >
                        {step.phase}
                      </div>
                    )}
                    <div
                      onClick={() => {
                        setSelectedStepId(step.id);
                        setIsDrilling(false);
                        setMeasureActive(false);
                        setQuizActive(false);
                        setQuizFeedback('idle');
                      }}
                      style={{
                        padding: '9px 11px',
                        borderRadius: 8,
                        border: `1px solid ${isSel ? 'var(--accent)' : 'var(--border)'}`,
                        background: isSel ? 'var(--active-bg)' : '#fff',
                        cursor: 'pointer',
                        transition: 'all 0.14s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                        <span className="chip" style={{ fontSize: 10.5 }}>{step.badge}</span>
                        {isDone ? (
                          <span className="chip ok mono">✓ Tamam</span>
                        ) : p > 0 && step.kind !== 'quiz' && step.kind !== 'measure' ? (
                          <span className="chip accent mono">{p}/{step.midis.length}</span>
                        ) : null}
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-h)' }}>{step.title}</div>
                      <div style={{ fontSize: 11.6, color: 'var(--muted)' }}>{step.subtitle}</div>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Right Column: Deep Engineering & Academic Lesson Content */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                <span className="chip accent">Adım {currentLesson.stepNo} / {ACADEMIC_CURRICULUM.length}</span>
                <span className="chip ok">{currentLesson.phase}</span>
                <span className="chip">{currentLesson.badge}</span>
              </div>
              <h2 style={{ fontSize: 21, fontWeight: 800, color: 'var(--text-h)', letterSpacing: '-0.3px' }}>
                {currentLesson.title}
              </h2>
              <p style={{ color: 'var(--text)', marginTop: 6, fontSize: 14 }}>{currentLesson.intro}</p>
              <div
                style={{
                  marginTop: 8,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 11.8,
                  color: 'var(--accent)',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
                onClick={() => setViewMode('library')}
                title="Akademik PDF Kütüphanesini Aç"
              >
                <BookOpen size={13} /> Kaynak: {currentLesson.bookRef}
              </div>
            </div>

            {/* Deep Theory Multi-Paragraph Section */}
            <div style={{ background: 'var(--panel)', borderRadius: 10, padding: 16, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--text-h)' }}>
                Akademik & Mühendislik Derinliği
              </div>
              {currentLesson.deepTheory.map((para, i) => (
                <p key={i} style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.68 }}>
                  {para}
                </p>
              ))}
            </div>

            {/* Mathematical / Acoustic Formula Box */}
            {currentLesson.formulaBox && (
              <div
                style={{
                  background: '#f4f6ff',
                  border: '1px solid rgba(61, 90, 254, 0.24)',
                  borderRadius: 10,
                  padding: '13px 16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: 'var(--accent)', marginBottom: 6 }}>
                  <Sigma size={14} /> {currentLesson.formulaBox.title}
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'var(--text-h)',
                    background: '#ffffff',
                    padding: '8px 12px',
                    borderRadius: 7,
                    border: '1px solid rgba(61, 90, 254, 0.16)',
                    overflowX: 'auto',
                  }}
                >
                  {currentLesson.formulaBox.equation}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text)', marginTop: 6 }}>
                  {currentLesson.formulaBox.explanation}
                </div>
              </div>
            )}

            {/* Key Takeaways */}
            <div style={{ background: 'var(--side)', borderRadius: 10, padding: 13, border: '1px solid var(--border)' }}>
              <div style={{ fontWeight: 700, fontSize: 12.8, marginBottom: 6, color: 'var(--text-h)' }}>
                Özet Kurallar
              </div>
              <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 }}>
                {currentLesson.rules.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            {/* Interactive Acoustic & Visual Demo Cards */}
            {currentLesson.visualCards && currentLesson.visualCards.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
                {currentLesson.visualCards.map((vc, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (vc.demoAction) runDemoAction(vc.demoAction);
                      else if (vc.midi) playNoteWithVisual(vc.midi, 480);
                    }}
                    style={{
                      textAlign: 'center',
                      padding: '11px 9px',
                      borderRadius: 10,
                      border: '1px solid var(--border)',
                      background: '#fff',
                      cursor: vc.demoAction || vc.midi ? 'pointer' : 'default',
                      transition: 'all 0.14s ease',
                    }}
                  >
                    <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)', lineHeight: 1.2 }}>{vc.big}</div>
                    <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--text-h)', marginTop: 4 }}>{vc.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{vc.sub}</div>
                  </button>
                ))}
              </div>
            )}

            {/* Step 16 Note Durations Reference */}
            {currentLesson.kind === 'durations' && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 8 }}>
                {NOTE_DURATIONS.map((item) => (
                  <div
                    key={item.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      padding: '9px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'var(--panel)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <div
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: 8,
                          background: '#fff',
                          border: '1px solid var(--border)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 22,
                          color: 'var(--accent)',
                          flexShrink: 0,
                        }}
                      >
                        {item.symbol}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 12.8, color: 'var(--text-h)' }}>{item.name}</div>
                        <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>{item.beats}</div>
                        <div style={{ fontSize: 11.2, color: 'var(--muted)' }}>{item.desc}</div>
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

            {/* STEPS 1–16: Interactive Practice */}
            {isStepDrillKind && (
              <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-h)' }}>
                      {currentLesson.kind === 'basics' ? 'Klavye Uygulaması' : 'Porte Üzerinde Uygulama'}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{currentLesson.drillTitle}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {currentLesson.kind !== 'basics' && (
                      <button className="btn btn-sm" onClick={() => setShowNames((v) => !v)}>
                        {showNames ? <Eye size={13} /> : <EyeOff size={13} />}
                        {showNames ? 'Adlar Açık' : 'Adlar Gizli'}
                      </button>
                    )}
                    <button className="btn btn-sm" onClick={() => setShow3DHint((v) => !v)}>
                      {show3DHint ? '3D İpucu Açık' : '3D İpucu Kapalı'}
                    </button>
                    <button className="btn btn-sm" onClick={() => playLessonDemo(currentLesson.midis, currentLesson.durations)}>
                      <Play size={13} /> Dinle
                    </button>
                    <button
                      className={`btn btn-sm ${isDrilling ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() => {
                        if (drillFinished) onUpdateStepProgress(currentLesson.id, 0);
                        setIsDrilling((v) => !v);
                      }}
                    >
                      <Sparkles size={13} />
                      {isDrilling
                        ? 'Durdur'
                        : drillStep > 0 && !drillFinished
                        ? `Devam Et (${drillStep}/${currentLesson.midis.length})`
                        : 'Klavyede Uygula'}
                    </button>
                  </div>
                </div>

                {currentLesson.kind === 'basics' ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {currentLesson.midis.map((midi, idx) => {
                      const k = SA11_KEYS.find((x) => x.midi === midi);
                      const isDone = idx < drillStep;
                      const isCurrent = isDrilling && idx === drillStep;
                      return (
                        <div
                          key={`${midi}-${idx}`}
                          onClick={() => playNoteWithVisual(midi)}
                          style={{
                            minWidth: 74,
                            padding: '10px 12px',
                            borderRadius: 10,
                            textAlign: 'center',
                            cursor: 'pointer',
                            border: `2px solid ${isDone ? 'var(--ok)' : isCurrent ? 'var(--accent)' : 'var(--border)'}`,
                            background: isDone ? 'var(--ok-soft)' : isCurrent ? 'var(--accent-soft)' : 'var(--panel)',
                          }}
                        >
                          <div style={{ fontWeight: 800, fontSize: 16, color: isCurrent ? 'var(--accent)' : isDone ? 'var(--ok)' : 'var(--text-h)' }}>
                            {k?.solfege.replace(/\d/, '')}
                          </div>
                          <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>{k?.note}</div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <MusicStaffSVG
                    midiSequence={currentLesson.midis}
                    durations={currentLesson.durations}
                    currentIndex={isDrilling && !drillFinished ? drillStep : -1}
                    completedCount={drillStep}
                    livePlayedMidi={userPlayedMidis[0] ?? null}
                    showNoteNames={showNames}
                    onNoteClick={(midi) => playNoteWithVisual(midi)}
                  />
                )}

                {drillFinished && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: '10px 14px',
                      borderRadius: 8,
                      background: 'var(--ok-soft)',
                      color: 'var(--ok)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: 8,
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <CheckCircle2 size={16} /> Tebrikler! Adım {currentLesson.stepNo} başarıyla tamamlandı.
                    </span>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn btn-sm"
                        onClick={() => {
                          onUpdateStepProgress(currentLesson.id, 0);
                          setIsDrilling(true);
                        }}
                      >
                        <RotateCcw size={12} /> Tekrar Et
                      </button>
                      {nextLesson && (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() => {
                            setSelectedStepId(nextLesson.id);
                            setIsDrilling(
                              nextLesson.kind === 'basics' ||
                                nextLesson.kind === 'guided' ||
                                nextLesson.kind === 'durations'
                            );
                            setMeasureActive(nextLesson.kind === 'measure');
                            setQuizActive(nextLesson.kind === 'quiz');
                          }}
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
              <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      className="select"
                      style={{ width: 255 }}
                      value={measureLevel}
                      onChange={(e) => {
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
                      onClick={() => setMeasureActive((v) => !v)}
                    >
                      <Sparkles size={13} /> {measureActive ? 'Durdur' : 'Ölçü Deşifresini Başlat'}
                    </button>
                    <button className="btn btn-sm" onClick={() => setShowNames((v) => !v)}>
                      {showNames ? <Eye size={13} /> : <EyeOff size={13} />}
                      {showNames ? 'Adlar Açık' : 'Adlar Gizli'}
                    </button>
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setMeasureNotes(generateMeasure(QUIZ_POOLS[measureLevel].midis));
                        setMeasureIdx(0);
                      }}
                    >
                      <RefreshCw size={13} /> Yeni Ölçü
                    </button>
                    <button className="btn btn-sm" onClick={() => playLessonDemo(measureNotes)}>
                      <Play size={13} /> Dinle
                    </button>
                  </div>
                  <span className="chip ok mono">Tamamlanan Ölçü: {measuresDone}</span>
                </div>

                <MusicStaffSVG
                  midiSequence={measureNotes}
                  currentIndex={measureActive ? measureIdx : -1}
                  completedCount={measureIdx}
                  livePlayedMidi={userPlayedMidis[0] ?? null}
                  showNoteNames={showNames}
                  onNoteClick={(m) => playNoteWithVisual(m)}
                />
              </div>
            )}

            {/* STEP 18: Sight-Reading Exam + Ear Training */}
            {currentLesson.kind === 'quiz' && (
              <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                  <button
                    className={`btn btn-sm ${examMode === 'sight' ? 'btn-primary' : ''}`}
                    onClick={() => {
                      setExamMode('sight');
                      setQuizFeedback('idle');
                    }}
                  >
                    <Eye size={13} /> Gözle Deşifre (Porteden Oku)
                  </button>
                  <button
                    className={`btn btn-sm ${examMode === 'ear' ? 'btn-primary' : ''}`}
                    onClick={() => {
                      setExamMode('ear');
                      setQuizFeedback('idle');
                      if (quizActive) audioEngine.playShortNote(quizTargetMidi, selectedTone, 550);
                    }}
                  >
                    <Ear size={13} /> Kulak Eğitimi (Duy & Bul)
                  </button>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      className="select"
                      style={{ width: 255 }}
                      value={level}
                      onChange={(e) => {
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

                    <button
                      className={`btn btn-sm ${quizActive ? 'btn-danger' : 'btn-primary'}`}
                      onClick={() => {
                        if (!quizActive) {
                          const nextM = pickNextRandom(QUIZ_POOLS[level].midis, null);
                          setQuizTargetMidi(nextM);
                          setQuizFeedback('idle');
                          if (examMode === 'ear') audioEngine.playShortNote(nextM, selectedTone, 550);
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

                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        const nextM = pickNextRandom(QUIZ_POOLS[level].midis, quizTargetMidi);
                        setQuizTargetMidi(nextM);
                        setQuizFeedback('idle');
                        if (examMode === 'ear') audioEngine.playShortNote(nextM, selectedTone, 550);
                      }}
                    >
                      <RefreshCw size={13} /> Yeni Nota
                    </button>

                    <button className="btn btn-sm btn-ok" onClick={() => audioEngine.playShortNote(quizTargetMidi, selectedTone, 550)}>
                      <Volume2 size={13} /> Sesi Tekrar Çal
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className="chip ok mono"><Flame size={13} /> Seri: {streak} (Rekor: {bestStreak})</span>
                    <span className="chip mono">Doğruluk: %{accuracy}</span>
                  </div>
                </div>

                {examMode === 'ear' && quizFeedback !== 'ok' ? (
                  <div
                    style={{
                      height: 146,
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
                    <Ear size={28} color="var(--accent)" />
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>Kulak Eğitimi Aktif — Sesi Dinleyin ve Doğru Tuşa Basın</div>
                    <div style={{ fontSize: 12.2, color: 'var(--muted)' }}>
                      Doğru tuşu bulduğunuzda nota portede açılacaktır.
                    </div>
                  </div>
                ) : (
                  <MusicStaffSVG
                    midiSequence={[quizTargetMidi]}
                    currentIndex={0}
                    completedCount={quizFeedback === 'ok' ? 1 : 0}
                    livePlayedMidi={userPlayedMidis[0] ?? null}
                    showNoteNames={show3DHint || quizFeedback === 'ok'}
                    onNoteClick={(m) => playNoteWithVisual(m)}
                  />
                )}

                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{QUIZ_POOLS[level].desc}</span>
                  {quizFeedback === 'ok' && (
                    <span className="chip ok" style={{ fontWeight: 700 }}>
                      <CheckCircle2 size={14} /> Doğru! {quizTargetKey?.note} ({quizTargetKey?.solfege})
                    </span>
                  )}
                  {quizFeedback === 'wrong' && (
                    <span className="chip danger" style={{ fontWeight: 700 }}>
                      Yanlış tuş — tekrar deneyin {examMode === 'sight' && show3DHint && quizTargetKey ? `(Hedef: ${quizTargetKey.solfege})` : ''}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
