import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CasioSA11_3D } from './components/CasioSA11_3D';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LiveInputMeter } from './components/LiveTelemetryWidgets';
import { showToast, ToastHost } from './components/ToastHost';
import type { RecordedTake } from './components/RecordStudioPanel';
import type { IncomingCapstoneComposition } from './components/MusicMakerPanel';
import { FAMOUS_SONGS, SA11_KEYS, SA11_TONES, SA11Key } from './data/sa11Data';
import { ACADEMIC_CURRICULUM } from './data/academicCurriculum';
import { audioEngine } from './audio/audioEngine';
import { liveTelemetryStore } from './audio/liveTelemetryStore';
import { checkBackendHealth } from './audio/dspClient';
import { useStudioPersistence } from './hooks/useStudioPersistence';
import { useLineInPitchEngine } from './hooks/useLineInPitchEngine';

const NoteReadingLab = lazy(() =>
  import('./components/NoteReadingLab').then((m) => ({ default: m.NoteReadingLab }))
);
const EducationPanel = lazy(() =>
  import('./components/EducationPanel').then((m) => ({ default: m.EducationPanel }))
);
const RecordStudioPanel = lazy(() =>
  import('./components/RecordStudioPanel').then((m) => ({ default: m.RecordStudioPanel }))
);
const MusicMakerPanel = lazy(() =>
  import('./components/MusicMakerPanel').then((m) => ({ default: m.MusicMakerPanel }))
);
const HardwareGuidePanel = lazy(() =>
  import('./components/HardwareGuidePanel').then((m) => ({ default: m.HardwareGuidePanel }))
);
import {
  BookOpen,
  Cable,
  Disc3,
  GraduationCap,
  Headphones,
  Keyboard,
  Mic,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PlugZap,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

type ActiveTab = 'basics' | 'education' | 'record' | 'maker' | 'hardware';

export function App() {
  const {
    selectedToneCode,
    setSelectedToneCode,
    octaveShift,
    setOctaveShift,
    tuningCents,
    setTuningCents,
    showKeyLabels,
    setShowKeyLabels,
    autoGainEnabled,
    setAutoGainEnabled,
    volRefMaxDb,
    setVolRefMaxDb,
    learnedBeepHz,
    setLearnedBeepHz,
    onboardingDismissed,
    setOnboardingDismissed,
    progressMap,
    setProgressMap,
    dailyStats,
    dailyTimerRunning,
    setDailyTimerRunning,
  } = useStudioPersistence();

  const [activeTab, setActiveTab] = useState<ActiveTab>('basics');
  const [requestedEduSubTab, setRequestedEduSubTab] = useState<{
    tab: 'theory' | 'songs' | 'coach' | 'tones';
    nonce: number;
  } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );
  const [incomingCapstone, setIncomingCapstone] = useState<IncomingCapstoneComposition | null>(null);
  const [focusStudyMode, setFocusStudyMode] = useState<boolean>(false);
  const [isStagePinned, setIsStagePinned] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );

  // Keep responsive drawer & pinned stage in sync on viewport resize / tablet rotation
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 768px)');
    const onChange = (ev: MediaQueryListEvent) => {
      if (ev.matches) {
        setSidebarOpen(false);
        setIsStagePinned(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Dismiss mobile sidebar drawer with Escape
  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape' && typeof window !== 'undefined' && window.innerWidth <= 768) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);
  const workspaceBodyRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLElement | null>(null);

  // Audio / Line-In state
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [isLineInConnected, setIsLineInConnected] = useState(false);
  const [monitorOutput, setMonitorOutput] = useState(false);
  const [monitorGain, setMonitorGain] = useState(1.25);

  // Real-time pitch / chord detection & active keys (RED on 3D keyboard!)
  const [userPolyphonicOverride, setUserPolyphonicOverride] = useState<boolean | null>(null);
  const [lessonChordMode, setLessonChordMode] = useState<boolean>(false);
  const [detectedNoteLabel, setDetectedNoteLabel] = useState<string | null>(null);

  // Sync Auto-Gain (AGC) setting into live audioEngine immediately
  useEffect(() => {
    audioEngine.updateFilterConfig({ autoGainEnabled });
  }, [autoGainEnabled]);

  // Reset manual Akor Modu override whenever lesson chord-practice mode changes so lessons auto-enable cleanly
  useEffect(() => {
    setUserPolyphonicOverride(null);
  }, [lessonChordMode, activeTab]);

  const effectivePolyphonicMode =
    userPolyphonicOverride !== null ? userPolyphonicOverride : activeTab === 'basics' && lessonChordMode;

  const {
    detectedMidi,
    detectedChordMidis,
    isCalibrating,
    calibrationProgress,
    physicalVolEstimate,
    volFlashDir,
    volEventLabel,
    isLearningBeep,
    isCalibratingVolMax,
    resetOnDisconnect,
    toggleCalibration,
    toggleLearnBeep,
    clearLearnedBeep,
    toggleCalibrateVolMax,
  } = useLineInPitchEngine({
    isLineInConnected,
    effectivePolyphonicMode,
    octaveShift,
    setOctaveShift,
    tuningCents,
    setTuningCents,
    volRefMaxDb,
    setVolRefMaxDb,
    learnedBeepHz,
    setLearnedBeepHz,
    setDetectedNoteLabel,
  });

  // Virtual clicks / PC keyboard / Sequencer active notes
  const [virtualMidiNotes, setVirtualMidiNotes] = useState<number[]>([]);
  const [seqMidiNotes, setSeqMidiNotes] = useState<number[]>([]);

  // Optional Light / Dark Theme (defaults to calm Light theme)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('sa11_theme_v1');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('sa11_theme_v1', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Background Active Filter DSP backend status
  const [backendOnline, setBackendOnline] = useState(false);

  // Education interactive practice state (starts neutral; activates when user clicks "Pratiği Başlat")
  const [activePracticeKey, setActivePracticeKey] = useState<string | null>(null);
  const [activeSequence, setActiveSequence] = useState<number[] | null>(null);
  const [activePracticeLabel, setActivePracticeLabel] = useState<string | null>(null);
  const [sightTargetMidis, setSightTargetMidis] = useState<number[]>([]);

  // Reset scroll position cleanly when switching sidebar tabs
  useEffect(() => {
    if (workspaceBodyRef.current) workspaceBodyRef.current.scrollTop = 0;
    if (scrollContentRef.current) scrollContentRef.current.scrollTop = 0;
  }, [activeTab]);

  // Recorded takes shared between Record Studio & Music Maker
  const [takes, setTakes] = useState<RecordedTake[]>([]);
  const takesRef = useRef<RecordedTake[]>([]);
  takesRef.current = takes;

  // Revoke all Blob URLs and stop audio when App unmounts
  const onboardingTimerRef = useRef<number | null>(null);
  const selectedDeviceIdRef = useRef(selectedDeviceId);
  selectedDeviceIdRef.current = selectedDeviceId;

  useEffect(() => {
    return () => {
      if (onboardingTimerRef.current !== null) {
        window.clearTimeout(onboardingTimerRef.current);
      }
      audioEngine.allNotesOff();
      audioEngine.disconnectLineIn();
      for (const t of takesRef.current) {
        if (t.rawUrl?.startsWith('blob:')) URL.revokeObjectURL(t.rawUrl);
        if (t.cleanedUrl?.startsWith('blob:')) URL.revokeObjectURL(t.cleanedUrl);
      }
    };
  }, []);

  const prevEduPlayedSetRef = useRef<Set<number>>(new Set());
  const activeVirtualMidisRef = useRef<Map<number, number>>(new Map());
  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );
  const selectedToneRef = useRef(selectedTone);
  selectedToneRef.current = selectedTone;
  const octaveShiftRef = useRef(octaveShift);
  octaveShiftRef.current = octaveShift;

  const lessonStepIndex = activePracticeKey ? (progressMap[activePracticeKey] ?? 0) : 0;

  const targetMidiNote =
    activeTab === 'basics'
      ? sightTargetMidis.length === 1
        ? sightTargetMidis[0]
        : null
      : activeTab === 'education' && activeSequence && lessonStepIndex < activeSequence.length
        ? activeSequence[lessonStepIndex]
        : null;

  const targetMidiNotes = useMemo(
    () => (activeTab === 'basics' ? sightTargetMidis : targetMidiNote !== null ? [targetMidiNote] : []),
    [activeTab, sightTargetMidis, targetMidiNote]
  );

  // Check optional Python DSP backend status on startup
  useEffect(() => {
    void checkBackendHealth().then((online) => setBackendOnline(online));
  }, []);

  // Load input device list (if user clicks "Yenile" before granting permission, request brief access to reveal real names/IDs)
  const refreshDevices = useCallback(async (requestPermissionIfBlank = false) => {
    try {
      let list = await audioEngine.listInputDevices();
      const allBlank = list.length > 0 && list.every((d) => !d.label);
      if (requestPermissionIfBlank && allBlank && navigator.mediaDevices?.getUserMedia) {
        try {
          const tmp = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
          tmp.getTracks().forEach((t) => t.stop());
          list = await audioEngine.listInputDevices();
        } catch {}
      }
      setDevices(list);
      const lineIn = list.find((d) => /line|hat/i.test(d.label));
      if (lineIn && !selectedDeviceIdRef.current) {
        setSelectedDeviceId(lineIn.deviceId);
      }
    } catch {}
  }, []);

  useEffect(() => {
    void refreshDevices();
  }, [refreshDevices]);

  // User-played notes ONLY (real SA-11 + mouse/PC clicks) — preview playback must NOT auto-complete lessons!
  const userPlayedMidis = useMemo(() => {
    const set = new Set<number>(virtualMidiNotes);
    if (effectivePolyphonicMode) {
      for (const m of detectedChordMidis) set.add(m);
    } else if (detectedMidi !== null) {
      set.add(detectedMidi);
    }
    return Array.from(set);
  }, [virtualMidiNotes, detectedMidi, detectedChordMidis, effectivePolyphonicMode]);

  // Visual 3D keys include both user-played notes AND preview/sequencer notes
  const combinedActiveMidis = useMemo(() => {
    const set = new Set<number>(userPlayedMidis);
    for (const m of seqMidiNotes) set.add(m);
    return Array.from(set);
  }, [userPlayedMidis, seqMidiNotes]);

  // Rising-edge practice evaluation for Education tab (handles legato & alternating passages like Für Elise!)
  useEffect(() => {
    const prevSet = prevEduPlayedSetRef.current;
    const newlyPressed = userPlayedMidis.filter((m) => !prevSet.has(m));
    prevEduPlayedSetRef.current = new Set(userPlayedMidis);

    if (activeTab !== 'education' || targetMidiNote === null || !activePracticeKey) {
      return;
    }
    if (newlyPressed.includes(targetMidiNote)) {
      setProgressMap((prev) => ({
        ...prev,
        [activePracticeKey]: (prev[activePracticeKey] ?? 0) + 1,
      }));
    }
  }, [userPlayedMidis, targetMidiNote, activePracticeKey, activeTab, setProgressMap]);

  const handleVirtualKeyPress = useCallback((k: SA11Key) => {
    const shift = octaveShiftRef.current;
    const shiftedMidi = k.midi + shift * 12;
    const shiftedFreq = k.freq * Math.pow(2, shift);
    // If key was already held at an older octave shift, release old pitch cleanly first
    const prevSounded = activeVirtualMidisRef.current.get(k.midi);
    if (prevSounded !== undefined && prevSounded !== shiftedMidi) {
      audioEngine.noteOff(prevSounded);
    }
    activeVirtualMidisRef.current.set(k.midi, shiftedMidi);
    audioEngine.noteOn(shiftedMidi, selectedToneRef.current);
    setVirtualMidiNotes((prev) => (prev.includes(k.midi) ? prev : [...prev, k.midi]));
    const shiftedOct = Math.floor(shiftedMidi / 12) - 1;
    const noteBase = k.note.replace(/\d+$/, '');
    setDetectedNoteLabel(`${noteBase}${shiftedOct} (${k.solfege.replace(/\d/, '')})`);
    liveTelemetryStore.setPitch(shiftedFreq, 0);
  }, []);

  const handleVirtualKeyRelease = useCallback((k: SA11Key) => {
    if (!activeVirtualMidisRef.current.has(k.midi)) return;
    const sounded = activeVirtualMidisRef.current.get(k.midi)!;
    activeVirtualMidisRef.current.delete(k.midi);
    audioEngine.noteOff(sounded);
    setVirtualMidiNotes((prev) => prev.filter((m) => m !== k.midi));
  }, []);

  const releaseAllVirtualKeys = useCallback(() => {
    if (activeVirtualMidisRef.current.size === 0) return;
    for (const soundedMidi of activeVirtualMidisRef.current.values()) {
      audioEngine.noteOff(soundedMidi);
    }
    activeVirtualMidisRef.current.clear();
    setVirtualMidiNotes([]);
  }, []);

  // PC Keyboard shortcuts for quick testing (A-S-D-F-G-H-J-K etc.) with blur/visibility stuck-note protection
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const tgt = ev.target as HTMLElement | null;
      if (
        tgt instanceof HTMLInputElement ||
        tgt instanceof HTMLSelectElement ||
        tgt instanceof HTMLTextAreaElement ||
        tgt?.isContentEditable
      ) {
        return;
      }
      const keyObj = SA11_KEYS.find((k) => k.pcKey === ev.key.toLowerCase());
      if (keyObj) handleVirtualKeyPress(keyObj);
    };
    const onKeyUp = (ev: KeyboardEvent) => {
      const keyObj = SA11_KEYS.find((k) => k.pcKey === ev.key.toLowerCase());
      if (keyObj) handleVirtualKeyRelease(keyObj);
    };
    const onVisibilityOrBlur = () => {
      releaseAllVirtualKeys();
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onVisibilityOrBlur);
    document.addEventListener('visibilitychange', onVisibilityOrBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onVisibilityOrBlur);
      document.removeEventListener('visibilitychange', onVisibilityOrBlur);
      releaseAllVirtualKeys();
    };
  }, [handleVirtualKeyPress, handleVirtualKeyRelease, releaseAllVirtualKeys]);

  const handleConnectLineIn = useCallback(
    async (overrideDeviceId?: string) => {
      try {
        const targetId = overrideDeviceId !== undefined ? overrideDeviceId : selectedDeviceId;
        await audioEngine.connectLineIn(targetId || undefined);
        if (audioEngine.isConnected()) {
          setIsLineInConnected(true);
          const list = await audioEngine.listInputDevices();
          setDevices(list);
          const activeId = audioEngine.getActiveInputDeviceId();
          const lineIn = list.find((d) => /line|hat/i.test(d.label));
          if (!targetId && lineIn && activeId && lineIn.deviceId !== activeId) {
            try {
              await audioEngine.connectLineIn(lineIn.deviceId);
              if (audioEngine.isConnected()) {
                setSelectedDeviceId(lineIn.deviceId);
              }
            } catch {
              await audioEngine.connectLineIn();
              if (audioEngine.isConnected()) {
                setSelectedDeviceId(audioEngine.getActiveInputDeviceId() ?? activeId);
              }
            }
          } else if (activeId) {
            setSelectedDeviceId(activeId);
          } else if (lineIn && !selectedDeviceId) {
            setSelectedDeviceId(lineIn.deviceId);
          }
        } else {
          setIsLineInConnected(false);
        }
      } catch (e) {
        setIsLineInConnected(false);
        showToast(
          'Line-In ses girişine erişilemedi. Tarayıcı mikrofon/ses iznini onaylayın.\n' + String(e),
          'error'
        );
      }
    },
    [selectedDeviceId]
  );

  const handleDisconnectLineIn = useCallback(() => {
    audioEngine.disconnectLineIn();
    setIsLineInConnected(false);
    resetOnDisconnect();
  }, [resetOnDisconnect]);

  const tabMeta: Record<ActiveTab, { title: string; sub: string }> = {
    basics: {
      title: `Temel Müzik Eğitimi — Giriş Parkuru (25 Adım) & İleri Teori (${ACADEMIC_CURRICULUM.length} Adım)`,
      sub: 'Sıfırdan başlayanlar için Aşama 1–5 (Temel Müzik Sertifikası), ardından Aşama 6–8 ileri armoni, caz, kontrpuan ve makam',
    },
    education: {
      title: 'Repertuvar, Günlük Koç & 100 Ton (Casio SA-11)',
      sub: '20 meşhur eser (Klasik, Film, Türk Müziği), günlük 15 dk çalışma koçu, 100 ton bankası ve hızlı SA-11 alıştırmaları',
    },
    record: {
      title: 'Kayıt Stüdyosu & Otomatik Ses Temizleme',
      sub: 'Casio SA-11 Line-In kaydı, arka planda aktif filtre temizleme ve WAV dışa aktarma',
    },
    maker: {
      title: 'Music Maker — 16-Adım Ritim & Melodi Stüdyosu',
      sub: 'SA-11 ritimleri, klavyeden canlı melodi yazımı ve temizlenmiş kayıt klipleriyle beste yapın',
    },
    hardware: {
      title: 'Donanım Bağlantısı & Casio SA-11 Kılavuzu',
      sub: 'Anakart Mavi Line-In bağlantısı, Windows ses ayarları ve resmi kullanım kılavuzu',
    },
  };

  const selectTab = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined' && window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  }, []);

  const handleOpenSongById = useCallback(
    (songId: string) => {
      const song = FAMOUS_SONGS.find((s) => s.id === songId) ?? FAMOUS_SONGS[0];
      setActivePracticeKey(song.id);
      setActiveSequence(song.midiSequence);
      setActivePracticeLabel(`${song.title} (${song.composer})`);
      setSelectedToneCode(song.recommendedToneCode);
      setProgressMap((prev) => ({ ...prev, [song.id]: 0 }));
      selectTab('education');
    },
    [selectTab, setProgressMap, setSelectedToneCode]
  );

  const handleGoHome = () => {
    selectTab('basics');
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}
      {/* Left Sidebar (Açılır / Kapanır) */}
      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`} aria-hidden={!sidebarOpen}>
        <div className="sidebar-header">
          <button
            type="button"
            className="brand"
            style={{ background: 'transparent', border: 'none', padding: 0, textAlign: 'left' }}
            onClick={handleGoHome}
            title="Ana Sayfaya Dön"
          >
            <div className="brand-mark" aria-hidden="true">
              𝄞
            </div>
            <span>SA-11 Studio</span>
          </button>
          <button
            type="button"
            className="btn btn-sm"
            style={{ padding: '4px 6px', border: 'none', background: 'transparent' }}
            onClick={() => setSidebarOpen(false)}
            title="Yan Paneli Gizle"
            aria-label="Yan Paneli Gizle"
          >
            <PanelLeftClose size={16} color="var(--muted)" aria-hidden="true" />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Ana Modüller">
          <div className="nav-section">Eğitim</div>
          <button
            type="button"
            aria-current={activeTab === 'basics' ? 'page' : undefined}
            className={`nav-item ${activeTab === 'basics' ? 'active' : ''}`}
            onClick={() => selectTab('basics')}
          >
            <GraduationCap size={16} aria-hidden="true" />
            <span>Temel Eğitim</span>
            <span className="nav-badge ok">Sıfırdan</span>
          </button>
          <button
            type="button"
            aria-current={activeTab === 'education' ? 'page' : undefined}
            className={`nav-item ${activeTab === 'education' ? 'active' : ''}`}
            onClick={() => selectTab('education')}
          >
            <BookOpen size={16} aria-hidden="true" />
            <span>Repertuvar &amp; Ton</span>
            <span className="nav-badge">20 Eser</span>
          </button>

          <div className="nav-section" style={{ marginTop: 12 }}>
            Stüdyo &amp; Üretim
          </div>
          <button
            type="button"
            aria-current={activeTab === 'record' ? 'page' : undefined}
            className={`nav-item ${activeTab === 'record' ? 'active' : ''}`}
            onClick={() => selectTab('record')}
          >
            <Mic size={16} aria-hidden="true" />
            <span>Kayıt Stüdyosu</span>
            {takes.length > 0 && <span className="nav-badge ok">{takes.length}</span>}
          </button>
          <button
            type="button"
            aria-current={activeTab === 'maker' ? 'page' : undefined}
            className={`nav-item ${activeTab === 'maker' ? 'active' : ''}`}
            onClick={() => selectTab('maker')}
          >
            <Disc3 size={16} aria-hidden="true" />
            <span>Music Maker</span>
            <span className="nav-badge">16-Step</span>
          </button>

          <div className="nav-section" style={{ marginTop: 12 }}>
            Klavye &amp; Kurulum
          </div>
          <button
            type="button"
            aria-current={activeTab === 'hardware' ? 'page' : undefined}
            className={`nav-item ${activeTab === 'hardware' ? 'active' : ''}`}
            onClick={() => selectTab('hardware')}
          >
            <Cable size={16} aria-hidden="true" />
            <span>Line-In &amp; Kılavuz</span>
            <span className="nav-badge">Mavi Jak</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="status-pill">
            <span className={`dot ${isLineInConnected ? 'ok' : ''}`} />
            <span>Line-In: {isLineInConnected ? 'Bağlı' : 'Sanal Klavye'}</span>
          </div>
          {isLineInConnected && (
            <div className="status-pill">
              <span className="dot ok" />
              <span>Ses İşleme: Aktif ({backendOnline ? 'Python' : 'Otomatik'})</span>
            </div>
          )}
          <button
            type="button"
            className="status-pill"
            style={{
              cursor: 'pointer',
              background: 'transparent',
              border: 'none',
              padding: 0,
              textAlign: 'left',
            }}
            title="3D klavyedeki 0–9 tuşlarından veya Repertuvar > 100 Ton sekmesinden değiştirebilirsiniz"
            onClick={() => {
              setRequestedEduSubTab((prev) => ({ tab: 'tones', nonce: (prev?.nonce ?? 0) + 1 }));
              selectTab('education');
            }}
          >
            <span className="dot accent" />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--text-h)' }}>
                Ton #{selectedTone.code} · {selectedTone.name}
              </span>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>Mod: {selectedTone.category}</span>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && (
              <>
                <button
                  className="btn btn-sm"
                  style={{ padding: '5px 8px' }}
                  onClick={() => setSidebarOpen(true)}
                  title="Yan Paneli Aç"
                  aria-label="Yan Paneli Aç"
                >
                  <PanelLeftOpen size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="brand"
                  style={{ background: 'transparent', border: 'none', padding: 0, textAlign: 'left' }}
                  onClick={handleGoHome}
                  title="Ana Sayfaya Dön"
                >
                  <div className="brand-mark" aria-hidden="true">
                    𝄞
                  </div>
                  <span>SA-11 Studio</span>
                </button>
              </>
            )}
            <div>
              <div className="topbar-title">{tabMeta[activeTab].title}</div>
              <div className="topbar-sub">{tabMeta[activeTab].sub}</div>
            </div>
          </div>

          <div className="topbar-controls">
            {isLineInConnected && <LiveInputMeter />}

            {isLineInConnected && (
              <button
                type="button"
                className="btn btn-sm"
                title="Line-In sesini bilgisayar hoparlöründen canlı dinle"
                onClick={() => {
                  const next = !monitorOutput;
                  setMonitorOutput(next);
                  audioEngine.updateFilterConfig({ monitorOutput: next, monitorGain });
                }}
              >
                {monitorOutput ? <Volume2 size={14} color="var(--ok)" /> : <VolumeX size={14} />}
                Monitör
              </button>
            )}

            {isLineInConnected && monitorOutput && (
              <input
                type="range"
                aria-label="Klavye monitör ses seviyesi"
                min={0.2}
                max={2.5}
                step={0.05}
                value={monitorGain}
                title={`Klavye Monitör Sesi: %${Math.round(monitorGain * 100)}`}
                style={{ width: 78 }}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMonitorGain(val);
                  audioEngine.updateFilterConfig({ monitorGain: val });
                }}
              />
            )}

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              title={theme === 'light' ? 'Karanlık temaya geç' : 'Aydınlık temaya geç'}
              aria-label={theme === 'light' ? 'Karanlık temaya geç' : 'Aydınlık temaya geç'}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            </button>

            {!isLineInConnected ? (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => void handleConnectLineIn()}
              >
                <PlugZap size={14} /> Line-In Bağlan
              </button>
            ) : (
              <button type="button" className="btn btn-sm btn-danger" onClick={handleDisconnectLineIn}>
                <Headphones size={14} /> Bağlantıyı Kes
              </button>
            )}
          </div>
        </header>

        <div
          ref={workspaceBodyRef}
          className={`workspace-body ${isStagePinned && !(activeTab === 'basics' && focusStudyMode) ? 'stage-pinned' : ''}`}
        >
          {/* First-Visit Quick Onboarding Strip (30-second hardware vs virtual choice) */}
          {!onboardingDismissed && (
            <div role="region" aria-label="Hızlı Başlangıç Rehberi" className="onboarding-strip">
              <div className="onboarding-strip-body">
                <Keyboard size={18} color="var(--accent)" style={{ flexShrink: 0 }} aria-hidden="true" />
                <div>
                  <strong style={{ color: 'var(--text-h)' }}>Hoş geldin!</strong> Casio SA-11 klavyen yoksa
                  bile <strong>fare veya bilgisayar klavyesiyle</strong> (
                  <span className="mono">A–S–D–F–G–H–J–K</span>) hemen başlayabilirsin. Adım adım giriş için{' '}
                  <strong>Temel Eğitim (25 Adım)</strong>, meşhur şarkılar ve 100 ton için{' '}
                  <strong>Repertuvar &amp; Ton</strong> sekmesini kullan.
                </div>
              </div>
              <div className="flex-wrap-gap-xs">
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    setOnboardingDismissed(true);
                    setFocusStudyMode(false);
                    selectTab('basics');
                    audioEngine.playShortNote(60, selectedTone, 360);
                    setSeqMidiNotes([60]);
                    if (onboardingTimerRef.current !== null) {
                      window.clearTimeout(onboardingTimerRef.current);
                    }
                    onboardingTimerRef.current = window.setTimeout(() => {
                      onboardingTimerRef.current = null;
                      setSeqMidiNotes([]);
                    }, 380);
                  }}
                >
                  İlk Notanı Çal (1. Adım)
                </button>
                {!isLineInConnected && (
                  <button
                    className="btn btn-sm"
                    onClick={() => {
                      setOnboardingDismissed(true);
                      void handleConnectLineIn();
                    }}
                  >
                    <PlugZap size={13} /> Line-In Bağla
                  </button>
                )}
                <button
                  className="btn btn-sm"
                  style={{ padding: '4px 6px' }}
                  onClick={() => setOnboardingDismissed(true)}
                  title="Karşılama rehberini kapat"
                  aria-label="Karşılama rehberini kapat"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          )}

          {/* Persistent Interactive 3D Casio SA-11 Keyboard (docked cleanly above scrollable tab content when pinned) */}
          {!(activeTab === 'basics' && focusStudyMode) && (
            <div className="stage-slot">
              <ErrorBoundary
                title="3D Casio SA-11 Görünümü Başlatılamadı"
                description="Tarayıcı WebGL bağlamı kesintiye uğradı veya desteklenmiyor. Diğer tüm eğitim, kayıt ve sekanser modülleri çalışmaya devam eder."
              >
                <CasioSA11_3D
                  activeMidiNotes={combinedActiveMidis}
                  targetMidiNote={targetMidiNote}
                  targetMidiNotes={targetMidiNotes}
                  selectedToneCode={selectedToneCode}
                  detectedNoteLabel={detectedNoteLabel}
                  isLineInConnected={isLineInConnected}
                  octaveShift={octaveShift}
                  tuningCents={tuningCents}
                  isCalibrating={isCalibrating}
                  calibrationProgress={calibrationProgress}
                  showKeyLabels={showKeyLabels}
                  isPinned={isStagePinned}
                  onTogglePin={() => setIsStagePinned((p) => !p)}
                  polyphonicMode={effectivePolyphonicMode}
                  onTogglePolyphonicMode={() => setUserPolyphonicOverride(!effectivePolyphonicMode)}
                  physicalVolEstimate={physicalVolEstimate}
                  volFlashDir={volFlashDir}
                  volEventLabel={volEventLabel}
                  autoGainEnabled={autoGainEnabled}
                  onToggleAutoGain={() => setAutoGainEnabled((v) => !v)}
                  learnedBeepHz={learnedBeepHz}
                  isLearningBeep={isLearningBeep}
                  onStartLearnBeep={toggleLearnBeep}
                  onClearLearnedBeep={clearLearnedBeep}
                  isCalibratingVolMax={isCalibratingVolMax}
                  onStartCalibrateVolMax={toggleCalibrateVolMax}
                  onToggleKeyLabels={() => setShowKeyLabels((v) => !v)}
                  onOctaveShiftChange={(s) => {
                    setOctaveShift(s);
                    setTuningCents(0);
                  }}
                  onResetTuning={() => setTuningCents(0)}
                  onStartCalibration={toggleCalibration}
                  onVirtualKeyPress={handleVirtualKeyPress}
                  onVirtualKeyRelease={handleVirtualKeyRelease}
                  onToneDigitClick={(digit) => {
                    // Authentic Casio SA-11 2-digit shift-register tone selection (Manual p.1: e.g. 36 -> press 0 -> 60 -> press 6 -> 06)
                    const nextCode = `${selectedToneCode[1] ?? '0'}${digit}`;
                    setSelectedToneCode(nextCode);
                    // Authentic SA-11 button confirmation click (Tone 79 Typewriter)
                    const clickTone = SA11_TONES[79];
                    audioEngine.playShortNote(72, clickTone, 45);
                  }}
                />
              </ErrorBoundary>
            </div>
          )}

          <main className="scroll-content" ref={scrollContentRef}>
            {/* Active Module */}
            <ErrorBoundary resetKey={activeTab} title="Modül Yüklenirken Hata Oluştu">
              <Suspense
                fallback={
                  <div className="card loading-card" role="status" aria-live="polite">
                    <span className="loading-spinner" aria-hidden="true" />
                    <span>Modül yükleniyor…</span>
                  </div>
                }
              >
                {activeTab === 'basics' && (
                  <NoteReadingLab
                    selectedToneCode={selectedToneCode}
                    userPlayedMidis={userPlayedMidis}
                    progressMap={progressMap}
                    focusStudyMode={focusStudyMode}
                    onToggleFocusStudyMode={() => {
                      const next = !focusStudyMode;
                      setFocusStudyMode(next);
                      setSidebarOpen(!next);
                    }}
                    onEnsureKeyboardVisible={() => {
                      if (focusStudyMode) setFocusStudyMode(false);
                    }}
                    onUpdateStepProgress={(key, step) => {
                      setProgressMap((prev) => ({ ...prev, [key]: step }));
                    }}
                    onPreviewNote={(midi) => setSeqMidiNotes(midi === null ? [] : [midi])}
                    onPreviewChord={(midis) => setSeqMidiNotes(midis)}
                    onSetSightTarget={(midi) => setSightTargetMidis(midi === null ? [] : [midi])}
                    onSetSightTargets={setSightTargetMidis}
                    onChordModeChange={setLessonChordMode}
                    onImportProgressMap={(imported) => setProgressMap(imported)}
                    onSendToMusicMaker={(comp) => {
                      setIncomingCapstone(comp);
                      setActiveTab('maker');
                    }}
                    onStartFirstSong={() => handleOpenSongById('beethoven-ode-to-joy')}
                    onOpenSong={handleOpenSongById}
                  />
                )}

                {activeTab === 'education' && (
                  <EducationPanel
                    selectedToneCode={selectedToneCode}
                    onSelectTone={setSelectedToneCode}
                    requestedSubTab={requestedEduSubTab}
                    activePracticeKey={activePracticeKey}
                    lessonStepIndex={lessonStepIndex}
                    progressMap={progressMap}
                    userPlayedMidis={userPlayedMidis}
                    activePracticeLabel={activePracticeLabel}
                    activeSequence={activeSequence}
                    dailyStats={dailyStats}
                    timerRunning={dailyTimerRunning}
                    onToggleTimer={() => setDailyTimerRunning((v) => !v)}
                    onStartTimer={() => setDailyTimerRunning(true)}
                    onStartLesson={(practiceKey, sequence, label, toneCode, restart = false) => {
                      setActivePracticeKey(practiceKey);
                      setActiveSequence(sequence);
                      setActivePracticeLabel(label);
                      if (toneCode) setSelectedToneCode(toneCode);
                      setProgressMap((prev) => {
                        const existing = prev[practiceKey] ?? 0;
                        const nextVal = restart || existing >= sequence.length ? 0 : existing;
                        return { ...prev, [practiceKey]: nextVal };
                      });
                    }}
                    onResetLessonStep={() => {
                      if (!activePracticeKey) return;
                      setProgressMap((prev) => ({ ...prev, [activePracticeKey]: 0 }));
                    }}
                    onPreviewNote={(midi) => setSeqMidiNotes(midi === null ? [] : [midi])}
                  />
                )}

                {activeTab === 'record' && (
                  <RecordStudioPanel
                    isLineInConnected={isLineInConnected}
                    backendOnline={backendOnline}
                    takes={takes}
                    onConnectLineIn={() => void handleConnectLineIn()}
                    onAddTake={(t) => setTakes((prev) => [t, ...prev])}
                    onUpdateTake={(id, patch) =>
                      setTakes((prev) => {
                        const exists = prev.some((t) => t.id === id);
                        if (!exists) {
                          if (patch.cleanedUrl?.startsWith('blob:')) {
                            URL.revokeObjectURL(patch.cleanedUrl);
                          }
                          return prev;
                        }
                        return prev.map((t) => {
                          if (t.id !== id) return t;
                          if (
                            patch.cleanedUrl &&
                            t.cleanedUrl &&
                            t.cleanedUrl !== patch.cleanedUrl &&
                            t.cleanedUrl.startsWith('blob:')
                          ) {
                            URL.revokeObjectURL(t.cleanedUrl);
                          }
                          return { ...t, ...patch };
                        });
                      })
                    }
                    onDeleteTake={(id) => {
                      setTakes((prev) => {
                        const target = prev.find((t) => t.id === id);
                        if (target) {
                          if (target.rawUrl?.startsWith('blob:')) URL.revokeObjectURL(target.rawUrl);
                          if (target.cleanedUrl?.startsWith('blob:')) URL.revokeObjectURL(target.cleanedUrl);
                        }
                        return prev.filter((t) => t.id !== id);
                      });
                    }}
                  />
                )}

                {activeTab === 'maker' && (
                  <MusicMakerPanel
                    selectedToneCode={selectedToneCode}
                    onSelectTone={setSelectedToneCode}
                    userPlayedMidis={userPlayedMidis}
                    takes={takes}
                    incomingComposition={incomingCapstone}
                    onConsumeIncomingComposition={() => setIncomingCapstone(null)}
                    onSequencerStepNote={(midi) => setSeqMidiNotes(midi === null ? [] : [midi])}
                  />
                )}

                {activeTab === 'hardware' && (
                  <HardwareGuidePanel
                    devices={devices}
                    selectedDeviceId={selectedDeviceId}
                    isLineInConnected={isLineInConnected}
                    onSelectDevice={(id) => {
                      setSelectedDeviceId(id);
                      if (isLineInConnected) {
                        void handleConnectLineIn(id);
                      }
                    }}
                    onRefreshDevices={() => void refreshDevices(true)}
                    onConnect={() => void handleConnectLineIn()}
                    onDisconnect={handleDisconnectLineIn}
                  />
                )}
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>
      </div>
      <ToastHost />
    </div>
  );
}

export default App;
