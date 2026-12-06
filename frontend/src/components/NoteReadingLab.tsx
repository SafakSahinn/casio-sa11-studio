// Sıfırdan Müzik Akademisi & Nota Okuma Atölyesi
// Real conservatory-style progressive curriculum (Units 1–8: Do-Re-Mi -> 5-Finger -> Full Octave -> Rhythm -> Accidentals -> Bass -> Scales -> Chords)
// with fingerings on live Treble Clef staff, built-in visual/audio Metronome, Sight-Reading Trainer & Notation Reference.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AcademyUnit, MUSIC_ACADEMY_UNITS, SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import { audioEngine } from '../audio/audioEngine';
import { MusicStaffSVG } from './MusicStaffSVG';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  GraduationCap,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Timer,
  Volume2,
} from 'lucide-react';

interface NoteReadingLabProps {
  selectedToneCode: string;
  userPlayedMidis: number[];
  progressMap: Record<string, number>;
  onSelectTone: (code: string) => void;
  onUpdateUnitProgress: (unitId: string, step: number) => void;
  onPreviewNote: (midi: number | null) => void;
  onSetSightTarget: (midi: number | null) => void;
}

type LabMode = 'academy' | 'quiz' | 'reference';
type QuizLevel = 'unit' | 'level1' | 'level2' | 'level3' | 'level4';

const STATIC_QUIZ_POOLS: Record<Exclude<QuizLevel, 'unit'>, { label: string; desc: string; midis: number[] }> = {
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
  { symbol: '𝅝', name: 'Birlik Nota', beats: '4 Vuruş', desc: 'Ölçü boyunca 4 tam sayım (1-2-3-4) basılı tutulur.', durationMs: 1600 },
  { symbol: '𝅗𝅥', name: 'İkilik Nota', beats: '2 Vuruş', desc: '2 tam sayım (1-2) boyunca uzar.', durationMs: 800 },
  { symbol: '♩', name: 'Dörtlük Nota', beats: '1 Vuruş', desc: 'Temel nabız (metronom tıkı) kadar sürer.', durationMs: 400 },
  { symbol: '♪', name: 'Sekizlik Nota', beats: '½ Vuruş', desc: 'Bir vuruşta iki hızlı nota çalınır.', durationMs: 200 },
  { symbol: '𝄽', name: 'Dörtlük Sus (Es)', beats: '1 Vuruş Sessiz', desc: 'Nota çalınmaz; 1 vuruş boyunca sessizlik verilir.', durationMs: 0 },
];

function pickNextRandom(pool: number[], prev: number | null): number {
  const candidates = pool.length > 1 ? pool.filter((m) => m !== prev) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function playMetronomeClick(accent: boolean): void {
  const ctx = audioEngine.ensureContext();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(accent ? 1280 : 880, now);
  gain.gain.setValueAtTime(accent ? 0.24 : 0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

export const NoteReadingLab: React.FC<NoteReadingLabProps> = ({
  selectedToneCode,
  userPlayedMidis,
  progressMap,
  onSelectTone,
  onUpdateUnitProgress,
  onPreviewNote,
  onSetSightTarget,
}) => {
  const [labMode, setLabMode] = useState<LabMode>('academy');

  // --- Academy State ---
  const [selectedUnitIdx, setSelectedUnitIdx] = useState<number>(0);
  const [unitPracticing, setUnitPracticing] = useState<boolean>(true);
  const [showStaffLabels, setShowStaffLabels] = useState<boolean>(true);
  const [isUnitPreviewing, setIsUnitPreviewing] = useState<boolean>(false);
  const unitPreviewTimersRef = useRef<number[]>([]);

  // --- Built-in Metronome State ---
  const [metroOn, setMetroOn] = useState<boolean>(false);
  const [metroBpm, setMetroBpm] = useState<number>(72);
  const [metroBeat, setMetroBeat] = useState<number>(0);

  // --- Sight-Reading Quiz State ---
  const [level, setLevel] = useState<QuizLevel>('unit');
  const [quizActive, setQuizActive] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [targetMidi, setTargetMidi] = useState<number>(60);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [wrongCount, setWrongCount] = useState<number>(0);
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');

  // --- Reference Guide State ---
  const [guideStaffMode, setGuideStaffMode] = useState<'lines' | 'spaces' | 'ledgers'>('lines');

  const lastUnitMatchedRef = useRef<number | null>(null);
  const lastQuizCheckedRef = useRef<number | null>(null);

  const activeUnit: AcademyUnit = MUSIC_ACADEMY_UNITS[selectedUnitIdx] ?? MUSIC_ACADEMY_UNITS[0];
  const activeUnitStep = progressMap[activeUnit.id] ?? 0;
  const activeUnitDone = activeUnitStep >= activeUnit.practiceMidi.length;
  const beatsPerBar = activeUnit.timeSignature === '3/4' ? 3 : 4;

  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );

  const completedUnitsCount = useMemo(
    () => MUSIC_ACADEMY_UNITS.filter((u) => (progressMap[u.id] ?? 0) >= u.practiceMidi.length).length,
    [progressMap]
  );

  const activeQuizPool = useMemo(() => {
    if (level === 'unit') {
      return {
        label: `Ünite ${activeUnit.unitNumber} Notaları (${activeUnit.title})`,
        desc: `Sadece Ünite ${activeUnit.unitNumber} içinde öğrendiğiniz notaları test eder.`,
        midis: activeUnit.quizPool,
      };
    }
    return STATIC_QUIZ_POOLS[level];
  }, [level, activeUnit]);

  const stopUnitPreview = () => {
    unitPreviewTimersRef.current.forEach((id) => window.clearTimeout(id));
    unitPreviewTimersRef.current = [];
    setIsUnitPreviewing(false);
    onPreviewNote(null);
  };

  useEffect(() => {
    return () => {
      unitPreviewTimersRef.current.forEach((id) => window.clearTimeout(id));
      unitPreviewTimersRef.current = [];
      onPreviewNote(null);
      onSetSightTarget(null);
    };
  }, []);

  // Metronome interval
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
      beat = (beat + 1) % beatsPerBar;
      playMetronomeClick(beat === 0);
      setMetroBeat(beat + 1);
    }, ms);
    return () => window.clearInterval(id);
  }, [metroOn, metroBpm, beatsPerBar]);

  // Sync 3D keyboard blue target highlight
  useEffect(() => {
    if (labMode === 'academy' && unitPracticing && !activeUnitDone) {
      onSetSightTarget(activeUnit.practiceMidi[activeUnitStep] ?? null);
    } else if (labMode === 'quiz' && quizActive && showHint) {
      onSetSightTarget(targetMidi);
    } else {
      onSetSightTarget(null);
    }
  }, [labMode, unitPracticing, activeUnitDone, activeUnit, activeUnitStep, quizActive, showHint, targetMidi]);

  // Advance active Conservatory Academy Unit step when user plays the target note
  useEffect(() => {
    if (labMode !== 'academy' || !unitPracticing || activeUnitDone) {
      lastUnitMatchedRef.current = null;
      return;
    }
    const expectedMidi = activeUnit.practiceMidi[activeUnitStep];
    if (expectedMidi === undefined) return;

    if (userPlayedMidis.includes(expectedMidi)) {
      if (lastUnitMatchedRef.current !== expectedMidi) {
        lastUnitMatchedRef.current = expectedMidi;
        onUpdateUnitProgress(activeUnit.id, activeUnitStep + 1);
      }
    } else if (lastUnitMatchedRef.current !== null && !userPlayedMidis.includes(lastUnitMatchedRef.current)) {
      lastUnitMatchedRef.current = null;
    }
  }, [userPlayedMidis, labMode, unitPracticing, activeUnitDone, activeUnit, activeUnitStep]);

  // Evaluate Sight-Reading Quiz key press
  useEffect(() => {
    if (labMode !== 'quiz' || !quizActive) {
      lastQuizCheckedRef.current = null;
      return;
    }
    if (userPlayedMidis.length === 0) {
      lastQuizCheckedRef.current = null;
      return;
    }
    const played = userPlayedMidis[0];
    if (lastQuizCheckedRef.current === played) return;
    lastQuizCheckedRef.current = played;

    if (played === targetMidi) {
      setFeedback('ok');
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      const pool = activeQuizPool.midis;
      window.setTimeout(() => {
        setTargetMidi((prev) => pickNextRandom(pool, prev));
        setFeedback('idle');
      }, 340);
    } else {
      setFeedback('wrong');
      setWrongCount((w) => w + 1);
      setStreak(0);
    }
  }, [userPlayedMidis, labMode, quizActive, targetMidi, activeQuizPool]);

  const selectUnit = (idx: number) => {
    stopUnitPreview();
    setMetroOn(false);
    setSelectedUnitIdx(idx);
    const u = MUSIC_ACADEMY_UNITS[idx];
    if (u) {
      setMetroBpm(u.bpm);
      onSelectTone(u.recommendedToneCode);
      setUnitPracticing(true);
      lastUnitMatchedRef.current = null;
    }
  };

  const playUnitDemo = () => {
    stopUnitPreview();
    setIsUnitPreviewing(true);
    const t = SA11_TONES.find((x) => x.code === activeUnit.recommendedToneCode) ?? selectedTone;
    const stepMs = Math.round((60 / metroBpm) * 1000 * 0.85);
    const noteMs = Math.max(180, Math.round(stepMs * 0.82));

    activeUnit.practiceMidi.forEach((midi, idx) => {
      const sId = window.setTimeout(() => {
        audioEngine.playShortNote(midi, t, noteMs);
        onPreviewNote(midi);
      }, idx * stepMs);
      const cId = window.setTimeout(() => onPreviewNote(null), idx * stepMs + noteMs);
      unitPreviewTimersRef.current.push(sId, cId);
    });
    const endId = window.setTimeout(() => {
      setIsUnitPreviewing(false);
      onPreviewNote(null);
    }, activeUnit.practiceMidi.length * stepMs + 100);
    unitPreviewTimersRef.current.push(endId);
  };

  const guideData = useMemo(() => {
    if (guideStaffMode === 'lines') {
      return {
        title: '5 Çizgideki Notalar (Alttan Üste: Mi – Sol – Si – Re – Fa)',
        subtitle: 'Sol anahtarında 5 yatay çizginin tam üzerine oturan notalar.',
        midis: [64, 67, 71, 74, 77],
      };
    }
    if (guideStaffMode === 'spaces') {
      return {
        title: '4 Aralıktaki Notalar (Alttan Üste: Fa – La – Do – Mi)',
        subtitle: 'Çizgiler arasındaki boşluklara oturan notalar (İngilizce "F-A-C-E" kelimesi).',
        midis: [65, 69, 72, 76],
      };
    }
    return {
      title: 'Ek Çizgili Notalar (Orta Do ve Uç Notalar)',
      subtitle: 'Dizeğin dışına taşan kalın (F3, A3, Orta Do C4) ve ince (A5, C6) notalar.',
      midis: [53, 57, 60, 62, 81, 84],
    };
  }, [guideStaffMode]);

  const targetKeyObj = SA11_KEYS.find((k) => k.midi === targetMidi);
  const accuracy = correctCount + wrongCount > 0 ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Internal Mode Switcher */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${labMode === 'academy' ? 'btn-primary' : ''}`}
            onClick={() => {
              stopUnitPreview();
              setLabMode('academy');
            }}
          >
            <GraduationCap size={14} /> Adım Adım Nota Eğitimi (Ünite 1–8)
          </button>
          <button
            className={`btn btn-sm ${labMode === 'quiz' ? 'btn-primary' : ''}`}
            onClick={() => {
              stopUnitPreview();
              setMetroOn(false);
              setLabMode('quiz');
            }}
          >
            <Sparkles size={14} /> Nota Okuma Sınavı (Dizekten Çal)
          </button>
          <button
            className={`btn btn-sm ${labMode === 'reference' ? 'btn-primary' : ''}`}
            onClick={() => {
              stopUnitPreview();
              setMetroOn(false);
              setLabMode('reference');
            }}
          >
            <BookOpen size={14} /> Porte & Süre Sözlüğü
          </button>
        </div>

        <span className="chip ok mono">
          Akademi İlerlemesi: {completedUnitsCount}/{MUSIC_ACADEMY_UNITS.length} Ünite
        </span>
      </div>

      {/* MODE 1: Structured Conservatory Academy (Units 1 -> 8) */}
      {labMode === 'academy' && (
        <div className="grid-asymmetric">
          {/* Left: 8-Unit Progressive Roadmap */}
          <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div className="card-header" style={{ marginBottom: 4 }}>
              <span className="card-title">Sıfırdan Yol Haritası</span>
              <span className="chip mono">{Math.round((completedUnitsCount / MUSIC_ACADEMY_UNITS.length) * 100)}%</span>
            </div>

            {/* Overall Progress Bar */}
            <div style={{ height: 7, borderRadius: 99, background: '#eae9e5', overflow: 'hidden', marginBottom: 4 }}>
              <div
                style={{
                  width: `${(completedUnitsCount / MUSIC_ACADEMY_UNITS.length) * 100}%`,
                  height: '100%',
                  background: 'var(--ok)',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 490, overflowY: 'auto' }}>
              {MUSIC_ACADEMY_UNITS.map((u, idx) => {
                const step = progressMap[u.id] ?? 0;
                const done = step >= u.practiceMidi.length;
                const isSel = idx === selectedUnitIdx;
                return (
                  <div
                    key={u.id}
                    onClick={() => selectUnit(idx)}
                    style={{
                      padding: '10px 11px',
                      borderRadius: 8,
                      border: `1.5px solid ${isSel ? 'var(--accent)' : done ? 'rgba(47,158,110,0.35)' : 'var(--border)'}`,
                      background: isSel ? 'var(--active-bg)' : done ? 'var(--ok-soft)' : '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                      <span className="mono" style={{ fontSize: 11, fontWeight: 700, color: isSel ? 'var(--accent)' : 'var(--muted)' }}>
                        ÜNİTE {u.unitNumber} · {u.timeSignature}
                      </span>
                      {done ? (
                        <span className="chip ok" style={{ fontSize: 10.5 }}>✓ Tamamlandı</span>
                      ) : step > 0 ? (
                        <span className="chip accent mono" style={{ fontSize: 10.5 }}>{step}/{u.practiceMidi.length}</span>
                      ) : (
                        <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>{u.practiceMidi.length} nota</span>
                      )}
                    </div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-h)' }}>{u.title}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{u.subtitle}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Active Unit Lesson, Metronome & Interactive Fingering Staff */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 5 }}>
                <span className="chip accent mono">ÜNİTE {activeUnit.unitNumber} / {MUSIC_ACADEMY_UNITS.length}</span>
                <span className="chip mono">Ölçü: {activeUnit.timeSignature}</span>
                <span className="chip mono">Önerilen Ton: #{activeUnit.recommendedToneCode}</span>
              </div>
              <h2 style={{ fontSize: 19.5, fontWeight: 800, color: 'var(--text-h)' }}>{activeUnit.title}</h2>
              <p style={{ fontSize: 13.2, color: 'var(--muted)', marginTop: 3 }}>{activeUnit.goal}</p>
            </div>

            {/* Concept Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
              {activeUnit.keyConcepts.map((c, i) => (
                <div
                  key={i}
                  style={{
                    background: 'var(--side)',
                    border: '1px solid var(--border)',
                    borderRadius: 9,
                    padding: '10px 12px',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--accent)', marginBottom: 3 }}>
                    {c.heading}
                  </div>
                  <div style={{ fontSize: 12.3, color: 'var(--text)' }}>{c.detail}</div>
                </div>
              ))}
            </div>

            {/* Built-in Metronome Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--panel)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  className={`btn btn-sm ${metroOn ? 'btn-danger' : ''}`}
                  onClick={() => setMetroOn((v) => !v)}
                >
                  <Timer size={13} /> {metroOn ? 'Metronomu Durdur' : 'Metronom Aç'}
                </button>
                <input
                  type="range"
                  min={50}
                  max={130}
                  value={metroBpm}
                  onChange={(e) => setMetroBpm(Number(e.target.value))}
                  style={{ width: 95 }}
                />
                <span className="chip mono">{metroBpm} BPM ({activeUnit.timeSignature})</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                {Array.from({ length: beatsPerBar }, (_, i) => i + 1).map((b) => (
                  <div
                    key={b}
                    className="mono"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 11.5,
                      fontWeight: 800,
                      border: '1.5px solid var(--border)',
                      background: metroBeat === b ? (b === 1 ? 'var(--danger)' : 'var(--accent)') : '#fff',
                      color: metroBeat === b ? '#fff' : 'var(--muted)',
                      transition: 'all 0.08s ease',
                    }}
                  >
                    {b}
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Fingering Staff Practice */}
            <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 14, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13.8, color: 'var(--text-h)' }}>
                    {activeUnit.practiceTitle}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    Üstteki sayılar <strong>parmak numarası (1–5)</strong>, mavi nota ise çalmanız gereken sıradaki tuştur.
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    className="btn btn-sm"
                    onClick={() => setShowStaffLabels((v) => !v)}
                  >
                    {showStaffLabels ? <Eye size={12} /> : <EyeOff size={12} />}
                    {showStaffLabels ? 'Adlar Açık' : 'Adlar Gizli'}
                  </button>

                  {isUnitPreviewing ? (
                    <button className="btn btn-sm btn-danger" onClick={stopUnitPreview}>
                      <Square size={12} /> Durdur
                    </button>
                  ) : (
                    <button className="btn btn-sm" onClick={playUnitDemo}>
                      <Play size={12} /> Örneği Dinle
                    </button>
                  )}

                  <button
                    className="btn btn-sm"
                    title="Ünite pratiğini sıfırla"
                    onClick={() => {
                      lastUnitMatchedRef.current = null;
                      onUpdateUnitProgress(activeUnit.id, 0);
                      setUnitPracticing(true);
                    }}
                  >
                    <RotateCcw size={12} /> Baştan
                  </button>
                </div>
              </div>

              <MusicStaffSVG
                midiSequence={activeUnit.practiceMidi}
                fingerings={activeUnit.practiceFingerings}
                currentIndex={!activeUnitDone ? activeUnitStep : -1}
                completedCount={activeUnitStep}
                livePlayedMidi={userPlayedMidis[0] ?? null}
                showNoteNames={showStaffLabels}
                onNoteClick={(midi) => audioEngine.playShortNote(midi, selectedTone, 380)}
              />

              {/* Next target prompt or Unit Completion banner */}
              {!activeUnitDone ? (
                <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                  {(() => {
                    const nextMidi = activeUnit.practiceMidi[activeUnitStep];
                    const nextKey = SA11_KEYS.find((k) => k.midi === nextMidi);
                    const nextFinger = activeUnit.practiceFingerings[activeUnitStep];
                    return (
                      <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="chip accent">
                          Sıradaki Tuş: <strong>{nextKey?.solfege} ({nextKey?.note})</strong>
                        </span>
                        {nextFinger && (
                          <span className="chip mono">{nextFinger}. Parmak</span>
                        )}
                      </div>
                    );
                  })()}
                  <span className="mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
                    İlerleme: {activeUnitStep} / {activeUnit.practiceMidi.length}
                  </span>
                </div>
              ) : (
                <div
                  style={{
                    marginTop: 12,
                    padding: '12px 14px',
                    borderRadius: 9,
                    background: 'var(--ok-soft)',
                    border: '1px solid rgba(47,158,110,0.28)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  <div style={{ color: 'var(--ok)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2 size={17} /> Tebrikler! Ünite {activeUnit.unitNumber} tamamlandı.
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        setLevel('unit');
                        setTargetMidi(pickNextRandom(activeUnit.quizPool, null));
                        setQuizActive(true);
                        setShowHint(false);
                        setFeedback('idle');
                        setLabMode('quiz');
                      }}
                    >
                      <Sparkles size={13} /> Ünite {activeUnit.unitNumber} Testini Çöz
                    </button>
                    {selectedUnitIdx < MUSIC_ACADEMY_UNITS.length - 1 && (
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => selectUnit(selectedUnitIdx + 1)}
                      >
                        Ünite {activeUnit.unitNumber + 1}’e Geç <ArrowRight size={13} />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: Interactive Sight-Reading Quiz */}
      {labMode === 'quiz' && (
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <div>
              <div className="card-title">
                <Sparkles size={16} color="var(--accent)" /> Canlı Nota Okuma Sınavı (Dizekten Çal)
              </div>
              <div className="card-sub">
                Portede görünen notayı okuyup gerçek Casio SA-11 (veya 3D) klavyenizden doğru tuşa basın.
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="chip ok mono">
                <Flame size={13} /> Seri: {streak} (Rekor: {bestStreak})
              </span>
              <span className="chip mono">Doğruluk: %{accuracy}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
            <select
              className="select"
              style={{ width: 300 }}
              value={level}
              onChange={(e) => {
                const nextLv = e.target.value as QuizLevel;
                setLevel(nextLv);
                const pool = nextLv === 'unit' ? activeUnit.quizPool : STATIC_QUIZ_POOLS[nextLv].midis;
                setTargetMidi(pickNextRandom(pool, null));
                setFeedback('idle');
              }}
            >
              <option value="unit">Ünite {activeUnit.unitNumber} Notaları ({activeUnit.title})</option>
              {(Object.keys(STATIC_QUIZ_POOLS) as Array<Exclude<QuizLevel, 'unit'>>).map((k) => (
                <option key={k} value={k}>{STATIC_QUIZ_POOLS[k].label}</option>
              ))}
            </select>

            <button
              className={`btn btn-sm ${quizActive ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => {
                if (!quizActive) {
                  setTargetMidi(pickNextRandom(activeQuizPool.midis, null));
                  setFeedback('idle');
                }
                setQuizActive(!quizActive);
              }}
            >
              {quizActive ? 'Sınavı Durdur' : 'Sınavı Başlat'}
            </button>

            <button
              className={`btn btn-sm ${showHint ? 'btn-ok' : ''}`}
              onClick={() => setShowHint((h) => !h)}
            >
              {showHint ? <Eye size={13} /> : <EyeOff size={13} />}
              {showHint ? 'İpucu Açık' : 'İpucu Kapalı'}
            </button>

            <button
              className="btn btn-sm"
              onClick={() => {
                setTargetMidi(pickNextRandom(activeQuizPool.midis, targetMidi));
                setFeedback('idle');
              }}
            >
              <RefreshCw size={13} /> Yeni Nota
            </button>

            <button
              className="btn btn-sm"
              onClick={() => audioEngine.playShortNote(targetMidi, selectedTone, 450)}
            >
              <Volume2 size={13} /> Sesi Dinle
            </button>
          </div>

          <MusicStaffSVG
            midiSequence={[targetMidi]}
            currentIndex={0}
            completedCount={feedback === 'ok' ? 1 : 0}
            livePlayedMidi={userPlayedMidis[0] ?? null}
            showNoteNames={showHint || feedback === 'ok'}
            onNoteClick={(m) => audioEngine.playShortNote(m, selectedTone, 420)}
          />

          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{activeQuizPool.desc}</span>
            {feedback === 'ok' && (
              <span className="chip ok" style={{ fontWeight: 700 }}>
                <CheckCircle2 size={14} /> Doğru! {targetKeyObj?.note} ({targetKeyObj?.solfege})
              </span>
            )}
            {feedback === 'wrong' && (
              <span className="chip danger" style={{ fontWeight: 700 }}>
                Yanlış tuş — tekrar deneyin {showHint && targetKeyObj ? `(Hedef: ${targetKeyObj.solfege} / ${targetKeyObj.note})` : ''}
              </span>
            )}
          </div>
        </div>
      )}

      {/* MODE 3: Interactive Staff & Rhythm Dictionary */}
      {labMode === 'reference' && (
        <div className="grid-2">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <span className="card-title">Porte (Dizek) & Sol Anahtarı Rehberi</span>
              <span className="chip accent">Tıkla & Dinle</span>
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button className={`btn btn-sm ${guideStaffMode === 'lines' ? 'btn-primary' : ''}`} onClick={() => setGuideStaffMode('lines')}>
                5 Çizgi (Mi-Sol-Si-Re-Fa)
              </button>
              <button className={`btn btn-sm ${guideStaffMode === 'spaces' ? 'btn-primary' : ''}`} onClick={() => setGuideStaffMode('spaces')}>
                4 Aralık (Fa-La-Do-Mi)
              </button>
              <button className={`btn btn-sm ${guideStaffMode === 'ledgers' ? 'btn-primary' : ''}`} onClick={() => setGuideStaffMode('ledgers')}>
                Ek Çizgiler (Orta Do)
              </button>
            </div>

            <div style={{ fontSize: 12.8, color: 'var(--muted)' }}>
              <strong style={{ color: 'var(--text-h)' }}>{guideData.title}</strong>
              <div>{guideData.subtitle}</div>
            </div>

            <MusicStaffSVG
              midiSequence={guideData.midis}
              showNoteNames={true}
              compact={true}
              onNoteClick={(midi) => {
                audioEngine.playShortNote(midi, selectedTone, 420);
                onPreviewNote(midi);
                window.setTimeout(() => onPreviewNote(null), 420);
              }}
            />
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <span className="card-title">Nota Süreleri & Vuruş Değerleri</span>
              <span className="chip">Ritim Temeli</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {NOTE_DURATIONS.map((item) => (
                <div
                  key={item.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--panel)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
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
                      }}
                    >
                      {item.symbol}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-h)' }}>
                        {item.name} <span className="chip mono" style={{ marginLeft: 4, fontSize: 10.5 }}>{item.beats}</span>
                      </div>
                      <div style={{ fontSize: 11.8, color: 'var(--muted)' }}>{item.desc}</div>
                    </div>
                  </div>
                  {item.durationMs > 0 && (
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        audioEngine.playShortNote(60, selectedTone, item.durationMs);
                        onPreviewNote(60);
                        window.setTimeout(() => onPreviewNote(null), item.durationMs);
                      }}
                    >
                      <Play size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
