/**
 * Lightweight subscription store for high-frequency (50 Hz) Line-In audio telemetry.
 * Isolates RMS meter & live pitch/cents updates from React's root <App /> tree
 * so heavy components (3D keyboard, 44-step curriculum, sequencer) never re-render at 50 Hz.
 */

export interface LivePitchSnapshot {
  freqHz: number | null;
  cents: number | null;
}

type RmsListener = (rmsPct: number) => void;
type PitchListener = () => void;

class LiveTelemetryStore {
  private rmsPct = 0;
  private pitchSnapshot: LivePitchSnapshot = { freqHz: null, cents: null };
  private rmsListeners = new Set<RmsListener>();
  private pitchListeners = new Set<PitchListener>();

  getRmsPct(): number {
    return this.rmsPct;
  }

  setRmsPct(pct: number): void {
    const clamped = Number.isFinite(pct) ? Math.max(0, Math.min(100, pct)) : 0;
    if (Math.abs(clamped - this.rmsPct) < 0.25) return;
    this.rmsPct = clamped;
    for (const fn of this.rmsListeners) fn(clamped);
  }

  subscribeRms(listener: RmsListener): () => void {
    this.rmsListeners.add(listener);
    listener(this.rmsPct);
    return () => {
      this.rmsListeners.delete(listener);
    };
  }

  getPitchSnapshot = (): LivePitchSnapshot => {
    return this.pitchSnapshot;
  };

  setPitch(freqHz: number | null, cents: number | null): void {
    const nextFreq = freqHz !== null && Number.isFinite(freqHz) ? freqHz : null;
    const nextCents = cents !== null && Number.isFinite(cents) ? cents : null;
    const prev = this.pitchSnapshot;
    const sameFreq =
      prev.freqHz === nextFreq ||
      (prev.freqHz !== null && nextFreq !== null && Math.abs(prev.freqHz - nextFreq) < 0.05);
    if (sameFreq && prev.cents === nextCents) return;
    this.pitchSnapshot = { freqHz: nextFreq, cents: nextCents };
    for (const fn of this.pitchListeners) fn();
  }

  subscribePitch = (listener: PitchListener): (() => void) => {
    this.pitchListeners.add(listener);
    return () => {
      this.pitchListeners.delete(listener);
    };
  };

  reset(): void {
    this.setRmsPct(0);
    this.setPitch(null, null);
  }
}

export const liveTelemetryStore = new LiveTelemetryStore();
