import { useEffect, useMemo, useRef, useState } from 'react';
import { CasioSA11_3D } from './components/CasioSA11_3D';
import { EducationPanel } from './components/EducationPanel';
import { NoteReadingLab } from './components/NoteReadingLab';
import { RecordedTake, RecordStudioPanel } from './components/RecordStudioPanel';
import { IncomingCapstoneComposition, MusicMakerPanel } from './components/MusicMakerPanel';
import { HardwareGuidePanel } from './components/HardwareGuidePanel';
import { DailyStats } from './components/DailyCoachPanel';
import { SA11_KEYS, SA11_TONES, SA11Key } from './data/sa11Data';
import { ACADEMIC_CURRICULUM } from './data/academicCurriculum';
import { audioEngine, estimateSa11VolumeLevel, VolumeEstimate } from './audio/audioEngine';
import { checkBackendHealth } from './audio/dspClient';
import {
  BookOpen,
  Cable,
  Disc3,
  GraduationCap,
  Headphones,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  PlugZap,
  Volume2,
  VolumeX,
} from 'lucide-react';

type ActiveTab = 'basics' | 'education' | 'record' | 'maker' | 'hardware';

const STORAGE_KEY = 'sa11_studio_state_v1';
const DAILY_STORAGE_KEY = 'sa11_daily_practice_v1';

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
    if (!raw) return { date: today, seconds: 0, streakDays: 0 };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { date: today, seconds: 0, streakDays: 0 };
    }
    const obj = parsed as Record<string, unknown>;
    const savedDate = typeof obj.date === 'string' ? obj.date : '';
    const savedSecs =
      typeof obj.seconds === 'number' && Number.isFinite(obj.seconds) && obj.seconds >= 0
        ? Math.floor(obj.seconds)
        : 0;
    const savedStreak =
      typeof obj.streakDays === 'number' && Number.isFinite(obj.streakDays) && obj.streakDays >= 0
        ? Math.floor(obj.streakDays)
        : 0;

    if (savedDate === today) {
      return { date: today, seconds: savedSecs, streakDays: savedSecs > 0 ? Math.max(1, savedStreak) : savedStreak };
    }
    if (savedDate === getYesterdayStr() && savedSecs > 0) {
      return { date: today, seconds: 0, streakDays: savedStreak };
    }
    return { date: today, seconds: 0, streakDays: 0 };
  } catch {
    return { date: today, seconds: 0, streakDays: 0 };
  }
}

interface SavedState {
  progressMap?: Record<string, number>;
  octaveShift?: number;
  tuningCents?: number;
  selectedToneCode?: string;
  showKeyLabels?: boolean;
  autoGainEnabled?: boolean;
  volRefMaxDb?: number;
  learnedBeepHz?: number | null;
}

function loadSavedState(): SavedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const obj = parsed as Record<string, unknown>;
    const clean: SavedState = {};

    if (obj.progressMap && typeof obj.progressMap === 'object' && !Array.isArray(obj.progressMap)) {
      const pm: Record<string, number> = {};
      for (const [k, v] of Object.entries(obj.progressMap as Record<string, unknown>)) {
        if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
          pm[k] = Math.floor(v);
        }
      }
      clean.progressMap = pm;
    }
    if (typeof obj.octaveShift === 'number' && Number.isFinite(obj.octaveShift)) {
      clean.octaveShift = Math.max(-1, Math.min(1, Math.round(obj.octaveShift)));
    }
    if (typeof obj.tuningCents === 'number' && Number.isFinite(obj.tuningCents)) {
      clean.tuningCents = Math.max(-50, Math.min(50, Math.round(obj.tuningCents)));
    }
    if (typeof obj.selectedToneCode === 'string' && /^\d{2}$/.test(obj.selectedToneCode)) {
      clean.selectedToneCode = obj.selectedToneCode;
    }
    if (typeof obj.showKeyLabels === 'boolean') {
      clean.showKeyLabels = obj.showKeyLabels;
    }
    if (typeof obj.autoGainEnabled === 'boolean') {
      clean.autoGainEnabled = obj.autoGainEnabled;
    }
    if (typeof obj.volRefMaxDb === 'number' && Number.isFinite(obj.volRefMaxDb)) {
      clean.volRefMaxDb = Math.max(-36, Math.min(-2, obj.volRefMaxDb));
    }
    if (typeof obj.learnedBeepHz === 'number' && Number.isFinite(obj.learnedBeepHz) && obj.learnedBeepHz >= 180 && obj.learnedBeepHz <= 4500) {
      clean.learnedBeepHz = Math.round(obj.learnedBeepHz);
    }
    return clean;
  } catch {
    return {};
  }
}

export function App() {
  const initial = useMemo(() => loadSavedState(), []);
  const [activeTab, setActiveTab] = useState<ActiveTab>('basics');
  const [selectedToneCode, setSelectedToneCode] = useState<string>(initial.selectedToneCode ?? '00');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );
  const [dailyStats, setDailyStats] = useState<DailyStats>(() => loadDailyStats());
  const [dailyTimerRunning, setDailyTimerRunning] = useState<boolean>(false);
  const [incomingCapstone, setIncomingCapstone] = useState<IncomingCapstoneComposition | null>(null);
  const [focusStudyMode, setFocusStudyMode] = useState<boolean>(false);
  const [isStagePinned, setIsStagePinned] = useState<boolean>(true);
  const workspaceBodyRef = useRef<HTMLDivElement | null>(null);
  const scrollContentRef = useRef<HTMLElement | null>(null);
  const [octaveShift, setOctaveShift] = useState<number>(initial.octaveShift ?? 0);
  const [tuningCents, setTuningCents] = useState<number>(initial.tuningCents ?? 0);
  const [showKeyLabels, setShowKeyLabels] = useState<boolean>(initial.showKeyLabels ?? false);
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [calibrationProgress, setCalibrationProgress] = useState<number>(0);
  const calibSamplesRef = useRef<number[]>([]);

  // Audio / Line-In state
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [isLineInConnected, setIsLineInConnected] = useState(false);
  const [monitorOutput, setMonitorOutput] = useState(false);
  const [monitorGain, setMonitorGain] = useState(1.25);

  // Real-time pitch / chord detection & active keys (RED on 3D keyboard!)
  const [detectedMidi, setDetectedMidi] = useState<number | null>(null);
  const [detectedChordMidis, setDetectedChordMidis] = useState<number[]>([]);
  const [userPolyphonicOverride, setUserPolyphonicOverride] = useState<boolean | null>(null);
  const [lessonChordMode, setLessonChordMode] = useState<boolean>(false);
  const [detectedNoteLabel, setDetectedNoteLabel] = useState<string | null>(null);
  const [detectedFreqHz, setDetectedFreqHz] = useState<number | null>(null);
  const [detectedCents, setDetectedCents] = useState<number | null>(null);
  const [rmsLevelPct, setRmsLevelPct] = useState(0);

  // Physical Casio SA-11 Volume Detection, Confirmation Beep Detection & Smart AGC
  const [autoGainEnabled, setAutoGainEnabled] = useState<boolean>(initial.autoGainEnabled ?? true);
  const [volRefMaxDb, setVolRefMaxDb] = useState<number>(initial.volRefMaxDb ?? -12);
  const [learnedBeepHz, setLearnedBeepHz] = useState<number | null>(initial.learnedBeepHz ?? null);
  const [physicalVolEstimate, setPhysicalVolEstimate] = useState<VolumeEstimate | null>(null);
  const [volFlashDir, setVolFlashDir] = useState<'up' | 'down' | 'beep' | null>(null);
  const [volEventLabel, setVolEventLabel] = useState<string | null>(null);
  const [isLearningBeep, setIsLearningBeep] = useState(false);
  const [isCalibratingVolMax, setIsCalibratingVolMax] = useState(false);
  const isCalibratingRef = useRef<boolean>(false);
  isCalibratingRef.current = isCalibrating;
  const isLearningBeepRef = useRef<boolean>(false);
  isLearningBeepRef.current = isLearningBeep;
  const isCalibratingVolMaxRef = useRef<boolean>(false);
  isCalibratingVolMaxRef.current = isCalibratingVolMax;
  const volFlashTimerRef = useRef<number | null>(null);
  const volEventTimerRef = useRef<number | null>(null);
  const volRefMaxDbRef = useRef<number>(volRefMaxDb);
  volRefMaxDbRef.current = volRefMaxDb;
  const learnedBeepHzRef = useRef<number | null>(learnedBeepHz);
  learnedBeepHzRef.current = learnedBeepHz;
  const lastNotePeakDbRef = useRef<number | null>(null);
  const lastBeepPeakDbRef = useRef<number | null>(null);
  const lastVolLevelRef = useRef<number | null>(null);

  const triggerVolFeedback = (dir: 'up' | 'down' | 'beep', label: string) => {
    setVolFlashDir(dir);
    setVolEventLabel(label);
    if (volFlashTimerRef.current !== null) window.clearTimeout(volFlashTimerRef.current);
    if (volEventTimerRef.current !== null) window.clearTimeout(volEventTimerRef.current);
    volFlashTimerRef.current = window.setTimeout(() => {
      volFlashTimerRef.current = null;
      setVolFlashDir(null);
    }, 680);
    volEventTimerRef.current = window.setTimeout(() => {
      volEventTimerRef.current = null;
      setVolEventLabel(null);
    }, 2200);
  };

  // Sync Auto-Gain (AGC) setting into live audioEngine immediately
  useEffect(() => {
    audioEngine.updateFilterConfig({ autoGainEnabled });
  }, [autoGainEnabled]);

  useEffect(() => {
    return () => {
      if (volFlashTimerRef.current !== null) window.clearTimeout(volFlashTimerRef.current);
      if (volEventTimerRef.current !== null) window.clearTimeout(volEventTimerRef.current);
    };
  }, []);

  // Reset manual Akor Modu override whenever lesson chord-practice mode changes so lessons auto-enable cleanly
  useEffect(() => {
    setUserPolyphonicOverride(null);
  }, [lessonChordMode, activeTab]);

  const effectivePolyphonicMode =
    userPolyphonicOverride !== null ? userPolyphonicOverride : activeTab === 'basics' && lessonChordMode;

  // Virtual clicks / PC keyboard / Sequencer active notes
  const [virtualMidiNotes, setVirtualMidiNotes] = useState<number[]>([]);
  const [seqMidiNotes, setSeqMidiNotes] = useState<number[]>([]);

  // Background Active Filter DSP backend status
  const [backendOnline, setBackendOnline] = useState(false);

  // Education interactive practice state (starts neutral; activates when user clicks "Pratiği Başlat")
  const [activePracticeKey, setActivePracticeKey] = useState<string | null>(null);
  const [activeSequence, setActiveSequence] = useState<number[] | null>(null);
  const [activePracticeLabel, setActivePracticeLabel] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, number>>(initial.progressMap ?? {});
  const [sightTargetMidis, setSightTargetMidis] = useState<number[]>([]);

  // Reset scroll position cleanly when switching sidebar tabs
  useEffect(() => {
    if (workspaceBodyRef.current) workspaceBodyRef.current.scrollTop = 0;
    if (scrollContentRef.current) scrollContentRef.current.scrollTop = 0;
  }, [activeTab]);

  // Persist user progress, calibration & preferences in localStorage
  useEffect(() => {
    try {
      const payload: SavedState = {
        progressMap,
        octaveShift,
        tuningCents,
        selectedToneCode,
        showKeyLabels,
        autoGainEnabled,
        volRefMaxDb,
        learnedBeepHz,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [progressMap, octaveShift, tuningCents, selectedToneCode, showKeyLabels, autoGainEnabled, volRefMaxDb, learnedBeepHz]);

  // Recorded takes shared between Record Studio & Music Maker
  const [takes, setTakes] = useState<RecordedTake[]>([]);
  const takesRef = useRef<RecordedTake[]>([]);
  takesRef.current = takes;

  // Revoke all Blob URLs when App unmounts to prevent WAV memory leaks
  useEffect(() => {
    return () => {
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
  const tuningCentsRef = useRef(tuningCents);
  tuningCentsRef.current = tuningCents;

  const lessonStepIndex = activePracticeKey ? (progressMap[activePracticeKey] ?? 0) : 0;

  const targetMidiNote =
    activeTab === 'basics'
      ? sightTargetMidis.length === 1
        ? sightTargetMidis[0]
        : null
      : activeTab === 'education' && activeSequence && lessonStepIndex < activeSequence.length
      ? activeSequence[lessonStepIndex]
      : null;

  const targetMidiNotes =
    activeTab === 'basics'
      ? sightTargetMidis
      : targetMidiNote !== null
      ? [targetMidiNote]
      : [];

  // Persistent Daily Practice Timer (keeps running smoothly even when switching tabs!)
  useEffect(() => {
    if (!dailyTimerRunning) return;
    const id = window.setInterval(() => {
      setDailyStats((prev) => {
        const today = getLocalDateStr();
        const isSameDay = prev.date === today;
        const nextSecs = isSameDay ? prev.seconds + 1 : 1;
        const nextStreak = isSameDay
          ? prev.seconds === 0
            ? prev.streakDays + 1
            : Math.max(1, prev.streakDays)
          : prev.date === getYesterdayStr() && prev.seconds > 0
          ? prev.streakDays + 1
          : 1;
        const next: DailyStats = { date: today, seconds: nextSecs, streakDays: nextStreak };
        try {
          localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [dailyTimerRunning]);

  // Check optional Python DSP backend status on startup
  useEffect(() => {
    void checkBackendHealth().then((online) => setBackendOnline(online));
  }, []);

  // Load input device list (if user clicks "Yenile" before granting permission, request brief access to reveal real names/IDs)
  const refreshDevices = async (requestPermissionIfBlank = false) => {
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
      if (lineIn && !selectedDeviceId) {
        setSelectedDeviceId(lineIn.deviceId);
      }
    } catch {}
  };

  useEffect(() => {
    void refreshDevices();
  }, []);

  // Real-time Pitch / Chord Detection loop (50 Hz) with 2-frame onset/release hysteresis
  // Eliminates 1-frame attack-transient wrong-key glitches while keeping ~40ms snappy response!
  useEffect(() => {
    if (!isLineInConnected) {
      setDetectedMidi(null);
      setDetectedChordMidis([]);
      setRmsLevelPct(0);
      setIsCalibrating(false);
      setIsLearningBeep(false);
      setIsCalibratingVolMax(false);
      setPhysicalVolEstimate(null);
      setVolFlashDir(null);
      setVolEventLabel(null);
      setCalibrationProgress(0);
      calibSamplesRef.current = [];
      lastNotePeakDbRef.current = null;
      lastBeepPeakDbRef.current = null;
      lastVolLevelRef.current = null;
      return;
    }
    let pendingMidi: number | null = null;
    let pendingCount = 0;
    let silentCount = 0;
    let stableMidi: number | null = null;

    // Onset-peak volume tracking (first ~120ms of each new note strike — immune to piano decay!)
    let noteOnsetFramesLeft = 0;
    let noteOnsetPeakDb = -96;
    let framesSinceNoteEnd = 20;

    // 5-frame peak accumulator for "Max Ses (5/5)" calibration
    let maxVolCalibFrames = 0;
    let maxVolCalibPeakDb = -96;

    // Post-calibration wait-for-silence latch so decaying tail of calibration note/beep never re-triggers!
    let waitForSilenceAfterCalib = false;
    let postCalibQuietFrames = 0;

    // Casio SA-11 VOLUME button confirmation beep burst state
    let beepBurstFrames = 0;
    let beepPeakDb = -96;
    let beepMatchedFreq: number | null = null;
    let beepSuppressed = false;

    const finalizeNoteVolume = (peakDb: number) => {
      if (!Number.isFinite(peakDb) || peakDb < -56) return;
      // Drive Monitor AGC cleanly from note onset peak (never chasing piano decay tails!)
      audioEngine.applyOnsetAgc(peakDb);
      if (peakDb > volRefMaxDbRef.current + 1.5 && peakDb <= -3.0) {
        const adapted = Number(peakDb.toFixed(1));
        volRefMaxDbRef.current = adapted;
        setVolRefMaxDb(adapted);
      }
      const est = estimateSa11VolumeLevel(peakDb, volRefMaxDbRef.current);
      setPhysicalVolEstimate(est);
      const prevPeak = lastNotePeakDbRef.current;
      const prevLevel = lastVolLevelRef.current;
      if (prevPeak !== null && prevLevel !== null) {
        const delta = peakDb - prevPeak;
        if (delta >= 3.0 && (est.level > prevLevel || delta >= 4.2)) {
          triggerVolFeedback('up', `VOL + · Seviye ${est.level}/5`);
        } else if (delta <= -3.0 && (est.level < prevLevel || delta <= -4.2)) {
          triggerVolFeedback('down', `VOL − · Seviye ${est.level}/5`);
        }
      }
      lastNotePeakDbRef.current = peakDb;
      lastVolLevelRef.current = est.level;
    };

    const finalizeBeepBurst = () => {
      if (!beepSuppressed && beepBurstFrames >= 2 && beepBurstFrames <= 11 && beepPeakDb > -54) {
        const prevBeep = lastBeepPeakDbRef.current;
        const est = estimateSa11VolumeLevel(beepPeakDb, volRefMaxDbRef.current);
        if (prevBeep !== null) {
          const delta = beepPeakDb - prevBeep;
          if (delta >= 1.8) {
            const baseLv = lastVolLevelRef.current ?? est.level;
            const nextLv = Math.min(5, baseLv + 1) as 1 | 2 | 3 | 4 | 5;
            const nextEst: VolumeEstimate = { ...est, level: nextLv, percent: nextLv * 20 };
            setPhysicalVolEstimate(nextEst);
            lastVolLevelRef.current = nextLv;
            triggerVolFeedback('up', `VOL + (Bip · ${nextLv}/5)`);
          } else if (delta <= -1.8) {
            const baseLv = lastVolLevelRef.current ?? est.level;
            const nextLv = Math.max(1, baseLv - 1) as 1 | 2 | 3 | 4 | 5;
            const nextEst: VolumeEstimate = { ...est, level: nextLv, percent: nextLv * 20 };
            setPhysicalVolEstimate(nextEst);
            lastVolLevelRef.current = nextLv;
            triggerVolFeedback('down', `VOL − (Bip · ${nextLv}/5)`);
          } else {
            const curLv = (lastVolLevelRef.current ?? est.level) as 1 | 2 | 3 | 4 | 5;
            const stayEst: VolumeEstimate = { ...est, level: curLv, percent: curLv * 20 };
            setPhysicalVolEstimate(stayEst);
            lastVolLevelRef.current = curLv;
            triggerVolFeedback('beep', `Ses Bipi · ${curLv}/5 (Sınır)`);
          }
        } else {
          setPhysicalVolEstimate(est);
          lastVolLevelRef.current = est.level;
          triggerVolFeedback('beep', `Ses Bipi Algılandı (${beepMatchedFreq ? `${beepMatchedFreq} Hz` : `${est.level}/5`})`);
        }
        lastBeepPeakDbRef.current = beepPeakDb;
      }
      beepBurstFrames = 0;
      beepPeakDb = -96;
      beepMatchedFreq = null;
      beepSuppressed = false;
    };

    const feedBeepCandidate = (beep: ReturnType<typeof audioEngine.analyzeVolumeBeep>) => {
      if (beep.detected) {
        if (beepSuppressed) return;
        beepBurstFrames += 1;
        beepPeakDb = Math.max(beepPeakDb, beep.rmsDb);
        if (beep.freqHz) beepMatchedFreq = beep.freqHz;
        // Guard against sustained non-key hum (>240ms is not a confirmation beep) — latch until silence!
        if (beepBurstFrames > 12) {
          beepSuppressed = true;
          beepBurstFrames = 0;
          beepPeakDb = -96;
          beepMatchedFreq = null;
        }
      } else {
        if (beepBurstFrames > 0) {
          finalizeBeepBurst();
        } else {
          beepSuppressed = false;
        }
      }
    };

    // Per-MIDI hysteresis counters for polyphonic chord mode
    const chordOnCount = new Map<number, number>();
    const chordOffCount = new Map<number, number>();
    const stableChordSet = new Set<number>();

    const timer = window.setInterval(() => {
      // 1-Click "Bip Tanıt" learning mode: capture user's SA-11 VOLUME button beep frequency & level
      if (isLearningBeepRef.current) {
        const cand = audioEngine.measureBeepCandidateHz();
        const pct = Math.max(0, Math.min(100, ((cand.rmsDb + 60) / 60) * 100));
        setRmsLevelPct(pct);
        if (cand.freqHz !== null && cand.rmsDb > Math.max(audioEngine.getNoiseFloorDb() + 7, -50)) {
          setLearnedBeepHz(cand.freqHz);
          learnedBeepHzRef.current = cand.freqHz;
          lastBeepPeakDbRef.current = cand.rmsDb;
          isLearningBeepRef.current = false;
          setIsLearningBeep(false);
          waitForSilenceAfterCalib = true;
          postCalibQuietFrames = 0;
          triggerVolFeedback('beep', `Bip Tanındı: ${cand.freqHz} Hz`);
        }
        return;
      }

      // Wait until the calibration note/beep decays to silence before resuming normal detection
      if (waitForSilenceAfterCalib && !isCalibratingRef.current && !isCalibratingVolMaxRef.current) {
        const probe = audioEngine.analyzeLivePitch(octaveShiftRef.current, tuningCentsRef.current, false);
        const rawDb = probe.rawRmsDb ?? probe.rmsDb;
        setRmsLevelPct(Math.max(0, Math.min(100, ((rawDb + 60) / 60) * 100)));
        if (rawDb < Math.max(audioEngine.getNoiseFloorDb() + 5, -48) && !probe.key) {
          postCalibQuietFrames += 1;
          if (postCalibQuietFrames >= 6) {
            waitForSilenceAfterCalib = false;
            postCalibQuietFrames = 0;
            framesSinceNoteEnd = 20;
            beepBurstFrames = 0;
            beepSuppressed = false;
            // Clear calibration confirmation highlight once user lifts their finger
            setDetectedMidi(null);
            setDetectedChordMidis([]);
          }
        } else {
          postCalibQuietFrames = 0;
        }
        return;
      }

      // If user explicitly taught a beep frequency and no key is currently held, check beep FIRST
      // so an in-band learned beep (180..1080 Hz) is not hijacked as a red piano key!
      if (
        learnedBeepHzRef.current !== null &&
        !isCalibratingRef.current &&
        !isCalibratingVolMaxRef.current &&
        stableMidi === null &&
        stableChordSet.size === 0 &&
        framesSinceNoteEnd >= 6
      ) {
        const learnedBeep = audioEngine.analyzeVolumeBeep(learnedBeepHzRef.current, octaveShiftRef.current);
        if (learnedBeep.detected && learnedBeep.matchedLearned) {
          setRmsLevelPct(Math.max(0, Math.min(100, ((learnedBeep.rmsDb + 60) / 60) * 100)));
          pendingMidi = null;
          pendingCount = 0;
          chordOnCount.clear();
          feedBeepCandidate(learnedBeep);
          return;
        }
      }

      if (effectivePolyphonicMode && !isCalibratingRef.current && !isCalibratingVolMaxRef.current) {
        const chord = audioEngine.analyzeLiveChord(octaveShiftRef.current, tuningCentsRef.current, 4);
        const rawDb = chord.rawRmsDb ?? chord.rmsDb;
        const pct = Math.max(0, Math.min(100, ((rawDb + 60) / 60) * 100));
        setRmsLevelPct(pct);

        const rawSet = new Set<number>(chord.midis);
        let changed = false;
        let newlyStruck = false;

        // Onset hysteresis: confirm note after 2 consecutive agreeing frames
        for (const m of rawSet) {
          chordOffCount.delete(m);
          if (!stableChordSet.has(m)) {
            const c = (chordOnCount.get(m) ?? 0) + 1;
            if (c >= 2) {
              stableChordSet.add(m);
              chordOnCount.delete(m);
              changed = true;
              newlyStruck = true;
            } else {
              chordOnCount.set(m, c);
            }
          }
        }

        // Release hysteresis: drop note after 2 consecutive absent frames
        for (const m of Array.from(chordOnCount.keys())) {
          if (!rawSet.has(m)) chordOnCount.delete(m);
        }
        for (const m of Array.from(stableChordSet)) {
          if (!rawSet.has(m)) {
            const c = (chordOffCount.get(m) ?? 0) + 1;
            if (c >= 2) {
              stableChordSet.delete(m);
              chordOffCount.delete(m);
              changed = true;
            } else {
              chordOffCount.set(m, c);
            }
          }
        }

        if (newlyStruck) {
          noteOnsetFramesLeft = 6;
          noteOnsetPeakDb = rawDb;
          framesSinceNoteEnd = 0;
          beepBurstFrames = 0;
          beepSuppressed = false;
        }
        if (stableChordSet.size > 0) {
          framesSinceNoteEnd = 0;
          if (noteOnsetFramesLeft > 0) {
            noteOnsetPeakDb = Math.max(noteOnsetPeakDb, rawDb);
            noteOnsetFramesLeft -= 1;
            if (noteOnsetFramesLeft === 0) {
              finalizeNoteVolume(noteOnsetPeakDb);
            }
          }
        } else {
          framesSinceNoteEnd += 1;
          if (noteOnsetFramesLeft > 0) {
            finalizeNoteVolume(noteOnsetPeakDb);
            noteOnsetFramesLeft = 0;
          }
          // Check for Casio SA-11 VOLUME button confirmation beep ONLY when truly idle (no pending chord attack!)
          if (framesSinceNoteEnd >= 6 && chordOnCount.size === 0) {
            const beep = audioEngine.analyzeVolumeBeep(learnedBeepHzRef.current, octaveShiftRef.current);
            feedBeepCandidate(beep);
          }
        }

        if (changed) {
          const sortedMidis = Array.from(stableChordSet).sort((a, b) => a - b);
          setDetectedChordMidis(sortedMidis);
          setDetectedMidi(sortedMidis[0] ?? null);
          if (sortedMidis.length > 0) {
            const activeKeys = sortedMidis
              .map((m) => SA11_KEYS.find((k) => k.midi === m))
              .filter((k): k is SA11Key => Boolean(k));
            setDetectedNoteLabel(
              activeKeys.length === 1
                ? `${activeKeys[0].note} (${activeKeys[0].solfege.replace(/\d/, '')})`
                : activeKeys.map((k) => k.solfege.replace(/\d/, '')).join(' + ')
            );
            setDetectedFreqHz(activeKeys[0]?.freq ?? null);
            setDetectedCents(0);
          }
        }
        return;
      }

      const reading = audioEngine.analyzeLivePitch(octaveShiftRef.current, tuningCentsRef.current, isCalibratingRef.current);
      const rawDb = reading.rawRmsDb ?? reading.rmsDb;
      const pct = Math.max(0, Math.min(100, ((rawDb + 60) / 60) * 100));
      setRmsLevelPct(pct);

      // 1-Click "Max Ses (5/5)" Reference Calibration (samples peak across 5 onset frames = ~100ms!)
      if (isCalibratingVolMaxRef.current) {
        if (reading.key && rawDb > -38) {
          maxVolCalibFrames += 1;
          maxVolCalibPeakDb = Math.max(maxVolCalibPeakDb, rawDb);
          if (maxVolCalibFrames >= 5) {
            const locked = Number(Math.max(-32, Math.min(-4, maxVolCalibPeakDb)).toFixed(1));
            setVolRefMaxDb(locked);
            volRefMaxDbRef.current = locked;
            lastNotePeakDbRef.current = locked;
            lastVolLevelRef.current = 5;
            setPhysicalVolEstimate(estimateSa11VolumeLevel(locked, locked));
            maxVolCalibFrames = 0;
            maxVolCalibPeakDb = -96;
            isCalibratingVolMaxRef.current = false;
            setIsCalibratingVolMax(false);
            waitForSilenceAfterCalib = true;
            postCalibQuietFrames = 0;
            triggerVolFeedback('up', `Max Referans: ${locked} dB (5/5)`);
          }
        } else if (maxVolCalibFrames >= 2) {
          const locked = Number(Math.max(-32, Math.min(-4, maxVolCalibPeakDb)).toFixed(1));
          setVolRefMaxDb(locked);
          volRefMaxDbRef.current = locked;
          lastNotePeakDbRef.current = locked;
          lastVolLevelRef.current = 5;
          setPhysicalVolEstimate(estimateSa11VolumeLevel(locked, locked));
          maxVolCalibFrames = 0;
          maxVolCalibPeakDb = -96;
          isCalibratingVolMaxRef.current = false;
          setIsCalibratingVolMax(false);
          waitForSilenceAfterCalib = true;
          postCalibQuietFrames = 0;
          triggerVolFeedback('up', `Max Referans: ${locked} dB (5/5)`);
        }
        return;
      }

      // Stable 10-frame median calibration: user holds leftmost white key (F) for ~0.5s
      if (isCalibratingRef.current) {
        if (reading.freqHz && reading.confidence >= 0.85) {
          const buf = calibSamplesRef.current;
          if (buf.length > 0 && Math.abs(reading.freqHz - buf[buf.length - 1]) / buf[buf.length - 1] > 0.04) {
            calibSamplesRef.current = [reading.freqHz];
          } else {
            buf.push(reading.freqHz);
          }
          setCalibrationProgress(calibSamplesRef.current.length);
          setDetectedFreqHz(reading.freqHz);

          if (calibSamplesRef.current.length >= 10) {
            const sorted = [...calibSamplesRef.current].sort((a, b) => a - b);
            const medianFreq = sorted[Math.floor(sorted.length / 2)];
            const f3 = 174.6141; // Standard F3 (MIDI 53)
            const ratio = medianFreq / f3;
            const oct = Math.max(-1, Math.min(1, Math.round(Math.log2(ratio))));
            const expectedF = f3 * Math.pow(2, oct);
            const centsOffset = Math.max(-50, Math.min(50, Math.round(1200 * Math.log2(medianFreq / expectedF))));

            octaveShiftRef.current = oct;
            tuningCentsRef.current = centsOffset;
            setOctaveShift(oct);
            setTuningCents(centsOffset);
            isCalibratingRef.current = false;
            setIsCalibrating(false);
            setCalibrationProgress(0);
            calibSamplesRef.current = [];
            waitForSilenceAfterCalib = true;
            postCalibQuietFrames = 0;
            setDetectedMidi(53);
            setDetectedNoteLabel(`Kalibre: F${3 + oct}`);
            setDetectedFreqHz(medianFreq);
            setDetectedCents(centsOffset);
          }
        }
        return;
      }

      if (reading.key && reading.freqHz) {
        silentCount = 0;
        const m = reading.key.midi;
        if (m === stableMidi) {
          framesSinceNoteEnd = 0;
          beepBurstFrames = 0;
          beepSuppressed = false;
          pendingMidi = null;
          pendingCount = 0;
          setDetectedFreqHz(reading.freqHz);
          setDetectedCents(reading.cents);
          if (noteOnsetFramesLeft > 0) {
            noteOnsetPeakDb = Math.max(noteOnsetPeakDb, rawDb);
            noteOnsetFramesLeft -= 1;
            if (noteOnsetFramesLeft === 0) {
              finalizeNoteVolume(noteOnsetPeakDb);
            }
          }
        } else if (m === pendingMidi) {
          pendingCount += 1;
          // Confirm new key after 2 consecutive agreeing frames (~40ms)
          if (pendingCount >= 2) {
            stableMidi = m;
            framesSinceNoteEnd = 0;
            beepBurstFrames = 0;
            beepSuppressed = false;
            pendingMidi = null;
            pendingCount = 0;
            noteOnsetFramesLeft = 5;
            noteOnsetPeakDb = rawDb;
            setDetectedMidi(m);
            setDetectedChordMidis([m]);
            setDetectedNoteLabel(`${reading.key.note} (${reading.key.solfege.replace(/\d/, '')})`);
            setDetectedFreqHz(reading.freqHz);
            setDetectedCents(reading.cents);
          }
        } else {
          pendingMidi = m;
          pendingCount = 1;
        }
      } else {
        pendingMidi = null;
        pendingCount = 0;
        silentCount += 1;
        // Require 2 consecutive silent frames (~40ms) before releasing to prevent micro-dropout re-triggers
        if (silentCount >= 2 && stableMidi !== null) {
          if (noteOnsetFramesLeft > 0) {
            finalizeNoteVolume(noteOnsetPeakDb);
            noteOnsetFramesLeft = 0;
          }
          stableMidi = null;
          setDetectedMidi(null);
          setDetectedChordMidis([]);
        }
        if (stableMidi === null) {
          framesSinceNoteEnd += 1;
          // Detect Casio SA-11 VOLUME button confirmation beep when no musical key is held!
          if (framesSinceNoteEnd >= 6) {
            const beep = audioEngine.analyzeVolumeBeep(learnedBeepHzRef.current, octaveShiftRef.current);
            feedBeepCandidate(beep);
          }
        }
      }
    }, 20);

    return () => {
      window.clearInterval(timer);
      setDetectedMidi(null);
      setDetectedChordMidis([]);
    };
  }, [isLineInConnected, effectivePolyphonicMode]);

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
  }, [userPlayedMidis, targetMidiNote, activePracticeKey, activeTab]);

  const handleVirtualKeyPress = (k: SA11Key) => {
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
    setDetectedFreqHz(shiftedFreq);
    setDetectedCents(0);
  };

  const handleVirtualKeyRelease = (k: SA11Key) => {
    if (!activeVirtualMidisRef.current.has(k.midi)) return;
    const sounded = activeVirtualMidisRef.current.get(k.midi)!;
    activeVirtualMidisRef.current.delete(k.midi);
    audioEngine.noteOff(sounded);
    setVirtualMidiNotes((prev) => prev.filter((m) => m !== k.midi));
  };

  const releaseAllVirtualKeys = () => {
    if (activeVirtualMidisRef.current.size === 0) return;
    for (const soundedMidi of activeVirtualMidisRef.current.values()) {
      audioEngine.noteOff(soundedMidi);
    }
    activeVirtualMidisRef.current.clear();
    setVirtualMidiNotes([]);
  };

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
  }, []);

  const handleConnectLineIn = async (overrideDeviceId?: string) => {
    try {
      const targetId = overrideDeviceId !== undefined ? overrideDeviceId : selectedDeviceId;
      await audioEngine.connectLineIn(targetId || undefined);
      if (audioEngine.isConnected()) {
        setIsLineInConnected(true);
        const list = await audioEngine.listInputDevices();
        setDevices(list);
        const activeId = audioEngine.getActiveInputDeviceId();
        const lineIn = list.find((d) => /line|hat/i.test(d.label));
        // If user connected before permission revealed labels and OS default wasn't Line-In, try switching to Line-In safely!
        if (!targetId && lineIn && activeId && lineIn.deviceId !== activeId) {
          try {
            await audioEngine.connectLineIn(lineIn.deviceId);
            if (audioEngine.isConnected()) {
              setSelectedDeviceId(lineIn.deviceId);
            }
          } catch {
            // If matched Line-In endpoint is unplugged/unavailable, restore working OS default cleanly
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
      alert('Line-In ses girişine erişilemedi. Tarayıcı mikrofon/ses iznini onaylayın.\n' + String(e));
    }
  };

  const handleDisconnectLineIn = () => {
    audioEngine.disconnectLineIn();
    setIsLineInConnected(false);
    setIsCalibrating(false);
    setCalibrationProgress(0);
    calibSamplesRef.current = [];
    setDetectedMidi(null);
    setDetectedChordMidis([]);
    setDetectedNoteLabel(null);
    setDetectedFreqHz(null);
    setDetectedCents(null);
  };

  const tabMeta: Record<ActiveTab, { title: string; sub: string }> = {
    basics: {
      title: `Temel Müzik Eğitimi — Sıfırdan Eksiksiz Müzik Teorisi (${ACADEMIC_CURRICULUM.length} Adım)`,
      sub: 'Ses, ritim, Sol & Fa anahtarları, gamlar, modlar, çevrimler, 7’li akorlar, armoni, PLR matematiği ve Beyer/Hanon tekniği',
    },
    education: {
      title: 'Klavye Eğitimi (Casio SA-11) — Dersler, 20 Eser & 100 Ton',
      sub: 'Casio SA-11 klavyeye özel 12 aşamalı ders, 20 meşhur şarkı, günlük çalışma ve tüm 100 ton',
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

  const handleGoHome = () => {
    setActiveTab('basics');
  };

  return (
    <div className="app-shell">
      {/* Left Sidebar (Açılır / Kapanır) */}
      <aside className={`sidebar ${sidebarOpen ? '' : 'collapsed'}`}>
        <div className="sidebar-header">
          <div className="brand" onClick={handleGoHome} title="Ana Sayfaya Dön">
            <div className="brand-mark" aria-hidden="true">𝄞</div>
            <span>SA-11 Studio</span>
          </div>
          <button
            className="btn btn-sm"
            style={{ padding: '4px 6px', border: 'none', background: 'transparent' }}
            onClick={() => setSidebarOpen(false)}
            title="Yan Paneli Gizle"
          >
            <PanelLeftClose size={16} color="var(--muted)" />
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">Eğitim</div>
          <div
            role="button"
            tabIndex={0}
            className={`nav-item ${activeTab === 'basics' ? 'active' : ''}`}
            onClick={() => setActiveTab('basics')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveTab('basics'); } }}
          >
            <GraduationCap size={16} />
            <span>Temel Eğitim</span>
            <span className="nav-badge ok">Sıfırdan</span>
          </div>
          <div
            role="button"
            tabIndex={0}
            className={`nav-item ${activeTab === 'education' ? 'active' : ''}`}
            onClick={() => setActiveTab('education')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveTab('education'); } }}
          >
            <BookOpen size={16} />
            <span>Klavye Eğitimi</span>
            <span className="nav-badge">SA-11</span>
          </div>

          <div className="nav-section" style={{ marginTop: 12 }}>Stüdyo & Üretim</div>
          <div
            role="button"
            tabIndex={0}
            className={`nav-item ${activeTab === 'record' ? 'active' : ''}`}
            onClick={() => setActiveTab('record')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveTab('record'); } }}
          >
            <Mic size={16} />
            <span>Kayıt Stüdyosu</span>
            {takes.length > 0 && <span className="nav-badge ok">{takes.length}</span>}
          </div>
          <div
            role="button"
            tabIndex={0}
            className={`nav-item ${activeTab === 'maker' ? 'active' : ''}`}
            onClick={() => setActiveTab('maker')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveTab('maker'); } }}
          >
            <Disc3 size={16} />
            <span>Music Maker</span>
            <span className="nav-badge">16-Step</span>
          </div>

          <div className="nav-section" style={{ marginTop: 12 }}>Klavye & Kurulum</div>
          <div
            role="button"
            tabIndex={0}
            className={`nav-item ${activeTab === 'hardware' ? 'active' : ''}`}
            onClick={() => setActiveTab('hardware')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActiveTab('hardware'); } }}
          >
            <Cable size={16} />
            <span>Line-In & Kılavuz</span>
            <span className="nav-badge">Mavi Jak</span>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="status-pill">
            <span className={`dot ${isLineInConnected ? 'ok' : ''}`} />
            <span>Line-In: {isLineInConnected ? 'Bağlı' : 'Bağlı Değil'}</span>
          </div>
          <div className="status-pill">
            <span className="dot ok" />
            <span>Ses İşleme: Aktif ({backendOnline ? 'Python' : 'Otomatik'})</span>
          </div>
          <div
            className="status-pill"
            style={{ cursor: 'pointer' }}
            title="3D klavyedeki 0–9 tuşlarından veya Eğitim > 100 Ton sekmesinden değiştirebilirsiniz"
            onClick={() => setActiveTab('education')}
          >
            <span className="dot accent" />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.25 }}>
              <span className="mono" style={{ fontWeight: 700, color: 'var(--text-h)' }}>
                Ton #{selectedTone.code} · {selectedTone.name}
              </span>
              <span style={{ fontSize: 11, color: 'var(--muted)' }}>
                Mod: {selectedTone.category}
              </span>
            </div>
          </div>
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
                >
                  <PanelLeftOpen size={16} />
                </button>
                <div className="brand" onClick={handleGoHome} title="Ana Sayfaya Dön">
                  <div className="brand-mark" aria-hidden="true">𝄞</div>
                  <span>SA-11 Studio</span>
                </div>
              </>
            )}
            <div>
              <div className="topbar-title">{tabMeta[activeTab].title}</div>
              <div className="topbar-sub">{tabMeta[activeTab].sub}</div>
            </div>
          </div>

          <div className="topbar-controls">
            {isLineInConnected && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>GİRİŞ</span>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: `${rmsLevelPct}%` }} />
                </div>
              </div>
            )}

            <button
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

            {monitorOutput && (
              <input
                type="range"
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

            {!isLineInConnected ? (
              <button className="btn btn-sm btn-primary" onClick={() => void handleConnectLineIn()}>
                <PlugZap size={14} /> Line-In Bağlan
              </button>
            ) : (
              <button className="btn btn-sm btn-danger" onClick={handleDisconnectLineIn}>
                <Headphones size={14} /> Bağlantıyı Kes
              </button>
            )}
          </div>
        </header>

        <div
          ref={workspaceBodyRef}
          className={`workspace-body ${isStagePinned && !(activeTab === 'basics' && focusStudyMode) ? 'stage-pinned' : ''}`}
        >
          {/* Persistent Interactive 3D Casio SA-11 Keyboard (docked cleanly above scrollable tab content when pinned) */}
          {!(activeTab === 'basics' && focusStudyMode) && (
            <div className="stage-slot">
              <CasioSA11_3D
                activeMidiNotes={combinedActiveMidis}
                targetMidiNote={targetMidiNote}
                targetMidiNotes={targetMidiNotes}
                selectedToneCode={selectedToneCode}
                detectedNoteLabel={detectedNoteLabel}
                detectedFreqHz={detectedFreqHz}
                detectedCents={detectedCents}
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
                onStartLearnBeep={() => {
                  setIsCalibrating(false);
                  setIsCalibratingVolMax(false);
                  setIsLearningBeep((v) => !v);
                }}
                onClearLearnedBeep={() => {
                  setLearnedBeepHz(null);
                  lastBeepPeakDbRef.current = null;
                }}
                isCalibratingVolMax={isCalibratingVolMax}
                onStartCalibrateVolMax={() => {
                  setIsCalibrating(false);
                  setIsLearningBeep(false);
                  setIsCalibratingVolMax((v) => !v);
                }}
                onToggleKeyLabels={() => setShowKeyLabels((v) => !v)}
                onOctaveShiftChange={(s) => {
                  setOctaveShift(s);
                  setTuningCents(0);
                }}
                onResetTuning={() => setTuningCents(0)}
                onStartCalibration={() => {
                  setIsLearningBeep(false);
                  setIsCalibratingVolMax(false);
                  calibSamplesRef.current = [];
                  setCalibrationProgress(0);
                  setIsCalibrating((prev) => !prev);
                }}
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
            </div>
          )}

          <main className="scroll-content" ref={scrollContentRef}>

          {/* Active Module */}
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
            />
          )}

          {activeTab === 'education' && (
            <EducationPanel
              selectedToneCode={selectedToneCode}
              onSelectTone={setSelectedToneCode}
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
              onAddTake={(t) => setTakes((prev) => [t, ...prev])}
              onUpdateTake={(id, patch) =>
                setTakes((prev) =>
                  prev.map((t) => {
                    if (t.id !== id) return t;
                    if (patch.cleanedUrl && t.cleanedUrl && t.cleanedUrl !== patch.cleanedUrl && t.cleanedUrl.startsWith('blob:')) {
                      URL.revokeObjectURL(t.cleanedUrl);
                    }
                    return { ...t, ...patch };
                  })
                )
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
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
