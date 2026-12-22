import { useEffect, useMemo, useState } from 'react';
import type { DailyStats } from '../components/DailyCoachPanel';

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
      return {
        date: today,
        seconds: savedSecs,
        streakDays: savedSecs > 0 ? Math.max(1, savedStreak) : savedStreak,
      };
    }
    if (savedDate === getYesterdayStr() && savedSecs > 0) {
      return { date: today, seconds: 0, streakDays: savedStreak };
    }
    return { date: today, seconds: 0, streakDays: 0 };
  } catch {
    return { date: today, seconds: 0, streakDays: 0 };
  }
}

export interface SavedStudioState {
  progressMap?: Record<string, number>;
  octaveShift?: number;
  tuningCents?: number;
  selectedToneCode?: string;
  showKeyLabels?: boolean;
  autoGainEnabled?: boolean;
  volRefMaxDb?: number;
  learnedBeepHz?: number | null;
  onboardingDismissed?: boolean;
}

function loadSavedState(): SavedStudioState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const obj = parsed as Record<string, unknown>;
    const clean: SavedStudioState = {};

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
    if (
      typeof obj.learnedBeepHz === 'number' &&
      Number.isFinite(obj.learnedBeepHz) &&
      obj.learnedBeepHz >= 180 &&
      obj.learnedBeepHz <= 4500
    ) {
      clean.learnedBeepHz = Math.round(obj.learnedBeepHz);
    }
    if (typeof obj.onboardingDismissed === 'boolean') {
      clean.onboardingDismissed = obj.onboardingDismissed;
    }
    return clean;
  } catch {
    return {};
  }
}

export function useStudioPersistence() {
  const initial = useMemo(() => loadSavedState(), []);
  const [selectedToneCode, setSelectedToneCode] = useState<string>(initial.selectedToneCode ?? '00');
  const [octaveShift, setOctaveShift] = useState<number>(initial.octaveShift ?? 0);
  const [tuningCents, setTuningCents] = useState<number>(initial.tuningCents ?? 0);
  const [showKeyLabels, setShowKeyLabels] = useState<boolean>(initial.showKeyLabels ?? true);
  const [autoGainEnabled, setAutoGainEnabled] = useState<boolean>(initial.autoGainEnabled ?? true);
  const [volRefMaxDb, setVolRefMaxDb] = useState<number>(initial.volRefMaxDb ?? -12);
  const [learnedBeepHz, setLearnedBeepHz] = useState<number | null>(initial.learnedBeepHz ?? null);
  const [onboardingDismissed, setOnboardingDismissed] = useState<boolean>(
    initial.onboardingDismissed ?? false
  );
  const [progressMap, setProgressMap] = useState<Record<string, number>>(initial.progressMap ?? {});

  const [dailyStats, setDailyStats] = useState<DailyStats>(() => loadDailyStats());
  const [dailyTimerRunning, setDailyTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    try {
      const payload: SavedStudioState = {
        progressMap,
        octaveShift,
        tuningCents,
        selectedToneCode,
        showKeyLabels,
        autoGainEnabled,
        volRefMaxDb,
        learnedBeepHz,
        onboardingDismissed,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }, [
    progressMap,
    octaveShift,
    tuningCents,
    selectedToneCode,
    showKeyLabels,
    autoGainEnabled,
    volRefMaxDb,
    learnedBeepHz,
    onboardingDismissed,
  ]);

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
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [dailyTimerRunning]);

  useEffect(() => {
    try {
      localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(dailyStats));
    } catch {
      // Ignore storage errors
    }
  }, [dailyStats]);

  return {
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
  };
}
