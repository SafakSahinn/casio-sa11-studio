// Günlük Çalışma Koçu: Kalıcı Günlük Süre Sayacı, Hazır Antrenman Rutinleri, Ritim Zamanlama Testi & 12-Kök İnteraktif Akor/Gam Sözlüğü

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SA11_TONES } from '../data/sa11Data';
import { audioEngine } from '../audio/audioEngine';
import { AccidentalStyle, formatStaffNoteLabel, MusicStaffSVG } from './MusicStaffSVG';
import { Activity, BookMarked, Clock, Flame, Play, Sparkles, Square, Target } from 'lucide-react';

export interface DailyStats {
  date: string;
  seconds: number;
  streakDays: number;
}

interface DailyCoachPanelProps {
  selectedToneCode: string;
  userPlayedMidis: number[];
  dailyStats: DailyStats;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onStartTimer: () => void;
  activePracticeKey: string | null;
  progressMap: Record<string, number>;
  onStartCustomPractice: (key: string, seq: number[], label: string, toneCode?: string) => void;
  onPreviewNote: (midi: number | null) => void;
}

const ROOTS: Array<{ label: string; midi: number; preferFlat: boolean }> = [
  { label: 'Do (C)', midi: 60, preferFlat: false },
  { label: 'Re♭ (D♭)', midi: 61, preferFlat: true },
  { label: 'Re (D)', midi: 62, preferFlat: false },
  { label: 'Mi♭ (E♭)', midi: 63, preferFlat: true },
  { label: 'Mi (E)', midi: 64, preferFlat: false },
  { label: 'Fa (F)', midi: 65, preferFlat: true },
  { label: 'Fa♯ (F♯)', midi: 66, preferFlat: false },
  { label: 'Sol (G)', midi: 67, preferFlat: false },
  { label: 'La♭ (A♭)', midi: 68, preferFlat: true },
  { label: 'La (A)', midi: 69, preferFlat: false },
  { label: 'Si♭ (B♭)', midi: 70, preferFlat: true },
  { label: 'Si (B)', midi: 71, preferFlat: false },
];

type FormulaKey =
  | 'maj_chord'
  | 'min_chord'
  | 'dim_chord'
  | 'aug_chord'
  | 'sus4_chord'
  | 'maj7_chord'
  | 'dom7_chord'
  | 'min7_chord'
  | 'maj_scale'
  | 'min_scale'
  | 'harm_minor'
  | 'mel_minor'
  | 'pentatonic'
  | 'min_pentatonic'
  | 'blues'
  | 'dorian'
  | 'phrygian'
  | 'lydian'
  | 'hicaz';

const FORMULAS: Record<
  FormulaKey,
  { label: string; desc: string; intervals: number[]; styleHint?: AccidentalStyle }
> = {
  maj_chord: {
    label: 'Majör Akor (Triad)',
    desc: 'Mutlu, parlak temel 3 sesli akor (1 – 3 – 5)',
    intervals: [0, 4, 7],
  },
  min_chord: {
    label: 'Minör Akor (Triad)',
    desc: 'Duygusal, hüzünlü temel 3 sesli akor (1 – ♭3 – 5)',
    intervals: [0, 3, 7],
    styleHint: 'flat',
  },
  dim_chord: {
    label: 'Eksik Akor (dim)',
    desc: 'Gergin, dramatik 3 sesli akor (1 – ♭3 – ♭5)',
    intervals: [0, 3, 6],
    styleHint: 'flat',
  },
  aug_chord: {
    label: 'Artık Akor (aug)',
    desc: 'Rüya gibi, asılı kalan simetrik akor (1 – 3 – ♯5)',
    intervals: [0, 4, 8],
    styleHint: 'sharp',
  },
  sus4_chord: {
    label: 'Sus4 Akor (4–3 Süspansiyon)',
    desc: '3’lü yerine 4’lü basıp tatlı gerilim kurar (1 – 4 – 5)',
    intervals: [0, 5, 7],
  },
  maj7_chord: {
    label: 'Maj7 Akor (4 Sesli)',
    desc: 'Caz ve lo-fi sıcaklığı (1 – 3 – 5 – 7)',
    intervals: [0, 4, 7, 11],
  },
  dom7_chord: {
    label: 'Dominant 7 (7 · Blues)',
    desc: 'Tritonlu güçlü çekim & blues rengi (1 – 3 – 5 – ♭7)',
    intervals: [0, 4, 7, 10],
    styleHint: 'flat',
  },
  min7_chord: {
    label: 'Minör 7 (m7 · Caz/R&B)',
    desc: 'Yumuşak caz & soul akoru (1 – ♭3 – 5 – ♭7)',
    intervals: [0, 3, 7, 10],
    styleHint: 'flat',
  },
  maj_scale: {
    label: 'Majör Gam (İyonya)',
    desc: 'Parlak 8 notalık temel dizi (T-T-Y-T-T-T-Y)',
    intervals: [0, 2, 4, 5, 7, 9, 11, 12],
  },
  min_scale: {
    label: 'Doğal Minör Gam (Aeolian)',
    desc: 'Klasik 8 notalık hüzünlü minör dizi',
    intervals: [0, 2, 3, 5, 7, 8, 10, 12],
    styleHint: 'flat',
  },
  harm_minor: {
    label: 'Armonik Minör Gam',
    desc: 'Tizleşmiş 7. yeden sesle dramatik 3 ys sıçrama',
    intervals: [0, 2, 3, 5, 7, 8, 11, 12],
    styleHint: 'mixed',
  },
  mel_minor: {
    label: 'Melodik Minör (Çıkış)',
    desc: 'Caz ve klasikte akıcı ♯6–♯7 çıkışı',
    intervals: [0, 2, 3, 5, 7, 9, 11, 12],
    styleHint: 'mixed',
  },
  pentatonic: {
    label: 'Majör Pentatonik (5 Nota)',
    desc: 'Doğaçlama solo için en uyumlu 5 nota',
    intervals: [0, 2, 4, 7, 9, 12],
  },
  min_pentatonic: {
    label: 'Minör Pentatonik (5 Nota)',
    desc: 'Rock, pop ve caz doğaçlama motoru',
    intervals: [0, 3, 5, 7, 10, 12],
    styleHint: 'flat',
  },
  blues: {
    label: 'Blues Gamı (6 Nota · ♭5)',
    desc: 'Blue Note (♭5) eklenmiş duygusal solo gamı',
    intervals: [0, 3, 5, 6, 7, 10, 12],
    styleHint: 'flat',
  },
  dorian: {
    label: 'Dorian Modu (Caz Minör)',
    desc: 'Doğal 6’lı parlak, modern caz/folk minörü',
    intervals: [0, 2, 3, 5, 7, 9, 10, 12],
    styleHint: 'flat',
  },
  phrygian: {
    label: 'Phrygian / Kürdi Modu',
    desc: '♭2 yarım sesle Flamenko ve Anadolu Kürdi rengi',
    intervals: [0, 1, 3, 5, 7, 8, 10, 12],
    styleHint: 'flat',
  },
  lydian: {
    label: 'Lydian Modu (Sinematik ♯4)',
    desc: 'Rüya gibi film müziği parlaklığı (♯4)',
    intervals: [0, 2, 4, 6, 7, 9, 11, 12],
    styleHint: 'sharp',
  },
  hicaz: {
    label: 'Hicaz Makamı Dizisi (12-TET)',
    desc: 'Karakteristik [1, 3, 1, 2] Türk müziği köprüsü',
    intervals: [0, 1, 4, 5, 7, 8, 10, 12],
    styleHint: 'mixed',
  },
};

const PRACTICE_ROUTINES = [
  {
    id: 'routine-beginner',
    title: '🌱 10 Dk · Başlangıç Isınma Rutini',
    level: 'Başlangıç',
    desc: '5 parmak güçlendirme + Do–Re–Mi–Fa–Sol çıkışı ve inişi + Neşeye Övgü hazırlığı.',
    tone: '00',
    seq: [60, 62, 64, 65, 67, 65, 64, 62, 60, 64, 67, 64, 60],
  },
  {
    id: 'routine-hanon',
    title: '🎹 15 Dk · Hanon Parmak Çevikliği (Klasik Etüt)',
    level: 'Temel',
    desc: 'Konservatuvarlarda her gün çalınan ünlü Hanon No.1 parmak bağımsızlığı ve hız ısınması.',
    tone: '00',
    seq: [60, 64, 65, 67, 69, 67, 65, 64, 62, 65, 67, 69, 71, 69, 67, 65, 64],
  },
  {
    id: 'routine-arpeggio',
    title: '🏆 20 Dk · Akor Geçişi & Arpej Rutini (C – Am – F – G)',
    level: 'Orta',
    desc: 'Pop ve klasik müzikte en çok kullanılan 4 akorun (I–vi–IV–V) akıcı arpej egzersizi.',
    tone: '01',
    seq: [60, 64, 67, 69, 72, 76, 65, 69, 72, 67, 71, 74, 72],
  },
];

export const DailyCoachPanel: React.FC<DailyCoachPanelProps> = ({
  selectedToneCode,
  userPlayedMidis,
  dailyStats,
  timerRunning,
  onToggleTimer,
  onStartTimer,
  activePracticeKey,
  progressMap,
  onStartCustomPractice,
  onPreviewNote,
}) => {
  // Interactive Chord & Scale Dictionary (12 Roots × 19 Formulas)
  const [rootMidi, setRootMidi] = useState<number>(60);
  const [formulaKey, setFormulaKey] = useState<FormulaKey>('maj_chord');
  const [playingPreviewId, setPlayingPreviewId] = useState<string | null>(null);

  // Rhythm Timing Trainer
  const [rhythmOn, setRhythmOn] = useState(false);
  const [rhythmBpm, setRhythmBpm] = useState(80);
  const [rhythmBeat, setRhythmBeat] = useState(0);
  const [timingMsg, setTimingMsg] = useState<string>(
    'Metronomu başlatın ve her vuruşta klavyeden herhangi bir tuşa (veya Boşluk tuşuna) basın.'
  );
  const [timingQuality, setTimingQuality] = useState<'idle' | 'ok' | 'warn'>('idle');
  const lastBeatTimeRef = useRef<number>(0);
  const prevPlayedSetRef = useRef<Set<number>>(new Set());
  const rhythmBpmRef = useRef<number>(rhythmBpm);
  rhythmBpmRef.current = rhythmBpm;
  const previewTimersRef = useRef<number[]>([]);
  const onPreviewNoteRef = useRef(onPreviewNote);
  onPreviewNoteRef.current = onPreviewNote;

  const clearPreviewTimers = () => {
    for (const id of previewTimersRef.current) {
      window.clearTimeout(id);
    }
    previewTimersRef.current = [];
    setPlayingPreviewId(null);
  };

  useEffect(() => {
    return () => {
      for (const id of previewTimersRef.current) window.clearTimeout(id);
      previewTimersRef.current = [];
      onPreviewNoteRef.current(null);
    };
  }, []);

  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );

  // Rhythm Trainer loop (uses audioEngine.playMetronomeTick with clean onended node disposal)
  useEffect(() => {
    if (!rhythmOn) {
      setRhythmBeat(0);
      prevPlayedSetRef.current = new Set();
      return;
    }
    let beat = 0;
    const beatMs = (60 / rhythmBpm) * 1000;
    audioEngine.playMetronomeTick(true);
    lastBeatTimeRef.current = performance.now();
    setRhythmBeat(1);

    const id = window.setInterval(() => {
      beat = (beat + 1) % 4;
      audioEngine.playMetronomeTick(beat === 0);
      lastBeatTimeRef.current = performance.now();
      setRhythmBeat(beat + 1);
    }, beatMs);
    return () => window.clearInterval(id);
  }, [rhythmOn, rhythmBpm]);

  const evaluateTapTiming = () => {
    if (!rhythmOn || lastBeatTimeRef.current === 0) return;
    const beatMs = (60 / rhythmBpmRef.current) * 1000;
    const elapsed = performance.now() - lastBeatTimeRef.current;
    const distToPrev = elapsed;
    const distToNext = Math.abs(beatMs - elapsed);
    const errMs = Math.min(distToPrev, distToNext);
    const isEarly = distToNext < distToPrev;

    if (errMs <= 55) {
      setTimingQuality('ok');
      setTimingMsg(`Mükemmel Ritim! (±${Math.round(errMs)} ms — tam vuruşta)`);
    } else if (errMs <= 125) {
      setTimingQuality('ok');
      setTimingMsg(`İyi! (${isEarly ? 'Hafif erken' : 'Hafif geç'}: ${Math.round(errMs)} ms)`);
    } else {
      setTimingQuality('warn');
      setTimingMsg(
        `${isEarly ? 'Biraz erken' : 'Biraz geç'} bastınız (${Math.round(errMs)} ms). Metronomu dinleyip tekrar deneyin.`
      );
    }
  };

  // Keep latest tap evaluator in a ref for both piano-key and Spacebar listeners
  const evaluateTapRef = useRef(evaluateTapTiming);
  evaluateTapRef.current = evaluateTapTiming;

  // Detect any newly pressed piano key during Rhythm Trainer
  useEffect(() => {
    const prevSet = prevPlayedSetRef.current;
    const newlyPressed = userPlayedMidis.filter((m) => !prevSet.has(m));
    prevPlayedSetRef.current = new Set(userPlayedMidis);
    if (rhythmOn && newlyPressed.length > 0) {
      evaluateTapRef.current();
    }
  }, [userPlayedMidis, rhythmOn]);

  // Allow Spacebar tap in Rhythm Trainer (capture-phase prevents page scroll)
  useEffect(() => {
    if (!rhythmOn) return;
    const onKey = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement | null;
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT')) return;
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        if (!e.repeat) evaluateTapRef.current();
      }
    };
    const blockSpaceScroll = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement | null;
      if (tgt && (tgt.tagName === 'INPUT' || tgt.tagName === 'TEXTAREA' || tgt.tagName === 'SELECT')) return;
      if (e.code === 'Space' || e.key === ' ') e.preventDefault();
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('keypress', blockSpaceScroll, true);
    window.addEventListener('keyup', blockSpaceScroll, true);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('keypress', blockSpaceScroll, true);
      window.removeEventListener('keyup', blockSpaceScroll, true);
    };
  }, [rhythmOn]);

  // Compute chord / scale MIDI notes strictly inside Casio SA-11 range (53..84)
  const rootMeta = useMemo(() => ROOTS.find((r) => r.midi === rootMidi) ?? ROOTS[0], [rootMidi]);

  const formulaNotes = useMemo(() => {
    const f = FORMULAS[formulaKey];
    return f.intervals.map((iv) => rootMidi + iv).filter((m) => m >= 53 && m <= 84);
  }, [rootMidi, formulaKey]);

  const dictAccidentalStyle: AccidentalStyle = useMemo(() => {
    const hint = FORMULAS[formulaKey].styleHint;
    if (hint === 'mixed') return 'mixed';
    if (rootMeta.preferFlat) return 'flat';
    if (hint) return hint;
    return 'sharp';
  }, [rootMeta, formulaKey]);

  const dictPracticeKey = `dict-${rootMidi}-${formulaKey}`;
  const dictCompleted = activePracticeKey === dictPracticeKey ? (progressMap[dictPracticeKey] ?? 0) : 0;

  const playArpeggio = (notes: number[], previewId: string, toneCode?: string) => {
    if (playingPreviewId === previewId) {
      clearPreviewTimers();
      onPreviewNote(null);
      return;
    }
    clearPreviewTimers();
    const toneObj = toneCode ? (SA11_TONES.find((t) => t.code === toneCode) ?? selectedTone) : selectedTone;
    setPlayingPreviewId(previewId);
    notes.forEach((m, i) => {
      const startId = window.setTimeout(() => {
        audioEngine.playShortNote(m, toneObj, 360);
        onPreviewNote(m);
        const clearId = window.setTimeout(() => onPreviewNote(null), 220);
        previewTimersRef.current.push(clearId);
      }, i * 260);
      previewTimersRef.current.push(startId);
    });
    const endId = window.setTimeout(
      () => {
        previewTimersRef.current = [];
        setPlayingPreviewId(null);
        onPreviewNote(null);
      },
      notes.length * 260 + 260
    );
    previewTimersRef.current.push(endId);
  };

  const playTogether = (notes: number[]) => {
    clearPreviewTimers();
    onPreviewNote(null);
    audioEngine.playChord(notes.slice(0, 4), selectedTone, 700);
  };

  const mins = Math.floor(dailyStats.seconds / 60);
  const secs = dailyStats.seconds % 60;
  const goalPct = Math.min(100, Math.round((dailyStats.seconds / (15 * 60)) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Row: Persistent Daily Goal Timer + Rhythm Timing Trainer */}
      <div className="grid-2">
        {/* Daily Practice Goal Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title">
              <Clock size={16} color="var(--accent)" /> Günlük Çalışma Sayacı
            </span>
            <span className={`chip ${dailyStats.streakDays > 0 ? 'ok' : ''} mono`}>
              <Flame size={13} /> {dailyStats.streakDays} Gün Seri
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div
                className="mono"
                style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-h)', lineHeight: 1.1 }}
              >
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                Günlük Hedef: 15:00 (%{goalPct}) {timerRunning ? '· Sekme değiştirsen de sayar!' : ''}
              </div>
            </div>
            <button className={`btn ${timerRunning ? 'btn-danger' : 'btn-primary'}`} onClick={onToggleTimer}>
              {timerRunning ? (
                <>
                  <Square size={14} /> Duraklat
                </>
              ) : (
                <>
                  <Play size={14} /> Çalışmayı Başlat
                </>
              )}
            </button>
          </div>

          <div
            style={{
              width: '100%',
              height: 8,
              borderRadius: 99,
              background: 'var(--border-strong)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${goalPct}%`,
                height: '100%',
                background: 'var(--ok)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        {/* Rhythm Timing Accuracy Trainer */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title">
              <Activity size={16} color="var(--accent)" /> Ritim & Vuruş Zamanlama Testi
            </span>
            <span className="chip mono">{rhythmBpm} BPM</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${rhythmOn ? 'btn-danger' : 'btn-primary'}`}
              onClick={(e) => {
                e.currentTarget.blur();
                setRhythmOn((v) => !v);
              }}
            >
              {rhythmOn ? (
                <>
                  <Square size={12} /> Durdur
                </>
              ) : (
                <>
                  <Play size={12} /> Başlat
                </>
              )}
            </button>
            <input
              type="range"
              min={55}
              max={130}
              step={5}
              value={rhythmBpm}
              onChange={(e) => setRhythmBpm(Number(e.target.value))}
              aria-label="Ritim hızı (BPM)"
              style={{ width: 96 }}
            />
            <div style={{ display: 'flex', gap: 5 }}>
              {[1, 2, 3, 4].map((b) => (
                <span
                  key={b}
                  className="mono"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11.5,
                    fontWeight: 700,
                    background:
                      rhythmBeat === b ? (b === 1 ? 'var(--danger)' : 'var(--accent)') : 'var(--side)',
                    color: rhythmBeat === b ? '#fff' : 'var(--muted)',
                  }}
                >
                  {b}
                </span>
              ))}
            </div>
            <button className="btn btn-sm" disabled={!rhythmOn} onClick={evaluateTapTiming}>
              <Target size={13} /> Vuruş Test Et
            </button>
          </div>

          <div
            style={{
              padding: '8px 11px',
              borderRadius: 8,
              fontSize: 12.5,
              fontWeight: 600,
              background:
                timingQuality === 'ok'
                  ? 'var(--ok-soft)'
                  : timingQuality === 'warn'
                    ? 'var(--warn-soft)'
                    : 'var(--side)',
              color:
                timingQuality === 'ok'
                  ? 'var(--ok)'
                  : timingQuality === 'warn'
                    ? 'var(--warn)'
                    : 'var(--muted)',
            }}
          >
            {timingMsg}
          </div>
        </div>
      </div>

      {/* Middle Row: 3 Curated Daily Practice Routines */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">
            <Sparkles size={16} color="var(--accent)" /> Hazır Günlük Antrenman Rutinleri
          </span>
          <span className="card-sub">Her gün 10–20 dakika parmak tekniği ve akıcılık çalışması</span>
        </div>
        <div className="grid-3">
          {PRACTICE_ROUTINES.map((rt) => {
            const isThisPlaying = playingPreviewId === rt.id;
            return (
              <div
                key={rt.id}
                style={{
                  padding: 14,
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                  background: 'var(--panel)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span className="chip accent">{rt.level}</span>
                    <span className="chip mono">{rt.seq.length} Nota</span>
                  </div>
                  <div style={{ fontWeight: 750, fontSize: 14, color: 'var(--text-h)' }}>{rt.title}</div>
                  <p style={{ fontSize: 12.2, color: 'var(--muted)', marginTop: 4 }}>{rt.desc}</p>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    className={`btn btn-sm ${isThisPlaying ? 'btn-danger' : ''}`}
                    onClick={() => playArpeggio(rt.seq, rt.id, rt.tone)}
                  >
                    {isThisPlaying ? (
                      <>
                        <Square size={12} /> Durdur
                      </>
                    ) : (
                      <>
                        <Play size={12} /> Dinle
                      </>
                    )}
                  </button>
                  <button
                    className="btn btn-sm btn-primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      clearPreviewTimers();
                      onPreviewNote(null);
                      onStartTimer();
                      onStartCustomPractice(rt.id, rt.seq, rt.title, rt.tone);
                    }}
                  >
                    <Sparkles size={12} /> 3D Klavyede Çalış
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: 12-Root × 19-Formula Interactive Chord & Scale Dictionary with Live Staff */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card-header" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
          <div>
            <div className="card-title">
              <BookMarked size={16} color="var(--accent)" /> İnteraktif Akor & Gam Sözlüğü (12 Kök × 19
              Formül)
            </div>
            <div className="card-sub">
              Kök nota ve akor/gam/makam türünü seçin — gerçek bemol/diyezle dizekte görün, dinleyin ve canlı
              çalışın.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${playingPreviewId === 'dict' ? 'btn-danger' : ''}`}
              onClick={() => playArpeggio(formulaNotes, 'dict')}
            >
              {playingPreviewId === 'dict' ? (
                <>
                  <Square size={13} /> Durdur
                </>
              ) : (
                <>
                  <Play size={13} /> Sırayla Çal (Arpej)
                </>
              )}
            </button>
            {formulaNotes.length <= 4 && (
              <button className="btn btn-sm btn-ok" onClick={() => playTogether(formulaNotes)}>
                <Play size={13} /> Birlikte Çal (Akor)
              </button>
            )}
            <button
              className="btn btn-sm btn-primary"
              onClick={() => {
                clearPreviewTimers();
                onPreviewNote(null);
                onStartTimer();
                onStartCustomPractice(
                  dictPracticeKey,
                  formulaNotes,
                  `${rootMeta.label} ${FORMULAS[formulaKey].label}`
                );
              }}
            >
              <Sparkles size={13} /> 3D Klavyede Pratik Yap
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {ROOTS.map((r) => (
              <button
                key={r.midi}
                className={`btn btn-sm ${rootMidi === r.midi ? 'btn-primary' : ''}`}
                style={{ padding: '4px 8px', fontSize: 11.8 }}
                onClick={() => setRootMidi(r.midi)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <select
            className="select"
            aria-label="Akor veya dizi formülü seç"
            style={{ width: 265, maxWidth: '100%' }}
            value={formulaKey}
            onChange={(e) => setFormulaKey(e.target.value as FormulaKey)}
          >
            {(Object.keys(FORMULAS) as FormulaKey[]).map((k) => (
              <option key={k} value={k}>
                {FORMULAS[k].label}
              </option>
            ))}
          </select>

          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{FORMULAS[formulaKey].desc}</span>
        </div>

        <MusicStaffSVG
          midiSequence={formulaNotes}
          accidentalStyle={dictAccidentalStyle}
          currentIndex={
            activePracticeKey === dictPracticeKey && dictCompleted < formulaNotes.length ? dictCompleted : -1
          }
          completedCount={dictCompleted}
          livePlayedMidi={userPlayedMidis[0] ?? null}
          showNoteNames={true}
          compact={true}
          onNoteClick={(m) => {
            clearPreviewTimers();
            audioEngine.playShortNote(m, selectedTone, 400);
            onPreviewNote(m);
            const cid = window.setTimeout(() => onPreviewNote(null), 400);
            previewTimersRef.current.push(cid);
          }}
        />

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {formulaNotes.map((m, i) => {
            const lbl = formatStaffNoteLabel(m, dictAccidentalStyle);
            const isDone = activePracticeKey === dictPracticeKey && i < dictCompleted;
            return (
              <span key={`${m}-${i}`} className={`chip ${isDone ? 'ok' : 'accent'} mono`}>
                {lbl.solfege} ({lbl.note})
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
