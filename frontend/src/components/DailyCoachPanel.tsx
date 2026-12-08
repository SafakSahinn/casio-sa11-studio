// Günlük Çalışma Koçu: Günlük Süre Sayacı, Hazır Antrenman Rutinleri, Ritim Zamanlama Testi & İnteraktif Akor/Gam Sözlüğü

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import { audioEngine } from '../audio/audioEngine';
import { MusicStaffSVG } from './MusicStaffSVG';
import {
  Activity,
  BookMarked,
  Clock,
  Flame,
  Play,
  Sparkles,
  Square,
  Target,
} from 'lucide-react';

interface DailyCoachPanelProps {
  selectedToneCode: string;
  userPlayedMidis: number[];
  onStartCustomPractice: (key: string, seq: number[], label: string, toneCode?: string) => void;
  onPreviewNote: (midi: number | null) => void;
}

const DAILY_STORAGE_KEY = 'sa11_daily_practice_v1';

interface DailyStats {
  date: string;
  seconds: number;
  streakDays: number;
}

function getLocalDateStr(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateStr(d);
}

function loadDailyStats(): DailyStats {
  const today = getLocalDateStr();
  try {
    const raw = localStorage.getItem(DAILY_STORAGE_KEY);
    if (!raw) return { date: today, seconds: 0, streakDays: 1 };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { date: today, seconds: 0, streakDays: 1 };
    }
    const obj = parsed as Record<string, unknown>;
    const savedDate = typeof obj.date === 'string' ? obj.date : '';
    const savedSecs =
      typeof obj.seconds === 'number' && Number.isFinite(obj.seconds) && obj.seconds >= 0
        ? Math.floor(obj.seconds)
        : 0;
    const savedStreak =
      typeof obj.streakDays === 'number' && Number.isFinite(obj.streakDays) && obj.streakDays >= 1
        ? Math.floor(obj.streakDays)
        : 1;

    if (savedDate === today) {
      return { date: today, seconds: savedSecs, streakDays: savedStreak };
    }
    if (savedDate === getYesterdayStr()) {
      return { date: today, seconds: 0, streakDays: savedStreak + 1 };
    }
    return { date: today, seconds: 0, streakDays: 1 };
  } catch {
    return { date: today, seconds: 0, streakDays: 1 };
  }
}

const ROOTS: Array<{ label: string; midi: number }> = [
  { label: 'Do (C)', midi: 60 },
  { label: 'Re (D)', midi: 62 },
  { label: 'Mi (E)', midi: 64 },
  { label: 'Fa (F)', midi: 65 },
  { label: 'Sol (G)', midi: 67 },
  { label: 'La (A)', midi: 69 },
  { label: 'Si (B)', midi: 71 },
];

type FormulaKey = 'maj_chord' | 'min_chord' | 'maj7_chord' | 'maj_scale' | 'min_scale' | 'pentatonic';

const FORMULAS: Record<FormulaKey, { label: string; desc: string; intervals: number[] }> = {
  maj_chord:  { label: 'Majör Akor (Triad)', desc: 'Mutlu, parlak temel 3 sesli akor (1 – 3 – 5)', intervals: [0, 4, 7] },
  min_chord:  { label: 'Minör Akor (Triad)', desc: 'Duygusal, hüzünlü temel 3 sesli akor (1 – ♭3 – 5)', intervals: [0, 3, 7] },
  maj7_chord: { label: 'Maj7 Akor (4 Sesli)', desc: 'Caz ve yumuşak pop rengi (SA-11 4-nota polifonisine tam uyumlu!)', intervals: [0, 4, 7, 11] },
  maj_scale:  { label: 'Majör Gam (T-T-Y-T-T-T-Y)', desc: 'Klasik 8 notalık majör dizi', intervals: [0, 2, 4, 5, 7, 9, 11, 12] },
  min_scale:  { label: 'Doğal Minör Gam', desc: 'Klasik 8 notalık minör dizi', intervals: [0, 2, 3, 5, 7, 8, 10, 12] },
  pentatonic: { label: 'Majör Pentatonik (5 Nota)', desc: 'Doğaçlama solo çalmak için en kolay 5 notalık dizi', intervals: [0, 2, 4, 7, 9, 12] },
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

function playClick(accent: boolean) {
  const ctx = audioEngine.ensureContext();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(accent ? 1250 : 820, now);
  g.gain.setValueAtTime(accent ? 0.25 : 0.14, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
}

export const DailyCoachPanel: React.FC<DailyCoachPanelProps> = ({
  selectedToneCode,
  userPlayedMidis,
  onStartCustomPractice,
  onPreviewNote,
}) => {
  // 1. Daily Practice Timer (persisted per day)
  const [stats, setStats] = useState<DailyStats>(() => loadDailyStats());
  const [timerRunning, setTimerRunning] = useState(false);

  // 2. Interactive Chord & Scale Dictionary
  const [rootMidi, setRootMidi] = useState<number>(60);
  const [formulaKey, setFormulaKey] = useState<FormulaKey>('maj_chord');

  // 3. Rhythm Timing Trainer
  const [rhythmOn, setRhythmOn] = useState(false);
  const [rhythmBpm, setRhythmBpm] = useState(80);
  const [rhythmBeat, setRhythmBeat] = useState(0);
  const [timingMsg, setTimingMsg] = useState<string>('Metronomu başlatın ve her vuruşta klavyeden herhangi bir tuşa (veya Boşluk tuşuna) basın.');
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
  };

  useEffect(() => {
    return () => {
      clearPreviewTimers();
      onPreviewNoteRef.current(null);
    };
  }, []);

  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );

  // Daily timer tick (handles local midnight rollover accurately)
  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setStats((prev) => {
        const today = getLocalDateStr();
        const isSameDay = prev.date === today;
        const next: DailyStats = isSameDay
          ? { ...prev, seconds: prev.seconds + 1 }
          : {
              date: today,
              seconds: 1,
              streakDays: prev.date === getYesterdayStr() ? prev.streakDays + 1 : 1,
            };
        try { localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(next)); } catch {}
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  // Rhythm Trainer loop
  useEffect(() => {
    if (!rhythmOn) {
      setRhythmBeat(0);
      prevPlayedSetRef.current = new Set();
      return;
    }
    let beat = 0;
    const beatMs = (60 / rhythmBpm) * 1000;
    playClick(true);
    lastBeatTimeRef.current = performance.now();
    setRhythmBeat(1);

    const id = window.setInterval(() => {
      beat = (beat + 1) % 4;
      playClick(beat === 0);
      lastBeatTimeRef.current = performance.now();
      setRhythmBeat(beat + 1);
    }, beatMs);
    return () => window.clearInterval(id);
  }, [rhythmOn, rhythmBpm]);

  const evaluateTapTiming = () => {
    if (lastBeatTimeRef.current === 0) return;
    const beatMs = (60 / rhythmBpmRef.current) * 1000;
    const elapsed = performance.now() - lastBeatTimeRef.current;
    // Signed error relative to nearest beat
    const err = elapsed > beatMs / 2 ? elapsed - beatMs : elapsed;
    const absErr = Math.round(Math.abs(err));
    if (absErr <= 55) {
      setTimingQuality('ok');
      setTimingMsg(`🎯 Mükemmel Zamanlama! (±${absErr} ms)`);
    } else if (err < 0) {
      setTimingQuality('warn');
      setTimingMsg(`⏩ Biraz Erken (${absErr} ms erken) — vuruşu bekleyin`);
    } else {
      setTimingQuality('warn');
      setTimingMsg(`⏪ Biraz Geç (${absErr} ms geç) — tempoyu yakalayın`);
    }
  };

  // Trigger rhythm timing evaluation on rising-edge key press (supports legato & overlapping keys)
  useEffect(() => {
    const prevSet = prevPlayedSetRef.current;
    const newlyPressed = userPlayedMidis.filter((m) => !prevSet.has(m));
    prevPlayedSetRef.current = new Set(userPlayedMidis);
    if (!rhythmOn || newlyPressed.length === 0) return;
    evaluateTapTiming();
  }, [userPlayedMidis, rhythmOn]);

  // Spacebar tap shortcut for Rhythm Trainer (capture-phase preventDefault stops scrolling & stray button activation)
  useEffect(() => {
    if (!rhythmOn) return;
    const isEditable = (tgt: EventTarget | null) => {
      const el = tgt as HTMLElement | null;
      return (
        el instanceof HTMLInputElement ||
        el instanceof HTMLSelectElement ||
        el instanceof HTMLTextAreaElement ||
        Boolean(el?.isContentEditable)
      );
    };
    const onSpaceDown = (ev: KeyboardEvent) => {
      if (ev.code !== 'Space' && ev.key !== ' ') return;
      if (isEditable(ev.target)) return;
      ev.preventDefault();
      ev.stopPropagation();
      if (!ev.repeat) {
        evaluateTapTiming();
      }
    };
    const onSpaceSuppress = (ev: KeyboardEvent) => {
      if (ev.code !== 'Space' && ev.key !== ' ') return;
      if (isEditable(ev.target)) return;
      ev.preventDefault();
      ev.stopPropagation();
    };
    window.addEventListener('keydown', onSpaceDown, { capture: true });
    window.addEventListener('keypress', onSpaceSuppress, { capture: true });
    window.addEventListener('keyup', onSpaceSuppress, { capture: true });
    return () => {
      window.removeEventListener('keydown', onSpaceDown, { capture: true });
      window.removeEventListener('keypress', onSpaceSuppress, { capture: true });
      window.removeEventListener('keyup', onSpaceSuppress, { capture: true });
    };
  }, [rhythmOn]);

  // Compute chord / scale MIDI notes strictly inside Casio SA-11 range (53..84)
  const formulaNotes = useMemo(() => {
    const f = FORMULAS[formulaKey];
    return f.intervals
      .map((iv) => rootMidi + iv)
      .filter((m) => m >= 53 && m <= 84);
  }, [rootMidi, formulaKey]);

  const playArpeggio = (notes: number[]) => {
    clearPreviewTimers();
    notes.forEach((m, i) => {
      const startId = window.setTimeout(() => {
        audioEngine.playShortNote(m, selectedTone, 360);
        onPreviewNote(m);
        const clearId = window.setTimeout(() => onPreviewNote(null), 220);
        previewTimersRef.current.push(clearId);
      }, i * 260);
      previewTimersRef.current.push(startId);
    });
  };

  const playTogether = (notes: number[]) => {
    clearPreviewTimers();
    onPreviewNote(null);
    audioEngine.playChord(notes.slice(0, 4), selectedTone, 700);
  };

  const mins = Math.floor(stats.seconds / 60);
  const secs = stats.seconds % 60;
  const goalPct = Math.min(100, Math.round((stats.seconds / (15 * 60)) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Row: Daily Goal Timer + Rhythm Timing Trainer */}
      <div className="grid-2">
        {/* Daily Practice Goal Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title"><Clock size={16} color="var(--accent)" /> Günlük Çalışma Sayacı</span>
            <span className="chip ok mono"><Flame size={13} /> {stats.streakDays} Gün Seri</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div>
              <div className="mono" style={{ fontSize: 28, fontWeight: 800, color: 'var(--text-h)', lineHeight: 1.1 }}>
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>Günlük Hedef: 15:00 (%{goalPct})</div>
            </div>
            <button
              className={`btn ${timerRunning ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => setTimerRunning((v) => !v)}
            >
              {timerRunning ? <><Square size={14} /> Duraklat</> : <><Play size={14} /> Çalışmayı Başlat</>}
            </button>
          </div>

          <div style={{ width: '100%', height: 8, borderRadius: 99, background: '#eae9e5', overflow: 'hidden' }}>
            <div style={{ width: `${goalPct}%`, height: '100%', background: 'var(--ok)', transition: 'width 0.3s ease' }} />
          </div>
        </div>

        {/* Rhythm Timing Accuracy Trainer */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title"><Activity size={16} color="var(--accent)" /> Ritim & Vuruş Zamanlama Testi</span>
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
              {rhythmOn ? <><Square size={12} /> Durdur</> : <><Play size={12} /> Başlat</>}
            </button>
            <input
              type="range"
              min={55}
              max={130}
              step={5}
              value={rhythmBpm}
              onChange={(e) => setRhythmBpm(Number(e.target.value))}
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
                    background: rhythmBeat === b ? (b === 1 ? 'var(--danger)' : 'var(--accent)') : 'var(--side)',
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
          <span className="card-title"><Sparkles size={16} color="var(--accent)" /> Hazır Günlük Antrenman Rutinleri</span>
          <span className="card-sub">Her gün 10–20 dakika parmak tekniği ve akıcılık çalışması</span>
        </div>
        <div className="grid-3">
          {PRACTICE_ROUTINES.map((rt) => (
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
                <button className="btn btn-sm" onClick={() => playArpeggio(rt.seq)}>
                  <Play size={12} /> Dinle
                </button>
                <button
                  className="btn btn-sm btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => {
                    clearPreviewTimers();
                    onPreviewNote(null);
                    setTimerRunning(true);
                    onStartCustomPractice(rt.id, rt.seq, rt.title, rt.tone);
                  }}
                >
                  <Sparkles size={12} /> 3D Klavyede Çalış
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Row: Interactive Chord & Scale Dictionary with Live Staff */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="card-header" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
          <div>
            <div className="card-title"><BookMarked size={16} color="var(--accent)" /> İnteraktif Akor & Gam Sözlüğü</div>
            <div className="card-sub">Kök nota ve akor/gam türünü seçin — dizekte görün, dinleyin ve 3D klavyede çalışın.</div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-sm" onClick={() => playArpeggio(formulaNotes)}>
              <Play size={13} /> Sırayla Çal (Arpej)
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
                onStartCustomPractice(
                  `dict-${rootMidi}-${formulaKey}`,
                  formulaNotes,
                  `${ROOTS.find((r) => r.midi === rootMidi)?.label} ${FORMULAS[formulaKey].label}`
                );
              }}
            >
              <Sparkles size={13} /> 3D Klavyede Pratik Yap
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {ROOTS.map((r) => (
              <button
                key={r.midi}
                className={`btn btn-sm ${rootMidi === r.midi ? 'btn-primary' : ''}`}
                onClick={() => setRootMidi(r.midi)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <select
            className="select"
            style={{ width: 250 }}
            value={formulaKey}
            onChange={(e) => setFormulaKey(e.target.value as FormulaKey)}
          >
            {(Object.keys(FORMULAS) as FormulaKey[]).map((k) => (
              <option key={k} value={k}>{FORMULAS[k].label}</option>
            ))}
          </select>

          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{FORMULAS[formulaKey].desc}</span>
        </div>

        <MusicStaffSVG
          midiSequence={formulaNotes}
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
            const k = SA11_KEYS.find((x) => x.midi === m);
            return (
              <span key={`${m}-${i}`} className="chip accent mono">
                {k?.solfege} ({k?.note})
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
