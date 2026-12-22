import React, { useEffect, useRef, useState } from 'react';
import { SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import { audioEngine, encodeWavPCM16 } from '../audio/audioEngine';
import { synthEngine } from '../audio/synthEngine';
import { RecordedTake } from './RecordStudioPanel';
import { showToast } from './ToastHost';
import { Copy, Disc3, Download, FolderOpen, Play, Plus, Save, Square, Trash2, Upload } from 'lucide-react';

export interface IncomingCapstoneComposition {
  id: number;
  name: string;
  bpm: number;
  melodyA: Array<number | null>;
  melodyB: Array<number | null>;
  toneCode?: string;
}

interface MusicMakerPanelProps {
  selectedToneCode: string;
  onSelectTone?: (code: string) => void;
  userPlayedMidis: number[];
  takes: RecordedTake[];
  incomingComposition?: IncomingCapstoneComposition | null;
  onConsumeIncomingComposition?: () => void;
  onSequencerStepNote: (midi: number | null) => void;
}

type DrumRow = 'kick' | 'snare' | 'hihat' | 'clap';
type PatternSlot = 'A' | 'B' | 'C' | 'D';

interface PatternData {
  drums: Record<DrumRow, boolean[]>;
  melody: Array<number | null>;
}

interface SavedMakerProject {
  id: string;
  name: string;
  updatedAt: string;
  bpm: number;
  selectedToneCode?: string;
  playMode: 'pattern' | 'song';
  songChain: PatternSlot[];
  patterns: Record<PatternSlot, PatternData>;
}

const MAKER_PROJECTS_STORAGE_KEY = 'sa11_maker_projects_v1';
const PATTERN_SLOTS: PatternSlot[] = ['A', 'B', 'C', 'D'];

const DRUM_ROWS: Array<{ id: DrumRow; label: string; color: string }> = [
  { id: 'kick', label: 'Kick (Bas Davul)', color: '#3d5afe' },
  { id: 'snare', label: 'Snare (Trampet)', color: '#eb5757' },
  { id: 'hihat', label: 'Hi-Hat (Zil)', color: '#2f9e6e' },
  { id: 'clap', label: 'Clap / Rim', color: '#d97706' },
];

const DEFAULT_DRUMS: Record<DrumRow, boolean[]> = {
  kick: [
    true,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
  ],
  snare: [
    false,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
  ],
  hihat: [
    true,
    false,
    true,
    false,
    true,
    false,
    true,
    false,
    true,
    false,
    true,
    false,
    true,
    false,
    true,
    true,
  ],
  clap: [
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    false,
    true,
    false,
    false,
    false,
  ],
};

const DEFAULT_MELODY_A: Array<number | null> = [
  60,
  null,
  64,
  null,
  67,
  null,
  72,
  null,
  71,
  null,
  67,
  null,
  64,
  null,
  62,
  null,
];

const DEFAULT_MELODY_B: Array<number | null> = [
  67,
  null,
  71,
  null,
  74,
  null,
  72,
  null,
  69,
  null,
  72,
  null,
  65,
  null,
  67,
  null,
];

function cloneDrums(d: Record<DrumRow, boolean[]>): Record<DrumRow, boolean[]> {
  return {
    kick: [...d.kick],
    snare: [...d.snare],
    hihat: [...d.hihat],
    clap: [...d.clap],
  };
}

function createDefaultPatterns(): Record<PatternSlot, PatternData> {
  return {
    A: { drums: cloneDrums(DEFAULT_DRUMS), melody: [...DEFAULT_MELODY_A] },
    B: { drums: cloneDrums(DEFAULT_DRUMS), melody: [...DEFAULT_MELODY_B] },
    C: { drums: cloneDrums(DEFAULT_DRUMS), melody: Array(16).fill(null) },
    D: { drums: cloneDrums(DEFAULT_DRUMS), melody: Array(16).fill(null) },
  };
}

function sanitizePatternData(raw: unknown, fallback: PatternData): PatternData {
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Partial<PatternData>;
  const drums: Record<DrumRow, boolean[]> = {
    kick: Array.isArray(obj.drums?.kick)
      ? Array.from({ length: 16 }, (_, i) => Boolean(obj.drums!.kick[i]))
      : [...fallback.drums.kick],
    snare: Array.isArray(obj.drums?.snare)
      ? Array.from({ length: 16 }, (_, i) => Boolean(obj.drums!.snare[i]))
      : [...fallback.drums.snare],
    hihat: Array.isArray(obj.drums?.hihat)
      ? Array.from({ length: 16 }, (_, i) => Boolean(obj.drums!.hihat[i]))
      : [...fallback.drums.hihat],
    clap: Array.isArray(obj.drums?.clap)
      ? Array.from({ length: 16 }, (_, i) => Boolean(obj.drums!.clap[i]))
      : [...fallback.drums.clap],
  };
  const melody: Array<number | null> = Array.isArray(obj.melody)
    ? Array.from({ length: 16 }, (_, i) => {
        const v = obj.melody![i];
        return typeof v === 'number' && Number.isFinite(v) && v >= 53 && v <= 84 ? Math.round(v) : null;
      })
    : [...fallback.melody];
  return { drums, melody };
}

function sanitizeProject(raw: unknown): SavedMakerProject | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<SavedMakerProject>;
  const defaults = createDefaultPatterns();
  const patterns: Record<PatternSlot, PatternData> = {
    A: sanitizePatternData(obj.patterns?.A, defaults.A),
    B: sanitizePatternData(obj.patterns?.B, defaults.B),
    C: sanitizePatternData(obj.patterns?.C, defaults.C),
    D: sanitizePatternData(obj.patterns?.D, defaults.D),
  };
  const rawChain = Array.isArray(obj.songChain)
    ? obj.songChain.filter((s): s is PatternSlot => PATTERN_SLOTS.includes(s as PatternSlot)).slice(0, 8)
    : [];
  return {
    id: typeof obj.id === 'string' && obj.id.trim() ? obj.id : `proj-${Date.now()}`,
    name: typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim().slice(0, 48) : 'İsimsiz Beste',
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
    bpm:
      typeof obj.bpm === 'number' && Number.isFinite(obj.bpm)
        ? Math.max(70, Math.min(160, Math.round(obj.bpm)))
        : 112,
    selectedToneCode:
      typeof obj.selectedToneCode === 'string' && /^\d{2}$/.test(obj.selectedToneCode)
        ? obj.selectedToneCode
        : undefined,
    playMode: obj.playMode === 'song' ? 'song' : 'pattern',
    songChain: rawChain.length > 0 ? rawChain : ['A', 'B'],
    patterns,
  };
}

function loadSavedProjects(): SavedMakerProject[] {
  try {
    const raw = localStorage.getItem(MAKER_PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(sanitizeProject).filter((p): p is SavedMakerProject => p !== null);
  } catch {
    return [];
  }
}

export const MusicMakerPanel: React.FC<MusicMakerPanelProps> = React.memo(
  ({
    selectedToneCode,
    onSelectTone,
    userPlayedMidis,
    takes,
    incomingComposition,
    onConsumeIncomingComposition,
    onSequencerStepNote,
  }) => {
    const [bpm, setBpm] = useState(112);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentStep, setCurrentStep] = useState(-1);
    const [patterns, setPatterns] = useState<Record<PatternSlot, PatternData>>(() => createDefaultPatterns());
    const [activeSlot, setActiveSlot] = useState<PatternSlot>('A');
    const [playMode, setPlayMode] = useState<'pattern' | 'song'>('pattern');
    const [songChain, setSongChain] = useState<PatternSlot[]>(['A', 'B']);
    const [playingChainIdx, setPlayingChainIdx] = useState<number>(-1);
    const [liveCaptureStep, setLiveCaptureStep] = useState<number | null>(null);
    const [exporting, setExporting] = useState(false);

    // Project save/load state
    const [projectName, setProjectName] = useState('SA-11 İlk Bestem');
    const [savedProjects, setSavedProjects] = useState<SavedMakerProject[]>(() => loadSavedProjects());
    const [selectedProjectId, setSelectedProjectId] = useState<string>('');
    const [statusMsg, setStatusMsg] = useState<string | null>(null);
    const importInputRef = useRef<HTMLInputElement | null>(null);

    const activePattern = patterns[activeSlot];
    const drums = activePattern.drums;
    const melody = activePattern.melody;

    const stepRef = useRef(0);
    const chainIdxRef = useRef(0);
    const prevCapturedRef = useRef<Set<number>>(new Set());
    const patternsRef = useRef(patterns);
    const activeSlotRef = useRef(activeSlot);
    const playModeRef = useRef(playMode);
    const songChainRef = useRef(songChain);
    const toneRef = useRef(selectedToneCode);
    const bpmRef = useRef(bpm);
    const isMountedRef = useRef(true);
    const statusTimerRef = useRef<number | null>(null);
    const onSequencerStepNoteRef = useRef(onSequencerStepNote);

    patternsRef.current = patterns;
    activeSlotRef.current = activeSlot;
    playModeRef.current = playMode;
    songChainRef.current = songChain;
    toneRef.current = selectedToneCode;
    bpmRef.current = bpm;
    onSequencerStepNoteRef.current = onSequencerStepNote;

    const flashStatus = (msg: string) => {
      setStatusMsg(msg);
      if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
      statusTimerRef.current = window.setTimeout(() => {
        statusTimerRef.current = null;
        if (isMountedRef.current) setStatusMsg(null);
      }, 2800);
    };

    useEffect(() => {
      isMountedRef.current = true;
      return () => {
        isMountedRef.current = false;
        if (statusTimerRef.current !== null) window.clearTimeout(statusTimerRef.current);
      };
    }, []);

    // Persist saved projects list cleanly
    useEffect(() => {
      try {
        localStorage.setItem(MAKER_PROJECTS_STORAGE_KEY, JSON.stringify(savedProjects));
      } catch {}
    }, [savedProjects]);

    const updateActivePattern = (updater: (prev: PatternData) => PatternData) => {
      setPatterns((prev) => ({
        ...prev,
        [activeSlot]: updater(prev[activeSlot]),
      }));
    };

    // Record any newly pressed key (real Casio SA-11 Line-In OR 3D virtual/PC keyboard!) into the armed step
    useEffect(() => {
      const prevSet = prevCapturedRef.current;
      const newlyPressed = userPlayedMidis.filter((m) => !prevSet.has(m));
      prevCapturedRef.current = new Set(userPlayedMidis);

      if (liveCaptureStep !== null && newlyPressed.length > 0) {
        const noteToStore = newlyPressed[0];
        setPatterns((prev) => {
          const cur = prev[activeSlot];
          const nextMel = [...cur.melody];
          nextMel[liveCaptureStep] = noteToStore;
          return { ...prev, [activeSlot]: { ...cur, melody: nextMel } };
        });
        setLiveCaptureStep((prev) => (prev !== null ? (prev + 1) % 16 : null));
      }
    }, [userPlayedMidis, liveCaptureStep, activeSlot]);

    // Live 16-step Web Audio lookahead sequencer (sample-accurate AudioContext.currentTime clock, zero drift)
    useEffect(() => {
      if (!isPlaying) {
        setCurrentStep(-1);
        setPlayingChainIdx(-1);
        onSequencerStepNoteRef.current(null);
        return;
      }

      const ctx = audioEngine.ensureContext();
      let cancelled = false;
      const lookaheadSec = 0.1;
      const schedulePollMs = 25;
      let nextNoteTime = ctx.currentTime + 0.03;

      const uiQueue: Array<{ time: number; step: number; chainIdx: number; midi: number | null }> = [];
      let rafId: number | null = null;

      const scheduleStep = (time: number) => {
        const stepSec = 60 / Math.max(40, bpmRef.current) / 4;
        const s = stepRef.current;
        const isSong = playModeRef.current === 'song';
        const chain = songChainRef.current.length > 0 ? songChainRef.current : (['A'] as PatternSlot[]);
        const cIdx = isSong ? chainIdxRef.current % chain.length : -1;
        const slot: PatternSlot = isSong ? chain[cIdx] : activeSlotRef.current;
        const pat = patternsRef.current[slot];

        for (const row of DRUM_ROWS) {
          if (pat.drums[row.id][s]) {
            audioEngine.playDrumHit(row.id, time);
          }
        }

        const midi = pat.melody[s];
        if (midi !== null) {
          const tone = SA11_TONES.find((t) => t.code === toneRef.current) ?? SA11_TONES[0];
          audioEngine.scheduleNoteAt(midi, tone, time, Math.max(0.12, stepSec * 0.85), 0.55);
        }

        uiQueue.push({ time, step: s, chainIdx: cIdx, midi });

        const nextStep = (s + 1) % 16;
        stepRef.current = nextStep;
        if (nextStep === 0 && isSong) {
          chainIdxRef.current = (cIdx + 1) % chain.length;
        }
        nextNoteTime += stepSec;
      };

      const scheduler = () => {
        if (cancelled) return;
        // Recover gracefully if tab was backgrounded and clock jumped ahead
        if (nextNoteTime < ctx.currentTime - 0.15) {
          nextNoteTime = ctx.currentTime + 0.02;
        }
        while (nextNoteTime < ctx.currentTime + lookaheadSec) {
          scheduleStep(nextNoteTime);
        }
      };

      let lastShownStep = -1;
      let lastShownChain = -2;
      const drawPlayhead = () => {
        if (cancelled) return;
        const now = ctx.currentTime;
        let latest: { time: number; step: number; chainIdx: number; midi: number | null } | null = null;
        while (uiQueue.length > 0 && uiQueue[0].time <= now + 0.01) {
          latest = uiQueue.shift()!;
        }
        if (latest && (latest.step !== lastShownStep || latest.chainIdx !== lastShownChain)) {
          lastShownStep = latest.step;
          lastShownChain = latest.chainIdx;
          setCurrentStep(latest.step);
          setPlayingChainIdx(latest.chainIdx);
          onSequencerStepNoteRef.current(latest.midi);
        }
        rafId = window.requestAnimationFrame(drawPlayhead);
      };

      scheduler();
      const timerId = window.setInterval(scheduler, schedulePollMs);
      rafId = window.requestAnimationFrame(drawPlayhead);

      return () => {
        cancelled = true;
        window.clearInterval(timerId);
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        onSequencerStepNoteRef.current(null);
      };
    }, [isPlaying]);

    const toggleDrum = (row: DrumRow, idx: number) => {
      updateActivePattern((prev) => ({
        ...prev,
        drums: {
          ...prev.drums,
          [row]: prev.drums[row].map((v, i) => (i === idx ? !v : v)),
        },
      }));
    };

    const applyRhythmPreset = (preset: 'rock' | 'disco' | 'bossa') => {
      if (preset === 'rock') {
        setBpm(116);
        updateActivePattern((prev) => ({ ...prev, drums: cloneDrums(DEFAULT_DRUMS) }));
      } else if (preset === 'disco') {
        setBpm(124);
        updateActivePattern((prev) => ({
          ...prev,
          drums: {
            kick: [
              true,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
            ],
            snare: [
              false,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
              false,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
            ],
            hihat: [
              false,
              false,
              true,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
              true,
              false,
            ],
            clap: [
              false,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
              false,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
            ],
          },
        }));
      } else {
        setBpm(104);
        updateActivePattern((prev) => ({
          ...prev,
          drums: {
            kick: [
              true,
              false,
              false,
              true,
              false,
              false,
              true,
              false,
              false,
              false,
              true,
              false,
              false,
              true,
              false,
              false,
            ],
            snare: [
              false,
              false,
              true,
              false,
              false,
              true,
              false,
              false,
              true,
              false,
              false,
              true,
              false,
              false,
              true,
              false,
            ],
            hihat: [
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
              true,
            ],
            clap: [
              false,
              false,
              false,
              false,
              false,
              false,
              true,
              false,
              false,
              false,
              false,
              false,
              false,
              false,
              false,
              false,
            ],
          },
        }));
      }
    };

    const copySlotToNext = () => {
      const idx = PATTERN_SLOTS.indexOf(activeSlot);
      const targetSlot = PATTERN_SLOTS[(idx + 1) % PATTERN_SLOTS.length];
      setPatterns((prev) => ({
        ...prev,
        [targetSlot]: {
          drums: cloneDrums(prev[activeSlot].drums),
          melody: [...prev[activeSlot].melody],
        },
      }));
      setActiveSlot(targetSlot);
      flashStatus(`Desen ${activeSlot} → Desen ${targetSlot} üzerine kopyalandı.`);
    };

    const handleSaveProject = () => {
      const trimmed = projectName.trim() || 'SA-11 Bestem';
      const existing = savedProjects.find(
        (p) => p.name.toLocaleLowerCase('tr-TR') === trimmed.toLocaleLowerCase('tr-TR')
      );
      const entry: SavedMakerProject = {
        id: existing ? existing.id : `proj-${Date.now()}`,
        name: trimmed,
        updatedAt: new Date().toISOString(),
        bpm,
        selectedToneCode,
        playMode,
        songChain: [...songChain],
        patterns: {
          A: { drums: cloneDrums(patterns.A.drums), melody: [...patterns.A.melody] },
          B: { drums: cloneDrums(patterns.B.drums), melody: [...patterns.B.melody] },
          C: { drums: cloneDrums(patterns.C.drums), melody: [...patterns.C.melody] },
          D: { drums: cloneDrums(patterns.D.drums), melody: [...patterns.D.melody] },
        },
      };
      setSavedProjects((prev) => [entry, ...prev.filter((p) => p.id !== entry.id)].slice(0, 20));
      setSelectedProjectId(entry.id);
      flashStatus(`"${trimmed}" (Ton #${selectedToneCode}) tarayıcıya kaydedildi.`);
    };

    const applyProjectData = (proj: SavedMakerProject) => {
      setIsPlaying(false);
      setProjectName(proj.name);
      setBpm(proj.bpm);
      if (proj.selectedToneCode && onSelectTone) {
        onSelectTone(proj.selectedToneCode);
      }
      setPlayMode(proj.playMode);
      setSongChain([...proj.songChain]);
      setPatterns({
        A: { drums: cloneDrums(proj.patterns.A.drums), melody: [...proj.patterns.A.melody] },
        B: { drums: cloneDrums(proj.patterns.B.drums), melody: [...proj.patterns.B.melody] },
        C: { drums: cloneDrums(proj.patterns.C.drums), melody: [...proj.patterns.C.melody] },
        D: { drums: cloneDrums(proj.patterns.D.drums), melody: [...proj.patterns.D.melody] },
      });
      setActiveSlot(proj.songChain[0] ?? 'A');
    };

    const onSelectToneRef = useRef(onSelectTone);
    onSelectToneRef.current = onSelectTone;
    const onConsumeIncomingCompositionRef = useRef(onConsumeIncomingComposition);
    onConsumeIncomingCompositionRef.current = onConsumeIncomingComposition;

    // Load composition sent directly from Step 42 Capstone Workshop
    useEffect(() => {
      if (!incomingComposition) return;
      setIsPlaying(false);
      setProjectName(incomingComposition.name);
      setBpm(Math.max(70, Math.min(160, incomingComposition.bpm)));
      if (incomingComposition.toneCode && onSelectToneRef.current) {
        onSelectToneRef.current(incomingComposition.toneCode);
      }
      setPatterns((prev) => ({
        ...prev,
        A: { drums: cloneDrums(prev.A.drums), melody: incomingComposition.melodyA.slice(0, 16) },
        B: { drums: cloneDrums(prev.B.drums), melody: incomingComposition.melodyB.slice(0, 16) },
      }));
      setPlayMode('song');
      setSongChain(['A', 'B']);
      setActiveSlot('A');
      setSelectedProjectId('');
      flashStatus(`"${incomingComposition.name}" Adım 42’den Desen A→B’ye aktarıldı!`);
      onConsumeIncomingCompositionRef.current?.();
    }, [incomingComposition]);

    const handleLoadSelectedProject = () => {
      const found = savedProjects.find((p) => p.id === selectedProjectId);
      if (!found) return;
      applyProjectData(found);
      flashStatus(`"${found.name}" yüklendi.`);
    };

    const handleDeleteSelectedProject = () => {
      const found = savedProjects.find((p) => p.id === selectedProjectId);
      if (!found) return;
      setSavedProjects((prev) => prev.filter((p) => p.id !== found.id));
      setSelectedProjectId('');
      flashStatus(`"${found.name}" silindi.`);
    };

    const handleExportJson = () => {
      const payload: SavedMakerProject = {
        id: `export-${Date.now()}`,
        name: projectName.trim() || 'SA11_Proje',
        updatedAt: new Date().toISOString(),
        bpm,
        selectedToneCode,
        playMode,
        songChain: [...songChain],
        patterns,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${payload.name.replace(/[^a-zA-Z0-9_-]+/g, '_')}.sa11.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      flashStatus('Proje JSON dosyası indirildi.');
    };

    const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        const clean = sanitizeProject(parsed);
        if (!clean) {
          flashStatus('Geçersiz proje JSON dosyası.');
          return;
        }
        applyProjectData(clean);
        setSelectedProjectId('');
        flashStatus(`"${clean.name}" JSON dosyasından yüklendi.`);
      } catch {
        flashStatus('JSON dosyası okunamadı.');
      }
    };

    const handleExportWav = async () => {
      setExporting(true);
      try {
        const sr = 44100;
        const stepSec = 60 / bpm / 4;
        const barsToRender: PatternSlot[] =
          playMode === 'song' && songChain.length > 0 ? songChain : [activeSlot, activeSlot];
        const totalSec = stepSec * 16 * barsToRender.length + 0.6;
        const offline = new OfflineAudioContext(1, Math.ceil(sr * totalSec), sr);

        // Master bus headroom + soft limiter so simultaneous 5-track steps never hard-clip!
        const masterGain = offline.createGain();
        masterGain.gain.value = 0.72;
        const masterComp = offline.createDynamicsCompressor();
        masterComp.threshold.value = -6;
        masterComp.knee.value = 12;
        masterComp.ratio.value = 6;
        masterComp.attack.value = 0.003;
        masterComp.release.value = 0.12;
        masterGain.connect(masterComp);
        masterComp.connect(offline.destination);

        const tone = SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0];

        for (let barIdx = 0; barIdx < barsToRender.length; barIdx++) {
          const pat = patterns[barsToRender[barIdx]];
          for (let s = 0; s < 16; s++) {
            const t0 = (barIdx * 16 + s) * stepSec;

            for (const row of DRUM_ROWS) {
              if (pat.drums[row.id][s]) {
                audioEngine.scheduleDrumHit(offline, row.id, t0, masterGain);
              }
            }

            const midi = pat.melody[s];
            if (midi !== null) {
              const dur = Math.max(0.14, stepSec * 0.9);
              synthEngine.scheduleNote(offline, midi, t0, dur, tone, 0.58, masterGain);
            }
          }
        }

        const rendered = await offline.startRendering();
        if (!isMountedRef.current) return;
        const wavBlob = encodeWavPCM16([rendered.getChannelData(0)], sr);
        const url = URL.createObjectURL(wavBlob);
        const a = document.createElement('a');
        a.href = url;
        const safeName = (projectName.trim() || 'SA11_Beste').replace(/[^a-zA-Z0-9_-]+/g, '_');
        a.download = `${safeName}_${bpm}BPM_${playMode === 'song' ? songChain.join('') : activeSlot}.wav`;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      } catch (e) {
        if (isMountedRef.current) {
          showToast(
            e instanceof Error ? `WAV dışa aktarma hatası: ${e.message}` : 'WAV dışa aktarma başarısız oldu.',
            'error'
          );
        }
      } finally {
        if (isMountedRef.current) {
          setExporting(false);
        }
      }
    };

    const visibleStepHighlight =
      playMode === 'pattern' || (playingChainIdx >= 0 && songChain[playingChainIdx] === activeSlot)
        ? currentStep
        : -1;

    const [confirmDeleteProject, setConfirmDeleteProject] = useState(false);

    useEffect(() => {
      if (!confirmDeleteProject) return;
      const tid = window.setTimeout(() => setConfirmDeleteProject(false), 3500);
      return () => window.clearTimeout(tid);
    }, [confirmDeleteProject]);

    useEffect(() => {
      setConfirmDeleteProject(false);
    }, [selectedProjectId]);

    // Spacebar play/stop shortcut for the 16-step sequencer
    useEffect(() => {
      const onKeyDown = (ev: KeyboardEvent) => {
        if (ev.code !== 'Space' || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        const tgt = ev.target as HTMLElement | null;
        if (
          tgt instanceof HTMLInputElement ||
          tgt instanceof HTMLSelectElement ||
          tgt instanceof HTMLTextAreaElement ||
          tgt instanceof HTMLButtonElement ||
          tgt instanceof HTMLAnchorElement ||
          tgt?.isContentEditable
        ) {
          return;
        }
        ev.preventDefault();
        setIsPlaying((prev) => {
          if (!prev) {
            stepRef.current = 0;
            chainIdxRef.current = 0;
          }
          return !prev;
        });
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Transport Bar */}
        <div
          className="card"
          style={{
            padding: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <button
              className={`btn ${isPlaying ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => {
                if (!isPlaying) {
                  stepRef.current = 0;
                  chainIdxRef.current = 0;
                }
                setIsPlaying(!isPlaying);
              }}
            >
              {isPlaying ? (
                <>
                  <Square size={14} /> Durdur
                </>
              ) : (
                <>
                  <Play size={14} /> {playMode === 'song' ? 'Şarkıyı Çal' : 'Deseni Çal'}
                </>
              )}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 12.5, fontWeight: 600 }}>Tempo (BPM):</span>
              <input
                type="range"
                aria-label="Sekanser temposu (BPM)"
                min={70}
                max={160}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
              />
              <span className="chip mono">{bpm} BPM</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className="btn btn-sm" onClick={() => applyRhythmPreset('rock')}>
              SA-11 Rock
            </button>
            <button className="btn btn-sm" onClick={() => applyRhythmPreset('disco')}>
              SA-11 Disco
            </button>
            <button className="btn btn-sm" onClick={() => applyRhythmPreset('bossa')}>
              SA-11 Bossa Nova
            </button>
            <button
              className="btn btn-sm btn-primary"
              disabled={exporting}
              onClick={() => void handleExportWav()}
            >
              <Download size={13} />{' '}
              {exporting
                ? 'Hazırlanıyor...'
                : playMode === 'song'
                  ? `Şarkı WAV (${songChain.length} Ölçü)`
                  : 'WAV İndir'}
            </button>
            <button
              className={`btn btn-sm ${liveCaptureStep !== null ? 'btn-danger' : 'btn-ok'}`}
              onClick={() => setLiveCaptureStep(liveCaptureStep !== null ? null : 0)}
            >
              <Plus size={13} />{' '}
              {liveCaptureStep !== null
                ? `Klavyeden Adım #${liveCaptureStep + 1} Dinleniyor...`
                : 'SA-11 Klavyeden Melodi Yaz'}
            </button>
          </div>
        </div>

        {/* Multi-Bar Song Mode (A / B / C / D) & Project Save / Load Bar */}
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-h)' }}>Desenler:</span>
              <div className="segmented-control">
                {PATTERN_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    className={`seg-btn ${activeSlot === slot ? 'active' : ''}`}
                    onClick={() => setActiveSlot(slot)}
                  >
                    Desen {slot}
                  </button>
                ))}
              </div>
              <button
                className="btn btn-sm"
                onClick={copySlotToNext}
                title="Aktif deseni sıradaki slota kopyala"
              >
                <Copy size={12} /> Sonraki Slota Kopyala
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <div className="segmented-control">
                <button
                  className={`seg-btn ${playMode === 'pattern' ? 'active' : ''}`}
                  onClick={() => setPlayMode('pattern')}
                >
                  Tek Desen
                </button>
                <button
                  className={`seg-btn ${playMode === 'song' ? 'active' : ''}`}
                  onClick={() => {
                    chainIdxRef.current = 0;
                    setPlayMode('song');
                  }}
                >
                  Şarkı Zinciri ({songChain.join('→')})
                </button>
              </div>
            </div>
          </div>

          {playMode === 'song' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                flexWrap: 'wrap',
                padding: '8px 10px',
                borderRadius: 8,
                background: 'var(--panel)',
                border: '1px solid var(--border)',
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)' }}>Ölçü Sırası:</span>
              {songChain.map((slot, idx) => {
                const isBarPlaying = isPlaying && playingChainIdx === idx;
                return (
                  <div
                    key={`${slot}-${idx}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}
                  >
                    <button
                      className={`btn btn-sm ${isBarPlaying ? 'btn-primary' : ''}`}
                      style={{
                        padding: '3px 9px',
                        fontSize: 12,
                        fontWeight: 700,
                        borderColor: isBarPlaying ? 'var(--accent)' : undefined,
                      }}
                      onClick={() => setActiveSlot(slot)}
                      title={`Desen ${slot} düzenle`}
                    >
                      {idx + 1}. {slot}
                    </button>
                    {songChain.length > 1 && (
                      <button
                        className="btn btn-sm"
                        style={{ padding: '2px 5px', fontSize: 11, color: 'var(--muted)' }}
                        aria-label={`Zincirden ${idx + 1}. ölçüyü çıkar`}
                        onClick={() => setSongChain((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        ×
                      </button>
                    )}
                    {idx < songChain.length - 1 && (
                      <span style={{ color: 'var(--muted)', fontSize: 12, margin: '0 2px' }}>→</span>
                    )}
                  </div>
                );
              })}
              {songChain.length < 8 && (
                <button
                  className="btn btn-sm btn-ok"
                  style={{ padding: '3px 9px', fontSize: 11.5 }}
                  onClick={() => setSongChain((prev) => [...prev, activeSlot])}
                >
                  <Plus size={11} /> +{activeSlot} Ekle
                </button>
              )}
            </div>
          )}

          {/* Project Save / Load / JSON Import-Export */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
              paddingTop: 8,
              borderTop: '1px solid var(--border)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                flexWrap: 'wrap',
                flex: '1 1 280px',
                minWidth: 0,
              }}
            >
              <input
                type="text"
                className="input"
                aria-label="Proje Adı"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Proje adı..."
                style={{ width: 185, minWidth: 0, padding: '5px 9px', fontSize: 12.5 }}
              />
              <button className="btn btn-sm btn-primary" onClick={handleSaveProject}>
                <Save size={12} /> Kaydet
              </button>
              {savedProjects.length > 0 && (
                <>
                  <select
                    className="select"
                    aria-label="Kayıtlı Projeler"
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    style={{ width: 175, minWidth: 0, padding: '5px 8px', fontSize: 12.2 }}
                  >
                    <option value="">Kayıtlı Projeler ({savedProjects.length})</option>
                    {savedProjects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.bpm} BPM)
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn btn-sm"
                    disabled={!selectedProjectId}
                    onClick={handleLoadSelectedProject}
                  >
                    <FolderOpen size={12} /> Yükle
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${confirmDeleteProject ? 'btn-danger' : ''}`}
                    disabled={!selectedProjectId}
                    onClick={() => {
                      if (!confirmDeleteProject) {
                        setConfirmDeleteProject(true);
                        return;
                      }
                      setConfirmDeleteProject(false);
                      handleDeleteSelectedProject();
                    }}
                    title={confirmDeleteProject ? 'Silmek için tekrar tıklayın' : 'Seçili projeyi sil'}
                    aria-label={confirmDeleteProject ? 'Seçili projeyi silmeyi onayla' : 'Seçili projeyi sil'}
                  >
                    <Trash2 size={12} aria-hidden="true" />
                    {confirmDeleteProject && <span>Sil?</span>}
                  </button>
                </>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {statusMsg && (
                <span className="chip ok" style={{ fontSize: 11.5 }}>
                  {statusMsg}
                </span>
              )}
              <button className="btn btn-sm" onClick={handleExportJson}>
                <Download size={12} /> JSON İndir
              </button>
              <button className="btn btn-sm" onClick={() => importInputRef.current?.click()}>
                <Upload size={12} /> JSON Yükle
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept=".json,application/json"
                style={{ display: 'none' }}
                onChange={(e) => void handleImportJson(e)}
              />
            </div>
          </div>
        </div>

        {/* 16-Step Drum Grid */}
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <div>
              <span className="card-title">
                <Disc3 size={15} /> 16-Adım Ritim & Davul Kanalı · Desen {activeSlot}
              </span>
              <span className="card-sub">Her kutucuğa tıklayarak ritim kalıbını düzenleyin</span>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                updateActivePattern((prev) => ({
                  ...prev,
                  drums: {
                    kick: Array(16).fill(false),
                    snare: Array(16).fill(false),
                    hihat: Array(16).fill(false),
                    clap: Array(16).fill(false),
                  },
                }))
              }
              title="Tüm davul adımlarını temizle"
            >
              <Trash2 size={13} aria-hidden="true" /> Temizle
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, overflowX: 'auto' }}>
            {/* Beat / Step Header Row (1–16, accentuating beats 1, 5, 9, 13) */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '140px repeat(16, minmax(26px, 1fr))',
                gap: 4,
                alignItems: 'center',
              }}
            >
              <span
                style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}
              >
                Vuruş / Adım
              </span>
              {Array.from({ length: 16 }, (_, idx) => {
                const isDownbeat = idx % 4 === 0;
                return (
                  <div
                    key={idx}
                    className="mono"
                    style={{
                      textAlign: 'center',
                      fontSize: 10.5,
                      fontWeight: isDownbeat ? 800 : 600,
                      color:
                        visibleStepHighlight === idx
                          ? 'var(--accent)'
                          : isDownbeat
                            ? 'var(--text-h)'
                            : 'var(--muted)',
                    }}
                  >
                    {isDownbeat ? `${idx / 4 + 1}.` : idx + 1}
                  </div>
                );
              })}
            </div>
            {DRUM_ROWS.map((row) => (
              <div
                key={row.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px repeat(16, minmax(26px, 1fr))',
                  gap: 4,
                  alignItems: 'center',
                }}
              >
                <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-h)' }}>{row.label}</span>
                {drums[row.id].map((active, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${row.label}, Adım ${idx + 1}${active ? ' (Aktif)' : ''}`}
                    onClick={() => toggleDrum(row.id, idx)}
                    style={{
                      height: 30,
                      borderRadius: 6,
                      border: `1.5px solid ${visibleStepHighlight === idx ? 'var(--text-h)' : active ? row.color : 'var(--border)'}`,
                      background: active ? row.color : idx % 4 === 0 ? 'var(--panel)' : 'var(--card-bg)',
                      opacity: visibleStepHighlight === idx ? 1 : active ? 0.88 : 1,
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* 16-Step Melody Track */}
        <div className="card">
          <div className="card-header" style={{ flexWrap: 'wrap' }}>
            <span className="card-title">
              Melodi Kanalı · Desen {activeSlot} (Aktif SA-11 Tonu: #{selectedToneCode})
            </span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                className="btn btn-sm"
                onClick={() => updateActivePattern((prev) => ({ ...prev, melody: [...DEFAULT_MELODY_A] }))}
              >
                Do Majör Arpej
              </button>
              <button
                className="btn btn-sm"
                onClick={() =>
                  updateActivePattern((prev) => ({
                    ...prev,
                    melody: [60, null, 64, 67, 67, null, 71, 74, 69, null, 72, 76, 65, null, 69, 72],
                  }))
                }
              >
                Pop 4-Akor (C–G–Am–F)
              </button>
              <button
                className="btn btn-sm"
                onClick={() =>
                  updateActivePattern((prev) => ({
                    ...prev,
                    melody: [69, null, 72, null, 76, null, 74, 72, 71, null, 68, null, 69, null, null, null],
                  }))
                }
              >
                La Minör Sinematik
              </button>
              <button
                className="btn btn-sm"
                onClick={() => updateActivePattern((prev) => ({ ...prev, melody: Array(16).fill(null) }))}
              >
                <Trash2 size={13} /> Temizle
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(16, minmax(42px, 1fr))',
              gap: 5,
              overflowX: 'auto',
            }}
          >
            {melody.map((midi, idx) => {
              const isArmed = liveCaptureStep === idx;
              const isNow = visibleStepHighlight === idx;
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    padding: 4,
                    borderRadius: 7,
                    border: `1.5px solid ${isArmed ? 'var(--danger)' : isNow ? 'var(--accent)' : 'var(--border)'}`,
                    background: isNow ? 'var(--active-bg)' : 'var(--card-bg)',
                  }}
                >
                  <div className="mono" style={{ fontSize: 10, color: 'var(--muted)', textAlign: 'center' }}>
                    {idx + 1}
                  </div>
                  <select
                    className="select mono"
                    style={{ padding: '3px 2px', fontSize: 11 }}
                    aria-label={`Adım ${idx + 1} notası`}
                    value={midi ?? ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      updateActivePattern((prev) => ({
                        ...prev,
                        melody: prev.melody.map((m, i) => (i === idx ? val : m)),
                      }));
                    }}
                  >
                    <option value="">—</option>
                    {SA11_KEYS.map((k) => (
                      <option key={k.midi} value={k.midi}>
                        {k.note}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recorded Casio SA-11 Clips */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Kayıt Stüdyosundan Gelen Temizlenmiş SA-11 Klipleri</span>
            <span className="chip mono">{takes.length} Klip</span>
          </div>
          {takes.length === 0 ? (
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Kayıt Stüdyosu sekmesinde kaydettiğiniz ve temizlediğiniz SA-11 klipleri burada referans dinleme
              için otomatik listelenir.
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 10,
              }}
            >
              {takes.map((t) => (
                <div
                  key={t.id}
                  style={{
                    padding: 10,
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--panel)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <strong style={{ fontSize: 13 }}>{t.name}</strong>
                    <span className={`chip ${t.cleanedUrl ? 'ok' : ''}`}>
                      {t.cleanedUrl ? 'Filtrelenmiş' : 'Ham'}
                    </span>
                  </div>
                  <audio controls src={t.cleanedUrl ?? t.rawUrl} style={{ width: '100%', height: 30 }} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }
);
