import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FAMOUS_SONGS,
  FamousSong,
  MUSIC_LESSONS,
  MusicLesson,
  SA11_KEYS,
  SA11_TONES,
  SA11Tone,
  SongGenre,
  ToneCategory,
} from '../data/sa11Data';
import { audioEngine } from '../audio/audioEngine';
import { formatStaffNoteLabel, MusicStaffSVG } from './MusicStaffSVG';
import { formatWrongKeyHint, playMetronomeClick } from './note-reading/noteReadingConfig';
import { DailyCoachPanel, DailyStats } from './DailyCoachPanel';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Flame,
  Gauge,
  Music,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Trophy,
  X,
} from 'lucide-react';

interface EducationPanelProps {
  selectedToneCode: string;
  onSelectTone: (code: string) => void;
  requestedSubTab?: { tab: 'theory' | 'songs' | 'coach' | 'tones'; nonce: number } | null;
  activePracticeKey: string | null;
  lessonStepIndex: number;
  progressMap: Record<string, number>;
  userPlayedMidis: number[];
  onStartLesson: (
    practiceKey: string,
    sequence: number[],
    label: string,
    toneCode?: string,
    restart?: boolean
  ) => void;
  onResetLessonStep: () => void;
  onPreviewNote: (midi: number | null) => void;
  activePracticeLabel: string | null;
  activeSequence: number[] | null;
  dailyStats: DailyStats;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onStartTimer: () => void;
}

// Locale-safe search normalization: handles Turkish İ/ı/I AND English I/i identically ("insect", "PIANO", "ilkbahar", "İstanbul")
function normalizeSearch(s: string): string {
  return s.replace(/İ/g, 'i').replace(/I/g, 'i').replace(/ı/g, 'i').toLowerCase();
}

const CATEGORIES: Array<'Tümü' | ToneCategory> = [
  'Tümü',
  'Piyano & Org',
  'Bakır & Üflemeli',
  'Yaylı & Gitar',
  'Bas & Etnik',
  'Synth & Pad',
  'Efekt & SFX',
  'Perküsyon & Davul',
  'Split & Kombine',
];

export const EducationPanel: React.FC<EducationPanelProps> = React.memo(
  ({
    selectedToneCode,
    onSelectTone,
    requestedSubTab,
    activePracticeKey,
    lessonStepIndex,
    progressMap,
    userPlayedMidis,
    onStartLesson,
    onResetLessonStep,
    onPreviewNote,
    activePracticeLabel,
    activeSequence,
    dailyStats,
    timerRunning,
    onToggleTimer,
    onStartTimer,
  }) => {
    const EDU_PREFS_KEY = 'sa11_edu_panel_prefs_v1';
    const loadEduPrefs = (): {
      subTab?: 'theory' | 'songs' | 'coach' | 'tones';
      lessonId?: string;
      songId?: string;
    } => {
      try {
        const raw = localStorage.getItem(EDU_PREFS_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    };
    const initialEduPrefs = useMemo(() => loadEduPrefs(), []);

    const [subTab, setSubTab] = useState<'theory' | 'songs' | 'coach' | 'tones'>(
      requestedSubTab?.tab ??
        (initialEduPrefs.subTab && ['theory', 'songs', 'coach', 'tones'].includes(initialEduPrefs.subTab)
          ? initialEduPrefs.subTab
          : 'songs')
    );

    useEffect(() => {
      if (requestedSubTab?.tab) {
        setSubTab(requestedSubTab.tab);
      }
    }, [requestedSubTab]);

    const [eduHintDismissed, setEduHintDismissed] = useState<boolean>(() => {
      try {
        return localStorage.getItem('sa11_edu_hint_dismissed_v1') === '1';
      } catch {
        return false;
      }
    });

    const dismissEduHint = () => {
      setEduHintDismissed(true);
      try {
        localStorage.setItem('sa11_edu_hint_dismissed_v1', '1');
      } catch {
        // ignore storage errors
      }
    };
    const [showStaffLabels, setShowStaffLabels] = useState<boolean>(true);
    const [selectedLesson, setSelectedLesson] = useState<MusicLesson>(
      () => MUSIC_LESSONS.find((l) => l.id === initialEduPrefs.lessonId) ?? MUSIC_LESSONS[0]
    );
    const [selectedSong, setSelectedSong] = useState<FamousSong>(
      () => FAMOUS_SONGS.find((s) => s.id === initialEduPrefs.songId) ?? FAMOUS_SONGS[0]
    );

    useEffect(() => {
      try {
        localStorage.setItem(
          EDU_PREFS_KEY,
          JSON.stringify({ subTab, lessonId: selectedLesson.id, songId: selectedSong.id })
        );
      } catch {
        // ignore storage errors
      }
    }, [subTab, selectedLesson.id, selectedSong.id]);
    const [songGenre, setSongGenre] = useState<'Tümü' | SongGenre>('Tümü');
    const [songDiff, setSongDiff] = useState<'Tümü' | 'Kolay' | 'Orta' | 'İleri'>('Tümü');
    const [whiteKeysOnly, setWhiteKeysOnly] = useState<boolean>(false);
    const [songSearch, setSongSearch] = useState('');
    const [previewSpeed, setPreviewSpeed] = useState<number>(1.0);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState<'Tümü' | ToneCategory>('Tümü');
    const [isPreviewing, setIsPreviewing] = useState(false);
    const previewTimersRef = useRef<number[]>([]);
    const [wrongKeyHint, setWrongKeyHint] = useState<string | null>(null);
    const [songMetroOn, setSongMetroOn] = useState<boolean>(false);
    const [songTimingHint, setSongTimingHint] = useState<{ label: string; tone: 'ok' | 'warn' } | null>(null);
    const songMetroStartRef = useRef<number>(0);
    const songMetroBeatRef = useRef<number>(0);
    const prevPlayedRef = useRef<Set<number>>(new Set());
    const wrongHintTimerRef = useRef<number | null>(null);

    // Optional song-practice metronome loop at selectedSong.bpm * previewSpeed
    useEffect(() => {
      if (!songMetroOn || subTab !== 'songs') return;
      const effBpm = Math.max(40, Math.round(selectedSong.bpm * previewSpeed));
      const beatMs = 60000 / effBpm;
      songMetroStartRef.current = performance.now();
      songMetroBeatRef.current = 0;
      playMetronomeClick(true);
      const id = window.setInterval(() => {
        songMetroBeatRef.current += 1;
        playMetronomeClick(songMetroBeatRef.current % 4 === 0);
      }, beatMs);
      return () => window.clearInterval(id);
    }, [songMetroOn, subTab, selectedSong.bpm, previewSpeed]);

    // Auto-select song tab when external bridge (e.g., "İlk Gerçek Şarkını Çal") activates a FamousSong
    useEffect(() => {
      if (!activePracticeKey) return;
      const matchedSong = FAMOUS_SONGS.find((s) => s.id === activePracticeKey);
      if (matchedSong) {
        setSelectedSong(matchedSong);
        setSubTab('songs');
      }
    }, [activePracticeKey]);

    // Directional wrong-key feedback during active lesson or song practice
    useEffect(() => {
      const prev = prevPlayedRef.current;
      const newlyPressed = userPlayedMidis.filter((m) => !prev.has(m));
      prevPlayedRef.current = new Set(userPlayedMidis);

      if (!activeSequence || lessonStepIndex >= activeSequence.length || newlyPressed.length === 0) {
        return;
      }
      const target = activeSequence[lessonStepIndex];
      if (newlyPressed.includes(target)) {
        setWrongKeyHint(null);
        if (songMetroOn && subTab === 'songs') {
          const effBpm = Math.max(40, Math.round(selectedSong.bpm * previewSpeed));
          const beatMs = 60000 / effBpm;
          const elapsed = performance.now() - songMetroStartRef.current;
          const phase = ((elapsed % beatMs) + beatMs) % beatMs;
          const delta = phase > beatMs / 2 ? phase - beatMs : phase;
          const absMs = Math.round(Math.abs(delta));
          if (absMs <= 85) {
            setSongTimingHint({ label: `🎯 Tam vuruş! (±${absMs} ms)`, tone: 'ok' });
          } else if (delta < 0) {
            setSongTimingHint({ label: `⚡ Biraz erken (${absMs} ms) — metronomu dinle`, tone: 'warn' });
          } else {
            setSongTimingHint({ label: `⏱ Biraz geç (${absMs} ms) — tempoya yetiş`, tone: 'warn' });
          }
        }
      } else {
        setWrongKeyHint(formatWrongKeyHint(newlyPressed[0], target));
        if (wrongHintTimerRef.current !== null) window.clearTimeout(wrongHintTimerRef.current);
        wrongHintTimerRef.current = window.setTimeout(() => setWrongKeyHint(null), 2600);
      }
    }, [
      userPlayedMidis,
      activeSequence,
      lessonStepIndex,
      songMetroOn,
      subTab,
      selectedSong.bpm,
      previewSpeed,
    ]);

    useEffect(() => {
      return () => {
        if (wrongHintTimerRef.current !== null) window.clearTimeout(wrongHintTimerRef.current);
      };
    }, []);

    const selectedTone = useMemo(
      () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
      [selectedToneCode]
    );

    const completedLessonsCount = useMemo(
      () => MUSIC_LESSONS.filter((l) => (progressMap[l.id] ?? 0) >= l.targetMidiSequence.length).length,
      [progressMap]
    );

    const completedSongsCount = useMemo(
      () => FAMOUS_SONGS.filter((s) => (progressMap[s.id] ?? 0) >= s.midiSequence.length).length,
      [progressMap]
    );

    const filteredSongs = useMemo(() => {
      const q = normalizeSearch(songSearch.trim());
      const blackMidiSet = new Set(SA11_KEYS.filter((k) => k.isBlack).map((k) => k.midi));
      return FAMOUS_SONGS.filter((s) => {
        if (songGenre !== 'Tümü' && s.genre !== songGenre) return false;
        if (songDiff !== 'Tümü' && s.difficulty !== songDiff) return false;
        if (whiteKeysOnly && s.midiSequence.some((m) => blackMidiSet.has(m))) return false;
        if (!q) return true;
        return (
          normalizeSearch(s.title).includes(q) ||
          normalizeSearch(s.composer).includes(q) ||
          normalizeSearch(s.genre).includes(q)
        );
      });
    }, [songGenre, songDiff, whiteKeysOnly, songSearch]);

    const filteredTones = useMemo(() => {
      const q = normalizeSearch(search.trim());
      return SA11_TONES.filter((t) => {
        if (category !== 'Tümü' && t.category !== category) return false;
        if (!q) return true;
        return (
          t.code.includes(q) || normalizeSearch(t.name).includes(q) || normalizeSearch(t.category).includes(q)
        );
      });
    }, [search, category]);

    const stopPreview = () => {
      previewTimersRef.current.forEach((id) => window.clearTimeout(id));
      previewTimersRef.current = [];
      setIsPreviewing(false);
      onPreviewNote(null);
    };

    const onPreviewNoteRef = useRef(onPreviewNote);
    onPreviewNoteRef.current = onPreviewNote;

    // Stop any active song preview cleanly if user switches tabs
    useEffect(() => {
      return () => {
        previewTimersRef.current.forEach((id) => window.clearTimeout(id));
        previewTimersRef.current = [];
        onPreviewNoteRef.current(null);
      };
    }, []);

    const playSequencePreview = (
      seq: number[],
      tone: SA11Tone,
      bpm = 110,
      speed = 1.0,
      durations?: number[]
    ) => {
      stopPreview();
      setIsPreviewing(true);
      const effectiveBpm = Math.max(40, bpm * speed);
      const beatMs = (60 / effectiveBpm) * 1000;
      const defaultStepMs = Math.round(beatMs * 0.72);

      let cursorMs = 0;
      seq.forEach((midi, idx) => {
        const stepMs =
          durations && durations[idx] !== undefined
            ? Math.max(120, Math.round(durations[idx] * beatMs))
            : defaultStepMs;
        const noteMs = Math.max(140, Math.round(stepMs * 0.85));
        const startAt = cursorMs;
        cursorMs += stepMs;

        const startId = window.setTimeout(() => {
          audioEngine.playShortNote(midi, tone, noteMs);
          onPreviewNote(midi);
        }, startAt);
        const clearId = window.setTimeout(() => {
          onPreviewNote(null);
        }, startAt + noteMs);
        previewTimersRef.current.push(startId, clearId);
      });

      const endId = window.setTimeout(() => {
        setIsPreviewing(false);
        onPreviewNote(null);
      }, cursorMs + 80);
      previewTimersRef.current.push(endId);
    };

    const activeSeq = activeSequence;

    const switchSubTab = (tab: 'theory' | 'songs' | 'coach' | 'tones') => {
      stopPreview();
      setSubTab(tab);
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Clean Unified Sub-Navigation Bar (matches Temel Eğitim segmented aesthetic) */}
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
          <div className="segmented-control" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`seg-btn ${subTab === 'songs' ? 'active' : ''}`}
              onClick={() => switchSubTab('songs')}
            >
              <Award size={14} /> Eserler ({FAMOUS_SONGS.length})
            </button>
            <button
              type="button"
              className={`seg-btn ${subTab === 'coach' ? 'active' : ''}`}
              onClick={() => switchSubTab('coach')}
            >
              <Flame size={14} /> Günlük Çalışma
            </button>
            <button
              type="button"
              className={`seg-btn ${subTab === 'tones' ? 'active' : ''}`}
              onClick={() => switchSubTab('tones')}
            >
              <Music size={14} /> 100 Ton
            </button>
            <button
              type="button"
              className={`seg-btn ${subTab === 'theory' ? 'active' : ''}`}
              onClick={() => switchSubTab('theory')}
            >
              <BookOpen size={14} /> Hızlı Alıştırmalar ({MUSIC_LESSONS.length})
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div className="chip ok">
              <Trophy size={13} />
              <span className="mono">
                {completedLessonsCount}/{MUSIC_LESSONS.length} Ders · {completedSongsCount}/
                {FAMOUS_SONGS.length} Eser
              </span>
            </div>
            {activeSeq && (
              <div className="chip accent">
                <Sparkles size={13} />
                <span>
                  Aktif: <strong>{activePracticeLabel}</strong> ({Math.min(lessonStepIndex, activeSeq.length)}
                  /{activeSeq.length})
                </span>
                {lessonStepIndex < activeSeq.length &&
                  (() => {
                    const nextKey = SA11_KEYS.find((k) => k.midi === activeSeq[lessonStepIndex]);
                    return nextKey ? (
                      <span className="mono" style={{ marginLeft: 4, fontWeight: 800 }}>
                        → Sıradaki: {nextKey.note} ({nextKey.solfege.replace(/\d/, '')})
                      </span>
                    ) : null;
                  })()}
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ marginLeft: 6, padding: '2px 7px' }}
                  onClick={onResetLessonStep}
                  title="Baştan Başla"
                  aria-label="Aktif alıştırmayı baştan başlat"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Role Clarity Hint (Dismissible) */}
        {!eduHintDismissed && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: 9,
              background: 'var(--panel)',
              border: '1px solid var(--border)',
              fontSize: 12.2,
              color: 'var(--muted)',
              lineHeight: 1.45,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <span>
              💡 <strong style={{ color: 'var(--text-h)' }}>Hangi bölümden başlamalıyım?</strong> Sıfırdan
              nota okuma ve kapsamlı müzik teorisi için sol menüdeki{' '}
              <strong style={{ color: 'var(--accent)' }}>Temel Eğitim</strong> akademisini; Casio SA-11 hızlı
              başlangıç, 20 meşhur eser, günlük 15 dk koç ve 100 ton için bu bölümü kullanabilirsin.
            </span>
            <button
              type="button"
              className="btn btn-sm"
              style={{ padding: '3px 5px', flexShrink: 0 }}
              onClick={dismissEduHint}
              title="İpucunu gizle"
              aria-label="Bölüm rehberi ipucunu gizle"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        )}

        {wrongKeyHint && activePracticeKey && (
          <div
            style={{
              padding: '9px 14px',
              borderRadius: 10,
              background: 'rgba(217, 119, 6, 0.12)',
              border: '1px solid rgba(217, 119, 6, 0.35)',
              color: 'var(--warn)',
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            ⚠ {wrongKeyHint}
          </div>
        )}

        {/* TAB 1: Basic Music Theory Curriculum (12-Stage Conservatory Method) */}
        {subTab === 'theory' && (
          <div className="grid-asymmetric">
            <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="card-header" style={{ marginBottom: 0 }}>
                <span className="card-title">Müfredat ({MUSIC_LESSONS.length} Ders)</span>
                <span className="chip ok mono">
                  {completedLessonsCount}/{MUSIC_LESSONS.length}
                </span>
              </div>

              {/* Overall curriculum progress bar */}
              <div
                style={{
                  width: '100%',
                  height: 7,
                  borderRadius: 99,
                  background: 'var(--panel)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${Math.round((completedLessonsCount / MUSIC_LESSONS.length) * 100)}%`,
                    height: '100%',
                    background: 'var(--ok)',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  maxHeight: 500,
                  overflowY: 'auto',
                  paddingRight: 2,
                }}
              >
                {MUSIC_LESSONS.map((lesson, idx) => {
                  const isSelected = selectedLesson.id === lesson.id;
                  const isPracticing = activePracticeKey === lesson.id;
                  const savedStep = progressMap[lesson.id] ?? 0;
                  const isFinished = savedStep >= lesson.targetMidiSequence.length;
                  const showUnitHeader = idx === 0 || MUSIC_LESSONS[idx - 1].unit !== lesson.unit;
                  return (
                    <React.Fragment key={lesson.id}>
                      {showUnitHeader && (
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: 0.5,
                            color: 'var(--accent)',
                            padding: '8px 4px 2px',
                          }}
                        >
                          {lesson.unit}
                        </div>
                      )}
                      <div
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSelected}
                        onClick={() => {
                          stopPreview();
                          setSelectedLesson(lesson);
                          onSelectTone(lesson.recommendedToneCode);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            stopPreview();
                            setSelectedLesson(lesson);
                            onSelectTone(lesson.recommendedToneCode);
                          }
                        }}
                        style={{
                          padding: '9px 11px',
                          borderRadius: 8,
                          border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                          background: isSelected ? 'var(--active-bg)' : 'var(--card-bg)',
                          cursor: 'pointer',
                          transition: 'all 0.14s ease',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 3,
                          }}
                        >
                          <span className="chip" style={{ fontSize: 10.5 }}>
                            {lesson.newNotesLabel}
                          </span>
                          {isFinished ? (
                            <span className="chip ok mono">✓ Bitti</span>
                          ) : isPracticing ? (
                            <span className="chip danger">Pratik Açık</span>
                          ) : savedStep > 0 ? (
                            <span className="chip accent mono">
                              {savedStep}/{lesson.targetMidiSequence.length}
                            </span>
                          ) : null}
                        </div>
                        <div style={{ fontWeight: 650, fontSize: 13, color: 'var(--text-h)' }}>
                          {lesson.title}
                        </div>
                        <div style={{ fontSize: 11.8, color: 'var(--muted)' }}>{lesson.subtitle}</div>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 5 }}
                >
                  <span className="chip accent">{selectedLesson.unit}</span>
                  <span className="chip ok">{selectedLesson.newNotesLabel}</span>
                  <span className="chip mono">Ton #{selectedLesson.recommendedToneCode}</span>
                </div>
                <h2 style={{ fontSize: 19, fontWeight: 750, color: 'var(--text-h)' }}>
                  {selectedLesson.title}
                </h2>
                <p style={{ color: 'var(--muted)', marginTop: 4 }}>{selectedLesson.summary}</p>
              </div>

              <div
                style={{
                  background: 'var(--side)',
                  borderRadius: 10,
                  padding: 14,
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8, color: 'var(--text-h)' }}>
                  Temel Kurallar & Teori
                </div>
                <ul
                  style={{
                    paddingLeft: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                    fontSize: 13.2,
                  }}
                >
                  {selectedLesson.theoryPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 16,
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
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-h)' }}>
                      Etkileşimli Klavye Pratiği
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                      {selectedLesson.exerciseTitle}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {isPreviewing ? (
                      <button className="btn btn-sm btn-danger" onClick={stopPreview}>
                        <Square size={13} /> Durdur
                      </button>
                    ) : (
                      <button
                        className="btn btn-sm"
                        onClick={() => {
                          const t =
                            SA11_TONES.find((x) => x.code === selectedLesson.recommendedToneCode) ??
                            SA11_TONES[0];
                          playSequencePreview(selectedLesson.targetMidiSequence, t);
                        }}
                      >
                        <Play size={13} /> Örneği Dinle (3D İzle)
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        stopPreview();
                        onStartLesson(
                          selectedLesson.id,
                          selectedLesson.targetMidiSequence,
                          selectedLesson.title,
                          selectedLesson.recommendedToneCode
                        );
                      }}
                    >
                      <Sparkles size={13} />{' '}
                      {(progressMap[selectedLesson.id] ?? 0) > 0 &&
                      (progressMap[selectedLesson.id] ?? 0) < selectedLesson.targetMidiSequence.length
                        ? `Kaldığın Yerden Devam Et (${progressMap[selectedLesson.id]}/${selectedLesson.targetMidiSequence.length})`
                        : '3D Klavyede Pratiği Başlat'}
                    </button>
                  </div>
                </div>

                {/* Live Treble Clef Staff for the Lesson */}
                <div style={{ marginBottom: 12 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>
                      Porte (Dizek) Görünümü
                    </span>
                    <button
                      className="btn btn-sm"
                      style={{ padding: '2px 8px', fontSize: 11.5 }}
                      onClick={() => setShowStaffLabels((v) => !v)}
                    >
                      {showStaffLabels ? <Eye size={12} /> : <EyeOff size={12} />}
                      {showStaffLabels ? 'Nota Adları Açık' : 'Nota Adları Gizli'}
                    </button>
                  </div>
                  <MusicStaffSVG
                    midiSequence={selectedLesson.targetMidiSequence}
                    accidentalStyle={selectedLesson.accidentalStyle}
                    keySignature={selectedLesson.keySignature}
                    timeSignature={selectedLesson.timeSignature}
                    fingerings={selectedLesson.fingerings}
                    currentIndex={
                      activePracticeKey === selectedLesson.id ? (progressMap[selectedLesson.id] ?? 0) : -1
                    }
                    completedCount={progressMap[selectedLesson.id] ?? 0}
                    livePlayedMidi={userPlayedMidis[0] ?? null}
                    showNoteNames={showStaffLabels}
                    compact={true}
                    onNoteClick={(midi) => audioEngine.playShortNote(midi, selectedTone)}
                  />
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {selectedLesson.targetMidiSequence.map((midi, idx) => {
                    const lbl = formatStaffNoteLabel(midi, selectedLesson.accidentalStyle ?? 'sharp');
                    const finger = selectedLesson.fingerings?.[idx];
                    const stepForLesson = progressMap[selectedLesson.id] ?? 0;
                    const isActiveThis = activePracticeKey === selectedLesson.id;
                    const isDone = idx < stepForLesson;
                    const isCurrent = isActiveThis && idx === stepForLesson;
                    return (
                      <div
                        key={`${midi}-${idx}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => audioEngine.playShortNote(midi, selectedTone)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            audioEngine.playShortNote(midi, selectedTone);
                          }
                        }}
                        style={{
                          minWidth: 62,
                          padding: '8px 10px',
                          borderRadius: 8,
                          textAlign: 'center',
                          cursor: 'pointer',
                          border: `1.5px solid ${isDone ? 'var(--ok)' : isCurrent ? 'var(--accent)' : 'var(--border)'}`,
                          background: isDone
                            ? 'var(--ok-soft)'
                            : isCurrent
                              ? 'var(--accent-soft)'
                              : 'var(--panel)',
                        }}
                      >
                        <div
                          className="mono"
                          style={{
                            fontWeight: 700,
                            fontSize: 14,
                            color: isCurrent ? 'var(--accent)' : isDone ? 'var(--ok)' : 'var(--text-h)',
                          }}
                        >
                          {lbl.note}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--muted)' }}>{lbl.solfege}</div>
                        {finger && (
                          <div
                            className="mono"
                            style={{ fontSize: 10, fontWeight: 700, color: 'var(--accent)', marginTop: 2 }}
                          >
                            {finger}. Parmak
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {(progressMap[selectedLesson.id] ?? 0) >= selectedLesson.targetMidiSequence.length &&
                  (() => {
                    const curIdx = MUSIC_LESSONS.findIndex((l) => l.id === selectedLesson.id);
                    const nextLesson =
                      curIdx >= 0 && curIdx + 1 < MUSIC_LESSONS.length ? MUSIC_LESSONS[curIdx + 1] : null;
                    return (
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
                          <CheckCircle2 size={16} /> Harika! Bu dersin tüm notalarını başarıyla tamamladınız.
                        </span>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="btn btn-sm"
                            onClick={() => {
                              stopPreview();
                              onStartLesson(
                                selectedLesson.id,
                                selectedLesson.targetMidiSequence,
                                selectedLesson.title,
                                selectedLesson.recommendedToneCode,
                                true
                              );
                            }}
                          >
                            <RotateCcw size={12} /> Tekrar Çal
                          </button>
                          {nextLesson && (
                            <button
                              className="btn btn-sm btn-primary"
                              onClick={() => {
                                stopPreview();
                                setSelectedLesson(nextLesson);
                                onStartLesson(
                                  nextLesson.id,
                                  nextLesson.targetMidiSequence,
                                  nextLesson.title,
                                  nextLesson.recommendedToneCode
                                );
                              }}
                            >
                              Sonraki Ders: {nextLesson.title.split('.')[0]}. Ders →
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })()}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Famous Piano Songs Repertoire */}
        {subTab === 'songs' && (
          <div className="grid-asymmetric">
            {/* Left: Famous Composers & Songs List with Genre/Difficulty Filter */}
            <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="card-header" style={{ marginBottom: 0 }}>
                <span className="card-title">
                  Repertuvar ({filteredSongs.length}/{FAMOUS_SONGS.length})
                </span>
                <span className="chip ok">{completedSongsCount} Tamamlandı</span>
              </div>

              <div style={{ position: 'relative' }}>
                <Search size={13} style={{ position: 'absolute', left: 9, top: 10, color: 'var(--muted)' }} />
                <input
                  className="input"
                  aria-label="Eser veya besteci ara"
                  style={{ paddingLeft: 28, fontSize: 12.5 }}
                  placeholder="Eser veya besteci ara..."
                  value={songSearch}
                  onChange={(e) => setSongSearch(e.target.value)}
                />
              </div>

              <button
                type="button"
                aria-pressed={whiteKeysOnly}
                className={`btn btn-sm ${whiteKeysOnly ? 'btn-primary' : ''}`}
                style={{ justifyContent: 'center', fontSize: 12 }}
                onClick={() => setWhiteKeysOnly((v) => !v)}
                title="Siyah tuş içermeyen, sıfırdan başlayanlar için en kolay eserleri filtrele"
              >
                🎹{' '}
                {whiteKeysOnly ? 'Sadece Beyaz Tuşlar: Açık ✓' : 'Başlangıç Filtresi (Sadece Beyaz Tuşlar)'}
              </button>

              <div style={{ display: 'flex', gap: 6 }}>
                <select
                  className="select"
                  aria-label="Eser türü filtresi"
                  style={{ fontSize: 12, padding: '5px 8px' }}
                  value={songGenre}
                  onChange={(e) => setSongGenre(e.target.value as 'Tümü' | SongGenre)}
                >
                  <option value="Tümü">Tüm Türler</option>
                  <option value="Klasik">Klasik (12)</option>
                  <option value="Film & Dizi">Film & Dizi (4)</option>
                  <option value="Türk Müziği">Türk Müziği (4)</option>
                </select>
                <select
                  className="select"
                  aria-label="Eser zorluk seviyesi filtresi"
                  style={{ fontSize: 12, padding: '5px 8px', width: 110 }}
                  value={songDiff}
                  onChange={(e) => setSongDiff(e.target.value as 'Tümü' | 'Kolay' | 'Orta' | 'İleri')}
                >
                  <option value="Tümü">Seviye</option>
                  <option value="Kolay">Kolay</option>
                  <option value="Orta">Orta</option>
                  <option value="İleri">İleri</option>
                </select>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  maxHeight: 440,
                  overflowY: 'auto',
                }}
              >
                {filteredSongs.length === 0 ? (
                  <div
                    style={{
                      padding: '20px 12px',
                      textAlign: 'center',
                      fontSize: 12.5,
                      color: 'var(--muted)',
                      background: 'var(--panel)',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                    }}
                  >
                    Bu filtreye uygun eser bulunamadı. Tür veya zorluk seçimini "Tümü" yapabilirsiniz.
                  </div>
                ) : (
                  filteredSongs.map((song) => {
                    const isSel = selectedSong.id === song.id;
                    const isPrac = activePracticeKey === song.id;
                    const savedStep = progressMap[song.id] ?? 0;
                    const isFinished = savedStep >= song.midiSequence.length;
                    return (
                      <div
                        key={song.id}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSel}
                        onClick={() => {
                          stopPreview();
                          setSelectedSong(song);
                          onSelectTone(song.recommendedToneCode);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            stopPreview();
                            setSelectedSong(song);
                            onSelectTone(song.recommendedToneCode);
                          }
                        }}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 8,
                          border: `1px solid ${isSel ? 'var(--accent)' : 'var(--border)'}`,
                          background: isSel ? 'var(--active-bg)' : 'var(--card-bg)',
                          cursor: 'pointer',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 3,
                            gap: 4,
                          }}
                        >
                          <div style={{ display: 'flex', gap: 4 }}>
                            <span
                              className={`chip ${song.difficulty === 'Kolay' ? 'ok' : song.difficulty === 'Orta' ? 'accent' : 'warn'}`}
                            >
                              {song.difficulty}
                            </span>
                            <span className="chip" style={{ fontSize: 10.5 }}>
                              {song.genre}
                            </span>
                          </div>
                          <span
                            className="mono"
                            style={{
                              fontSize: 11,
                              color: isFinished
                                ? 'var(--ok)'
                                : isPrac
                                  ? 'var(--danger)'
                                  : savedStep > 0
                                    ? 'var(--ok)'
                                    : 'var(--muted)',
                            }}
                          >
                            {isFinished
                              ? '✓ Bitti'
                              : isPrac
                                ? `Pratik (${savedStep}/${song.midiSequence.length})`
                                : savedStep > 0
                                  ? `${savedStep}/${song.midiSequence.length}`
                                  : `${song.bpm} BPM`}
                          </span>
                        </div>
                        <div style={{ fontWeight: 700, fontSize: 13.2, color: 'var(--text-h)' }}>
                          {song.title}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)' }}>{song.composer}</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right: Selected Famous Song Interactive Sheet & 3D Practice */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}
                >
                  <span className="chip accent">{selectedSong.composer}</span>
                  <span className="chip ok">{selectedSong.genre}</span>
                  <span className="chip">{selectedSong.era}</span>
                  <span className="chip mono">Ton #{selectedSong.recommendedToneCode}</span>
                  <span className="chip mono">{selectedSong.bpm} BPM</span>
                </div>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-h)' }}>
                  {selectedSong.title}
                </h2>
                <p style={{ color: 'var(--muted)', marginTop: 4 }}>{selectedSong.description}</p>
              </div>

              <div
                style={{
                  background: 'var(--side)',
                  borderRadius: 10,
                  padding: 13,
                  border: '1px solid var(--border)',
                  fontSize: 13,
                }}
              >
                <strong>Eğitmen İpucu:</strong> {selectedSong.tip}
              </div>

              <div
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: 16,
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
                    marginBottom: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-h)' }}>
                      Nota Dizilimi ({selectedSong.midiSequence.length} Nota)
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                      Pratiği başlattığınızda sıradaki tuş 3D klavyede mavi yanar; doğru tuşa bastığınızda
                      kırmızıya dönüp ilerler.
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: 'var(--side)',
                        padding: '3px 7px',
                        borderRadius: 7,
                        border: '1px solid var(--border)',
                      }}
                    >
                      <Gauge size={13} color="var(--muted)" />
                      {[0.5, 0.75, 1.0].map((sp) => (
                        <button
                          key={sp}
                          onClick={() => setPreviewSpeed(sp)}
                          style={{
                            border: 'none',
                            borderRadius: 5,
                            padding: '2px 6px',
                            fontSize: 11,
                            fontWeight: 700,
                            cursor: 'pointer',
                            background: previewSpeed === sp ? 'var(--accent)' : 'transparent',
                            color: previewSpeed === sp ? '#fff' : 'var(--text)',
                          }}
                        >
                          %{Math.round(sp * 100)}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${songMetroOn ? 'btn-ok' : ''}`}
                      onClick={() => {
                        setSongMetroOn((v) => !v);
                        setSongTimingHint(null);
                      }}
                      title="Şarkıyı çalarken metronomla vuruş zamanlamasını canlı ölç"
                    >
                      <Gauge size={13} />{' '}
                      {songMetroOn
                        ? `Ritim: ${Math.max(40, Math.round(selectedSong.bpm * previewSpeed))} BPM`
                        : 'Ritim Takibi'}
                    </button>
                    {isPreviewing ? (
                      <button className="btn btn-sm btn-danger" onClick={stopPreview}>
                        <Square size={13} /> Durdur
                      </button>
                    ) : (
                      <button
                        className="btn btn-sm"
                        onClick={() => {
                          const t =
                            SA11_TONES.find((x) => x.code === selectedSong.recommendedToneCode) ??
                            SA11_TONES[0];
                          playSequencePreview(
                            selectedSong.midiSequence,
                            t,
                            selectedSong.bpm,
                            previewSpeed,
                            selectedSong.durations
                          );
                        }}
                      >
                        <Play size={13} /> Eseri Dinle (3D İzle)
                      </button>
                    )}
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => {
                        stopPreview();
                        onSelectTone(selectedSong.recommendedToneCode);
                        onStartLesson(
                          selectedSong.id,
                          selectedSong.midiSequence,
                          `${selectedSong.composer} — ${selectedSong.title}`,
                          selectedSong.recommendedToneCode
                        );
                      }}
                    >
                      <Sparkles size={13} />{' '}
                      {(progressMap[selectedSong.id] ?? 0) > 0 &&
                      (progressMap[selectedSong.id] ?? 0) < selectedSong.midiSequence.length
                        ? `Kaldığın Yerden Devam Et (${progressMap[selectedSong.id]}/${selectedSong.midiSequence.length})`
                        : '3D Klavyede Çalmayı Öğren'}
                    </button>
                    {(progressMap[selectedSong.id] ?? 0) > 0 && (
                      <button
                        className="btn btn-sm"
                        title="Bu eseri baştan başlat"
                        onClick={() => {
                          stopPreview();
                          onStartLesson(
                            selectedSong.id,
                            selectedSong.midiSequence,
                            `${selectedSong.composer} — ${selectedSong.title}`,
                            selectedSong.recommendedToneCode,
                            true
                          );
                        }}
                      >
                        <RotateCcw size={13} /> Baştan
                      </button>
                    )}
                  </div>
                </div>

                {/* Live Treble Clef Staff for the Famous Song */}
                <div style={{ marginBottom: 12 }}>
                  {songMetroOn && songTimingHint && (
                    <div
                      style={{
                        marginBottom: 8,
                        padding: '7px 12px',
                        borderRadius: 8,
                        fontSize: 12.5,
                        fontWeight: 700,
                        background:
                          songTimingHint.tone === 'ok' ? 'var(--ok-soft)' : 'rgba(217, 119, 6, 0.12)',
                        color: songTimingHint.tone === 'ok' ? 'var(--ok)' : 'var(--warn)',
                        border: `1px solid ${songTimingHint.tone === 'ok' ? 'var(--ok)' : 'rgba(217, 119, 6, 0.35)'}`,
                      }}
                    >
                      {songTimingHint.label}
                    </div>
                  )}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>
                      Porte (Dizek) Görünümü
                    </span>
                    <button
                      className="btn btn-sm"
                      style={{ padding: '2px 8px', fontSize: 11.5 }}
                      onClick={() => setShowStaffLabels((v) => !v)}
                    >
                      {showStaffLabels ? <Eye size={12} /> : <EyeOff size={12} />}
                      {showStaffLabels ? 'Nota Adları Açık' : 'Nota Adları Gizli'}
                    </button>
                  </div>
                  <MusicStaffSVG
                    midiSequence={selectedSong.midiSequence}
                    durations={selectedSong.durations}
                    fingerings={selectedSong.fingerings}
                    showFingerings={true}
                    accidentalStyle={selectedSong.accidentalStyle}
                    keySignature={selectedSong.keySignature}
                    timeSignature={selectedSong.timeSignature}
                    currentIndex={
                      activePracticeKey === selectedSong.id ? (progressMap[selectedSong.id] ?? 0) : -1
                    }
                    completedCount={progressMap[selectedSong.id] ?? 0}
                    livePlayedMidi={userPlayedMidis[0] ?? null}
                    showNoteNames={showStaffLabels}
                    compact={true}
                    onNoteClick={(midi) => {
                      const t =
                        SA11_TONES.find((x) => x.code === selectedSong.recommendedToneCode) ?? selectedTone;
                      audioEngine.playShortNote(midi, t);
                    }}
                  />
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                  {selectedSong.midiSequence.map((midi, idx) => {
                    const k = SA11_KEYS.find((x) => x.midi === midi);
                    const stepForSong = progressMap[selectedSong.id] ?? 0;
                    const isThisSong = activePracticeKey === selectedSong.id;
                    const isDone = idx < stepForSong;
                    const isCurrent = isThisSong && idx === stepForSong;
                    return (
                      <div
                        key={`${midi}-${idx}`}
                        role="button"
                        tabIndex={0}
                        onClick={() => {
                          const t =
                            SA11_TONES.find((x) => x.code === selectedSong.recommendedToneCode) ??
                            selectedTone;
                          audioEngine.playShortNote(midi, t);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            const t =
                              SA11_TONES.find((x) => x.code === selectedSong.recommendedToneCode) ??
                              selectedTone;
                            audioEngine.playShortNote(midi, t);
                          }
                        }}
                        style={{
                          minWidth: 54,
                          padding: '7px 8px',
                          borderRadius: 8,
                          textAlign: 'center',
                          cursor: 'pointer',
                          border: `1.5px solid ${isDone ? 'var(--ok)' : isCurrent ? 'var(--accent)' : 'var(--border)'}`,
                          background: isDone
                            ? 'var(--ok-soft)'
                            : isCurrent
                              ? 'var(--accent-soft)'
                              : 'var(--panel)',
                        }}
                      >
                        <div
                          className="mono"
                          style={{
                            fontWeight: 700,
                            fontSize: 13.5,
                            color: isCurrent ? 'var(--accent)' : isDone ? 'var(--ok)' : 'var(--text-h)',
                          }}
                        >
                          {k?.note ?? midi}
                        </div>
                        <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>{k?.solfege}</div>
                      </div>
                    );
                  })}
                </div>

                {(progressMap[selectedSong.id] ?? 0) >= selectedSong.midiSequence.length && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: '10px 14px',
                      borderRadius: 8,
                      background: 'var(--ok-soft)',
                      color: 'var(--ok)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontWeight: 600,
                    }}
                  >
                    <CheckCircle2 size={16} /> Tebrikler! {selectedSong.title} eserini baştan sona
                    tamamladınız.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Daily Practice Coach & Interactive Chord/Scale Dictionary */}
        {subTab === 'coach' && (
          <DailyCoachPanel
            selectedToneCode={selectedToneCode}
            userPlayedMidis={userPlayedMidis}
            dailyStats={dailyStats}
            timerRunning={timerRunning}
            onToggleTimer={onToggleTimer}
            onStartTimer={onStartTimer}
            activePracticeKey={activePracticeKey}
            progressMap={progressMap}
            onPreviewNote={onPreviewNote}
            onStartCustomPractice={(key, seq, label, toneCode) => {
              onStartLesson(key, seq, label, toneCode, true);
            }}
          />
        )}

        {/* TAB 4: All 100 Tones Guide & Interactive Education */}
        {subTab === 'tones' && (
          <div className="grid-asymmetric">
            <div
              className="card"
              style={{ display: 'flex', flexDirection: 'column', gap: 14, height: 'fit-content' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="chip accent mono" style={{ fontSize: 13 }}>
                  TON #{selectedTone.code}
                </span>
                <span className="chip">{selectedTone.category}</span>
              </div>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-h)' }}>{selectedTone.name}</h2>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
                  {selectedTone.description}
                </p>
              </div>

              <div
                style={{
                  background: 'var(--side)',
                  borderRadius: 8,
                  padding: 12,
                  border: '1px solid var(--border)',
                }}
              >
                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: 'var(--muted)',
                    textTransform: 'uppercase',
                    marginBottom: 4,
                  }}
                >
                  Casio SA-11'de Seçim Adımı
                </div>
                <div className="mono" style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-h)' }}>
                  TONE [{selectedTone.code[0]}] → [{selectedTone.code[1]}] tuşlarına basın
                </div>
              </div>

              <div
                style={{
                  background: 'var(--panel)',
                  borderRadius: 8,
                  padding: 12,
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-h)', marginBottom: 4 }}>
                  Çalma Tekniği & Eğitim İpucu
                </div>
                <div style={{ fontSize: 12.8, color: 'var(--text)' }}>{selectedTone.playingTip}</div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {isPreviewing ? (
                  <button className="btn btn-sm btn-danger" style={{ flex: 1 }} onClick={stopPreview}>
                    <Square size={13} /> Durdur
                  </button>
                ) : (
                  <button
                    className="btn btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => playSequencePreview(selectedTone.practiceMidi, selectedTone)}
                  >
                    <Play size={13} /> Etüdü Dinle
                  </button>
                )}
                <button
                  className="btn btn-sm btn-ok"
                  style={{ flex: 1 }}
                  onClick={() => {
                    stopPreview();
                    onStartLesson(
                      `tone-${selectedTone.code}`,
                      selectedTone.practiceMidi,
                      `Ton #${selectedTone.code} ${selectedTone.name}`,
                      selectedTone.code
                    );
                  }}
                >
                  <Sparkles size={13} /> 3D Pratik Yap
                </button>
              </div>
            </div>

            <div className="card">
              <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
                <div style={{ position: 'relative', flex: '1 1 220px' }}>
                  <Search
                    size={14}
                    style={{ position: 'absolute', left: 10, top: 10, color: 'var(--muted)' }}
                  />
                  <input
                    className="input"
                    aria-label="Casio SA-11 ton ara"
                    style={{ paddingLeft: 32 }}
                    placeholder="Ton ara (örn: 06, Pipe Organ, Guitar, Synth, Split)..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <select
                  className="select"
                  aria-label="Ton kategorisi filtresi"
                  style={{ width: 190, maxWidth: '100%' }}
                  value={category}
                  onChange={(e) => setCategory(e.target.value as 'Tümü' | ToneCategory)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <span className="chip mono">{filteredTones.length} / 100 Ton</span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(152px, 1fr))',
                  gap: 8,
                  maxHeight: 460,
                  overflowY: 'auto',
                  paddingRight: 4,
                }}
              >
                {filteredTones.length === 0 ? (
                  <div
                    style={{
                      gridColumn: '1 / -1',
                      padding: '24px 12px',
                      textAlign: 'center',
                      fontSize: 12.8,
                      color: 'var(--muted)',
                      background: 'var(--panel)',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                    }}
                  >
                    Aramanızla eşleşen Casio SA-11 tonu bulunamadı.
                  </div>
                ) : (
                  filteredTones.map((tone) => {
                    const isSel = tone.code === selectedToneCode;
                    return (
                      <button
                        key={tone.code}
                        onClick={() => {
                          stopPreview();
                          onSelectTone(tone.code);
                          audioEngine.playShortNote(tone.practiceMidi[0] ?? 60, tone, 320);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '9px 10px',
                          borderRadius: 8,
                          border: `1px solid ${isSel ? 'var(--accent)' : 'var(--border)'}`,
                          background: isSel ? 'var(--active-bg)' : 'var(--card-bg)',
                          cursor: 'pointer',
                          transition: 'all 0.12s ease',
                        }}
                      >
                        <div
                          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                        >
                          <span
                            className="mono"
                            style={{
                              fontWeight: 700,
                              fontSize: 12,
                              color: isSel ? 'var(--accent)' : 'var(--muted)',
                            }}
                          >
                            {tone.code}
                          </span>
                          <span style={{ fontSize: 10, color: 'var(--muted)' }}>
                            {tone.category.split(' ')[0]}
                          </span>
                        </div>
                        <div
                          style={{
                            fontWeight: 650,
                            fontSize: 12.8,
                            color: 'var(--text-h)',
                            marginTop: 2,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {tone.name}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);
