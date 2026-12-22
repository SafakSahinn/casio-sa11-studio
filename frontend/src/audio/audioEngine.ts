// Real-Time Web Audio Engine: Line-In Capture, Python-Computed Active Filter Cascade,
// YIN Pitch Detection (F3–C6), PCM WAV Recording, and Built-in Synth Preview

import { findClosestSA11Key, SA11_KEYS, SA11Key, SA11Tone } from '../data/sa11Data';
import { synthEngine } from './synthEngine';

export interface PitchReading {
  freqHz: number | null;
  key: SA11Key | null;
  cents: number | null;
  rmsDb: number;
  rawRmsDb?: number;
  confidence: number;
}

export interface ChordReading {
  keys: SA11Key[];
  midis: number[];
  rmsDb: number;
  rawRmsDb?: number;
  confidence: number;
}

export interface VolumeEstimate {
  level: 1 | 2 | 3 | 4 | 5;
  percent: number;
  status: 'clipping' | 'ideal' | 'low';
  peakDb: number;
}

export interface VolumeBeepReading {
  detected: boolean;
  freqHz: number | null;
  rmsDb: number;
  confidence: number;
  matchedLearned: boolean;
}

export interface LiveFilterConfig {
  enabled: boolean;
  notch50Hz: boolean;
  monitorOutput: boolean; // Listen to filtered Line-In through PC speakers
  monitorGain: number; // 0.0 .. 2.5 gain to balance real keyboard with site volume
  gateThresholdDb: number;
  autoGainEnabled?: boolean; // Adaptive low-volume pitch gate + smooth monitor AGC
}

// Precomputed right-emphasized Hann window (4096 samples) that concentrates >80% weight
// in the newest ~35ms so rapid consecutive key presses switch cleanly without lag or overlap.
const SPECTRAL_WIN_4096 = (() => {
  const N = 4096;
  const w = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const hann = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));
    const rightWeight = Math.exp(-2.6 * (1 - i / N));
    w[i] = hann * rightWeight;
  }
  return w;
})();

// Standard symmetric Hann window (4096 samples) for sharp frequency resolution in polyphonic chord detection
const HANN_WIN_4096 = (() => {
  const N = 4096;
  const w = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    w[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));
  }
  return w;
})();

// Analytical normalized magnitude response of the Hann window at bin offset u = df * N / fs
function hannKernelMag(u: number): number {
  const au = Math.abs(u);
  if (au < 1e-6) return 1;
  if (Math.abs(au - 1) < 1e-5) return 0.5;
  if (au >= 2.0) return 0;
  const sinc = Math.sin(Math.PI * au) / (Math.PI * au);
  return Math.abs(sinc / (1 - au * au));
}

function goertzelMag(x: Float32Array, freqHz: number, sampleRate: number): number {
  const N = x.length;
  const w = (2 * Math.PI * freqHz) / sampleRate;
  const coeff = 2 * Math.cos(w);
  let s1 = 0;
  let s2 = 0;
  for (let i = 0; i < N; i++) {
    const s0 = x[i] + coeff * s1 - s2;
    s2 = s1;
    s1 = s0;
  }
  const power = s1 * s1 + s2 * s2 - coeff * s1 * s2;
  return Math.sqrt(Math.max(0, power)) / N;
}

/**
 * Rapid-Play 32-Key Spectral Harmonic Comb Detector.
 * Immune to polyphonic note overlap and fast key strikes (unlike time-domain YIN).
 */
export function detectKeySpectralComb(
  buffer: Float32Array,
  sampleRate: number,
  octaveShift = 0,
  tuningCents = 0
): { key: SA11Key | null; freqHz: number | null; confidence: number } {
  const N = buffer.length;
  if (N < 2 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return { key: null, freqHz: null, confidence: 0 };
  }
  const xw = new Float32Array(N);
  const win = N === 4096 ? SPECTRAL_WIN_4096 : null;
  let rmsSq = 0;
  for (let i = 0; i < N; i++) {
    const v = buffer[i] * (win ? win[i] : 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1))));
    xw[i] = v;
    rmsSq += v * v;
  }
  const winRms = Math.sqrt(rmsSq / N);
  if (winRms < 1e-4) {
    return { key: null, freqHz: null, confidence: 0 };
  }

  const pitchScale = Math.pow(2, octaveShift) * Math.pow(2, tuningCents / 1200);
  const m1Arr = new Float32Array(SA11_KEYS.length);
  const scores = new Float32Array(SA11_KEYS.length);

  for (let k = 0; k < SA11_KEYS.length; k++) {
    const f = SA11_KEYS[k].freq * pitchScale;
    if (f < 65 || f > sampleRate * 0.44) continue;
    const m1 = goertzelMag(xw, f, sampleRate);
    const m2 = 2 * f < sampleRate * 0.45 ? goertzelMag(xw, 2 * f, sampleRate) : 0;
    const m3 = 3 * f < sampleRate * 0.45 ? goertzelMag(xw, 3 * f, sampleRate) : 0;
    m1Arr[k] = m1;
    scores[k] = m1 + 0.55 * Math.min(m2, m1 * 2.2) + 0.25 * Math.min(m3, m1 * 1.8);
  }

  let bestIdx = -1;
  let bestScore = 0;
  for (let k = 0; k < SA11_KEYS.length; k++) {
    if (scores[k] > bestScore) {
      bestScore = scores[k];
      bestIdx = k;
    }
  }

  // Octave-below guard for 8-bit Casio SA-11 PCM:
  // On low keys, the 2nd harmonic (2f) can be louder than the fundamental (f).
  // If key (bestIdx - 12) has a genuine fundamental (>= 30% of bestIdx's m1), prefer the true lower fundamental!
  let octaveShiftedFrom = -1;
  if (bestIdx >= 12) {
    const subIdx = bestIdx - 12;
    if (m1Arr[subIdx] >= m1Arr[bestIdx] * 0.3 && m1Arr[subIdx] > winRms * 0.1) {
      octaveShiftedFrom = bestIdx;
      bestIdx = subIdx;
      bestScore = scores[subIdx];
    }
  }

  // Recompute strongest truly competing key (excluding self & its own 2nd harmonic when octave-guarded)
  let secondScore = 0;
  for (let k = 0; k < SA11_KEYS.length; k++) {
    if (k === bestIdx || k === octaveShiftedFrom) continue;
    if (scores[k] > secondScore) secondScore = scores[k];
  }

  const prominence = bestScore / (winRms + 1e-6);
  const separation = bestScore / (secondScore + 1e-6);
  // Allow slightly lower prominence on very clear high-key peaks (e.g. ±25 cents detune where separation >= 3x)
  const minProminence = separation >= 3.0 ? 0.12 : 0.2;

  if (
    bestIdx === -1 ||
    prominence < minProminence ||
    (bestIdx < 12 ? separation < 1.09 : separation < 1.14)
  ) {
    return { key: null, freqHz: null, confidence: 0 };
  }

  const bestKey = SA11_KEYS[bestIdx];
  const bestFreq = bestKey.freq * pitchScale;
  const confidence = Math.min(1, prominence * 1.15);
  return { key: bestKey, freqHz: bestFreq, confidence };
}

/**
 * Polyphonic Multi-Peak Spectral Comb Chord Detector (up to 4 simultaneous keys — Casio SA-11 polyphony limit).
 * Uses symmetric Hann windowing + iterative harmonic & main-lobe peeling so triads/7th chords are accurately
 * separated while single-note 2nd/3rd harmonics are never hallucinated as extra chord tones.
 */
export function detectChordSpectralComb(
  buffer: Float32Array,
  sampleRate: number,
  octaveShift = 0,
  tuningCents = 0,
  maxNotes = 4
): { keys: SA11Key[]; midis: number[]; confidence: number } {
  const N = buffer.length;
  if (N < 2 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return { keys: [], midis: [], confidence: 0 };
  }
  const xw = new Float32Array(N);
  const win = N === 4096 ? HANN_WIN_4096 : null;
  let rmsSq = 0;
  for (let i = 0; i < N; i++) {
    const v = buffer[i] * (win ? win[i] : 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1))));
    xw[i] = v;
    rmsSq += v * v;
  }
  const winRms = Math.sqrt(rmsSq / N);
  if (winRms < 1e-4) {
    return { keys: [], midis: [], confidence: 0 };
  }

  const pitchScale = Math.pow(2, octaveShift) * Math.pow(2, tuningCents / 1200);
  const numKeys = SA11_KEYS.length;
  const freqs = new Float32Array(numKeys);
  const m1Arr = new Float32Array(numKeys);
  const m2Arr = new Float32Array(numKeys);
  const m3Arr = new Float32Array(numKeys);

  for (let k = 0; k < numKeys; k++) {
    const f = SA11_KEYS[k].freq * pitchScale;
    freqs[k] = f;
    if (f < 65 || f > sampleRate * 0.44) continue;
    m1Arr[k] = goertzelMag(xw, f, sampleRate);
    m2Arr[k] = 2 * f < sampleRate * 0.45 ? goertzelMag(xw, 2 * f, sampleRate) : 0;
    m3Arr[k] = 3 * f < sampleRate * 0.45 ? goertzelMag(xw, 3 * f, sampleRate) : 0;
  }

  // Noise floor estimate via median fundamental magnitude across the 32 keys
  const sortedM1 = Array.from(m1Arr).sort((a, b) => a - b);
  const medianM1 = sortedM1[Math.floor(sortedM1.length / 2)] || 1e-6;

  const res = new Float32Array(m1Arr);
  const selectedIndices: number[] = [];
  const selectedSet = new Set<number>();
  let firstM1 = 0;
  let firstProminence = 0;

  for (let iter = 0; iter < maxNotes; iter++) {
    let bestIdx = -1;
    let bestScore = 0;

    for (let k = 0; k < numKeys; k++) {
      if (selectedSet.has(k) || res[k] <= 0) continue;
      const sc = res[k] + 0.35 * Math.min(m2Arr[k], res[k] * 1.8) + 0.15 * Math.min(m3Arr[k], res[k] * 1.4);
      if (sc > bestScore) {
        bestScore = sc;
        bestIdx = k;
      }
    }

    if (bestIdx === -1) break;

    // Octave-below guard for 8-bit Casio SA-11 low keys with dominant 2nd harmonic
    let wasOctaveGuarded = false;
    if (bestIdx >= 12 && !selectedSet.has(bestIdx - 12)) {
      const subIdx = bestIdx - 12;
      if (res[subIdx] >= res[bestIdx] * 0.3 && res[subIdx] > winRms * 0.08) {
        bestIdx = subIdx;
        bestScore =
          res[subIdx] +
          0.35 * Math.min(m2Arr[subIdx], res[subIdx] * 1.8) +
          0.15 * Math.min(m3Arr[subIdx], res[subIdx] * 1.4);
        wasOctaveGuarded = true;
      }
    }

    const curM1 = res[bestIdx];
    const prominence = bestScore / (winRms + 1e-6);
    const peakToMedian = curM1 / (medianM1 + 1e-6);

    if (iter === 0) {
      if (prominence < 0.16 || peakToMedian < 3.5) {
        return { keys: [], midis: [], confidence: 0 };
      }
      firstM1 = curM1;
      firstProminence = prominence;
    } else {
      if (curM1 < firstM1 * 0.25 || curM1 < winRms * 0.1 || peakToMedian < 3.2) {
        break;
      }
    }

    selectedIndices.push(bestIdx);
    selectedSet.add(bestIdx);
    res[bestIdx] = 0;

    // 1. Peel analytical Hann main-lobe leakage from immediate neighbors (±1, ±2 semitones)
    for (const d of [-2, -1, 1, 2]) {
      const nk = bestIdx + d;
      if (nk < 0 || nk >= numKeys || selectedSet.has(nk)) continue;
      const df = Math.abs(freqs[nk] - freqs[bestIdx]);
      const leak = hannKernelMag((df * N) / sampleRate);
      if (leak > 0) {
        res[nk] = Math.max(0, res[nk] - curM1 * leak * 1.18);
      }
    }

    // 2. Peel 2nd (+12), 3rd (+19), and 4th (+24) harmonics + their neighbor leakage
    const harmonicPeels: Array<{ offset: number; scale: number }> = [
      { offset: 12, scale: wasOctaveGuarded ? 2.6 : 1.05 },
      { offset: 19, scale: 0.72 },
      { offset: 24, scale: 0.5 },
    ];
    for (const hp of harmonicPeels) {
      const hk = bestIdx + hp.offset;
      if (hk >= numKeys) continue;
      const peelAmp = curM1 * hp.scale;
      res[hk] = Math.max(0, res[hk] - peelAmp);
      for (const nd of [-1, 1]) {
        const hnk = hk + nd;
        if (hnk >= 0 && hnk < numKeys && !selectedSet.has(hnk)) {
          const df = Math.abs(freqs[hnk] - freqs[hk]);
          const leak = hannKernelMag((df * N) / sampleRate);
          if (leak > 0) {
            res[hnk] = Math.max(0, res[hnk] - peelAmp * leak * 1.15);
          }
        }
      }
    }
  }

  selectedIndices.sort((a, b) => a - b);
  const keys = selectedIndices.map((idx) => SA11_KEYS[idx]);
  const midis = keys.map((k) => k.midi);
  const confidence = Math.min(1, firstProminence * 1.15);
  return { keys, midis, confidence };
}

/**
 * YIN Fundamental Frequency Estimator (used for free-frequency hardware calibration)
 */
export function detectPitchYIN(
  buffer: Float32Array,
  sampleRate: number,
  threshold = 0.12
): { freq: number | null; confidence: number } {
  if (buffer.length < 4 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return { freq: null, confidence: 0 };
  }
  const halfLen = Math.floor(buffer.length / 2);
  // Wide range covering F2 (87 Hz) to C7 (2093 Hz) with margin
  const minTau = Math.max(2, Math.floor(sampleRate / 2300));
  const maxTau = Math.min(halfLen - 1, Math.ceil(sampleRate / 80));
  if (maxTau <= minTau) {
    return { freq: null, confidence: 0 };
  }

  const yin = new Float32Array(maxTau + 1);
  let runningSum = 0;
  yin[0] = 1;

  for (let tau = 1; tau <= maxTau; tau++) {
    let diff = 0;
    for (let i = 0; i < halfLen; i++) {
      const d = buffer[i] - buffer[i + tau];
      diff += d * d;
    }
    runningSum += diff;
    yin[tau] = runningSum > 0 ? (diff * tau) / runningSum : 1;
  }

  // Standard YIN: pick the FIRST local minimum below threshold (true fundamental period T, never 2T)
  let tauEstimate = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (yin[tau] < threshold) {
      while (tau + 1 <= maxTau && yin[tau + 1] < yin[tau]) {
        tau++;
      }
      tauEstimate = tau;
      break;
    }
  }

  if (tauEstimate === -1) {
    return { freq: null, confidence: 0 };
  }

  // Parabolic interpolation for sub-sample accuracy (strictly convex minimum + clamped to ±0.5 sample)
  let betterTau = tauEstimate;
  if (tauEstimate > minTau && tauEstimate < maxTau) {
    const s0 = yin[tauEstimate - 1];
    const s1 = yin[tauEstimate];
    const s2 = yin[tauEstimate + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (denom < -1e-9) {
      const delta = Math.max(-0.5, Math.min(0.5, (s2 - s0) / denom));
      betterTau = tauEstimate + delta;
    }
  }

  const confidence = Math.max(0, Math.min(1, 1 - yin[tauEstimate]));
  return { freq: sampleRate / betterTau, confidence };
}

// Map true physical Line-In peak dBFS to Casio SA-11's 5 physical volume levels (1/5 .. 5/5)
export function estimateSa11VolumeLevel(peakDb: number, refMaxDb = -12): VolumeEstimate {
  const safePeak = Number.isFinite(peakDb) ? Math.max(-96, Math.min(0, peakDb)) : -96;
  const safeRef = Number.isFinite(refMaxDb) ? Math.max(-36, Math.min(-2, refMaxDb)) : -12;
  const drop = Math.max(0, safeRef - safePeak);

  let level: 1 | 2 | 3 | 4 | 5;
  if (drop < 3.0) level = 5;
  else if (drop < 8.5) level = 4;
  else if (drop < 14.0) level = 3;
  else if (drop < 20.0) level = 2;
  else level = 1;

  const percent = Math.max(10, Math.min(100, Math.round(100 - (drop / 26) * 85)));
  const status: 'clipping' | 'ideal' | 'low' =
    safePeak > -2.5 ? 'clipping' : safePeak < -44 ? 'low' : 'ideal';

  return { level, percent, status, peakDb: Number(safePeak.toFixed(1)) };
}

// Measure dominant tonal frequency (200..4500 Hz) in a short audio burst — used for 1-click "Bip Tanıt"
export function measureDominantToneHz(
  buffer: Float32Array,
  sampleRate: number
): { freqHz: number | null; rmsDb: number; concentration: number } {
  const len = Math.min(buffer.length, 1024);
  if (len < 128 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return { freqHz: null, rmsDb: -96, concentration: 0 };
  }
  const offset = buffer.length - len;
  let mean = 0;
  for (let i = 0; i < len; i++) mean += buffer[offset + i];
  mean /= len;

  const xw = new Float32Array(len);
  let sumSq = 0;
  let rawSq = 0;
  for (let i = 0; i < len; i++) {
    const s = buffer[offset + i] - mean;
    rawSq += s * s;
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (len - 1)));
    const v = s * w;
    xw[i] = v;
    sumSq += v * v;
  }
  const rawRms = Math.sqrt(rawSq / len);
  const rmsDb = 20 * Math.log10(Math.max(rawRms, 1e-5));
  const winRms = Math.sqrt(sumSq / len);
  if (winRms < 1e-4) {
    return { freqHz: null, rmsDb, concentration: 0 };
  }

  const maxScanHz = Math.min(4500, sampleRate * 0.42);
  const coarseStep = Math.max(18, Math.min(45, Math.round((sampleRate / len) * 0.85)));
  const mags: number[] = [];
  let bestF = 0;
  let bestMag = 0;
  for (let f = 220; f <= maxScanHz; f += coarseStep) {
    const m = goertzelMag(xw, f, sampleRate);
    mags.push(m);
    if (m > bestMag) {
      bestMag = m;
      bestF = f;
    }
  }
  if (mags.length === 0 || bestMag <= 0) {
    return { freqHz: null, rmsDb, concentration: 0 };
  }
  const sorted = [...mags].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] || 1e-6;
  const concentration = bestMag / median;

  let refinedF = bestF;
  let refinedMag = bestMag;
  const fLow = Math.max(180, bestF - 45);
  const fHigh = Math.min(maxScanHz, bestF + 45);
  for (let f = fLow; f <= fHigh; f += 6) {
    const m = goertzelMag(xw, f, sampleRate);
    if (m > refinedMag) {
      refinedMag = m;
      refinedF = f;
    }
  }
  return {
    freqHz: concentration >= 3.2 ? Math.round(refinedF) : null,
    rmsDb,
    concentration,
  };
}

// Detect Casio SA-11 VOLUME button confirmation beep without interfering with F3–C6 musical keys.
// Automatically detects high-band tonal beeps (1150–4400 Hz, above C6=1046.5 Hz) AND supports
// user-learned beep frequencies (even if in-band via 1-click "Bip Tanıt").
export function detectVolumeBeep(
  buffer: Float32Array,
  sampleRate: number,
  noiseFloorDb = -60,
  learnedBeepHz: number | null = null,
  octaveShift = 0
): VolumeBeepReading {
  const len = Math.min(buffer.length, 1024);
  if (len < 128 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return { detected: false, freqHz: null, rmsDb: -96, confidence: 0, matchedLearned: false };
  }
  const offset = buffer.length - len;
  let mean = 0;
  for (let i = 0; i < len; i++) mean += buffer[offset + i];
  mean /= len;

  const xw = new Float32Array(len);
  let rawSq = 0;
  let winSq = 0;
  for (let i = 0; i < len; i++) {
    const s = buffer[offset + i] - mean;
    rawSq += s * s;
    const w = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (len - 1)));
    const v = s * w;
    xw[i] = v;
    winSq += v * v;
  }
  const rawRms = Math.sqrt(rawSq / len);
  const rmsDb = 20 * Math.log10(Math.max(rawRms, 1e-5));
  const winRms = Math.sqrt(winSq / len);
  const gateDb = Math.max(noiseFloorDb + 6, -54);

  if (rmsDb < gateDb || winRms < 1e-4) {
    return { detected: false, freqHz: null, rmsDb, confidence: 0, matchedLearned: false };
  }

  // Path 1: User-learned exact beep frequency ("Bip Tanıt")
  if (
    learnedBeepHz &&
    Number.isFinite(learnedBeepHz) &&
    learnedBeepHz >= 180 &&
    learnedBeepHz < sampleRate * 0.44
  ) {
    const targetMag = goertzelMag(xw, learnedBeepHz, sampleRate);
    const sideLo = goertzelMag(xw, Math.max(120, learnedBeepHz * 0.84), sampleRate);
    const sideHi = goertzelMag(xw, Math.min(sampleRate * 0.44, learnedBeepHz * 1.16), sampleRate);
    const sideAvg = (sideLo + sideHi) * 0.5 + 1e-6;
    const localRatio = targetMag / sideAvg;
    const prominence = targetMag / (winRms + 1e-6);
    if (localRatio >= 3.8 && prominence >= 0.25) {
      return {
        detected: true,
        freqHz: Math.round(learnedBeepHz),
        rmsDb,
        confidence: Math.min(1, prominence),
        matchedLearned: true,
      };
    }
  }

  // Path 2: Automatic high-band confirmation beep (cleanly above highest SA-11 key at current octaveShift)
  const pitchScale = Math.pow(2, octaveShift);
  const keyBandMin = Math.max(80, Math.round(175 * pitchScale));
  const keyBandMaxHz = Math.min(sampleRate * 0.4, Math.round(1060 * pitchScale));
  const keyBandStep = Math.max(30, Math.round((keyBandMaxHz - keyBandMin) / 16));
  let keyBandMax = 0;
  for (let f = keyBandMin; f <= keyBandMaxHz; f += keyBandStep) {
    const m = goertzelMag(xw, f, sampleRate);
    if (m > keyBandMax) keyBandMax = m;
  }

  const highBandStart = Math.max(1150, keyBandMaxHz + 90);
  const maxHighHz = Math.min(4400, sampleRate * 0.42);
  if (highBandStart >= maxHighHz - 100) {
    return { detected: false, freqHz: null, rmsDb, confidence: 0, matchedLearned: false };
  }
  const highMags: number[] = [];
  const highStep = Math.max(20, Math.min(48, Math.round((sampleRate / len) * 0.85)));
  let bestHighF = 0;
  let bestHighMag = 0;
  for (let f = highBandStart; f <= maxHighHz; f += highStep) {
    const m = goertzelMag(xw, f, sampleRate);
    highMags.push(m);
    if (m > bestHighMag) {
      bestHighMag = m;
      bestHighF = f;
    }
  }
  if (highMags.length === 0) {
    return { detected: false, freqHz: null, rmsDb, confidence: 0, matchedLearned: false };
  }
  const sortedHigh = [...highMags].sort((a, b) => a - b);
  const highMedian = sortedHigh[Math.floor(sortedHigh.length / 2)] || 1e-6;
  const tonalRatio = bestHighMag / highMedian;
  const prominence = bestHighMag / (winRms + 1e-6);

  if (bestHighMag > keyBandMax * 1.55 && tonalRatio >= 4.0 && prominence >= 0.22) {
    let refinedF = bestHighF;
    let refinedMag = bestHighMag;
    for (
      let f = Math.max(highBandStart - 20, bestHighF - 60);
      f <= Math.min(maxHighHz, bestHighF + 60);
      f += 10
    ) {
      const m = goertzelMag(xw, f, sampleRate);
      if (m > refinedMag) {
        refinedMag = m;
        refinedF = f;
      }
    }
    return {
      detected: true,
      freqHz: Math.round(refinedF),
      rmsDb,
      confidence: Math.min(1, prominence),
      matchedLearned: false,
    };
  }

  return { detected: false, freqHz: null, rmsDb, confidence: 0, matchedLearned: false };
}

/**
 * Encode Float32 mono PCM chunks into a standard 16-bit PCM WAV Blob
 */
export function encodeWavPCM16(chunks: Float32Array[], sampleRate: number): Blob {
  const totalSamples = chunks.reduce((acc, c) => acc + c.length, 0);
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  let offset = 44;
  for (const chunk of chunks) {
    for (let i = 0; i < chunk.length; i++) {
      const s = Math.max(-1, Math.min(1, chunk[i]));
      const q = Math.max(-32768, Math.min(32767, Math.round(s * 32767)));
      view.setInt16(offset, q, true);
      offset += 2;
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

const PCM_RECORDER_WORKLET_CODE = `
class SA11PcmRecorderProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.recording = false;
    this.buf = new Float32Array(2048);
    this.offset = 0;
    this.port.onmessage = (ev) => {
      const msg = ev.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'start') {
        this.recording = true;
        this.offset = 0;
      } else if (msg.type === 'stop') {
        let tail = null;
        if (this.recording && this.offset > 0) {
          tail = this.buf.slice(0, this.offset);
        }
        this.recording = false;
        this.offset = 0;
        if (tail) {
          this.port.postMessage({ type: 'stopped', tail }, [tail.buffer]);
        } else {
          this.port.postMessage({ type: 'stopped', tail: null });
        }
      }
    };
  }
  process(inputs) {
    if (!this.recording) return true;
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const ch = input[0];
    for (let i = 0; i < ch.length; i++) {
      this.buf[this.offset++] = ch[i];
      if (this.offset >= this.buf.length) {
        const out = this.buf;
        this.buf = new Float32Array(2048);
        this.offset = 0;
        this.port.postMessage(out, [out.buffer]);
      }
    }
    return true;
  }
}
registerProcessor('sa11-pcm-recorder', SA11PcmRecorderProcessor);
`;

export class SA11AudioEngine {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private rawAnalyser: AnalyserNode | null = null;
  private filteredAnalyser: AnalyserNode | null = null;
  private filterNodes: AudioNode[] = [];
  private agcGainNode: GainNode | null = null;
  private monitorGain: GainNode | null = null;
  private recorderWorkletNode: AudioWorkletNode | null = null;
  private recorderFallbackNode: ScriptProcessorNode | null = null;
  private workletLoadedContexts = new WeakSet<AudioContext>();

  private isRecording = false;
  private recordedChunks: Float32Array[] = [];
  private stopFlushResolver: (() => void) | null = null;
  private drumNoiseBuffer: AudioBuffer | null = null;
  private timeBuf = new Float32Array(4096);
  private rawTimeBuf = new Float32Array(2048);
  private noiseFloorDb = -62;
  private currentAgcGain = 1.0;

  private filterConfig: LiveFilterConfig = {
    enabled: true,
    notch50Hz: true,
    monitorOutput: false,
    monitorGain: 1.25,
    gateThresholdDb: -38,
    autoGainEnabled: true,
  };

  public ensureContext(): AudioContext {
    if (!this.ctx) {
      // Match OS hardware sample rate natively (44.1 kHz or 48 kHz) for exact A4=440 Hz pitch
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getSampleRate(): number {
    return this.ctx?.sampleRate ?? 48000;
  }

  public isConnected(): boolean {
    return this.stream !== null;
  }

  public getActiveInputDeviceId(): string | null {
    const track = this.stream?.getAudioTracks()[0];
    return track?.getSettings?.().deviceId ?? null;
  }

  public async listInputDevices(): Promise<MediaDeviceInfo[]> {
    // Request brief permission if labels are empty
    const devices = await navigator.mediaDevices.enumerateDevices();
    return devices.filter((d) => d.kind === 'audioinput');
  }

  private connectSeq = 0;
  private noteOffTimers = new Map<number, number>();
  private static readonly MAX_RECORD_SECONDS = 600; // 10-minute memory safety cap
  private analyserRawTimeBuf: Float32Array<ArrayBuffer> | null = null;
  private analyserFilteredTimeBuf: Float32Array<ArrayBuffer> | null = null;
  private analyserRawFreqBuf: Uint8Array<ArrayBuffer> | null = null;
  private analyserFilteredFreqBuf: Uint8Array<ArrayBuffer> | null = null;

  public async connectLineIn(deviceId?: string): Promise<void> {
    this.disconnectLineIn();
    const seq = ++this.connectSeq;
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {}
    }

    const constraints: MediaStreamConstraints = {
      audio: {
        deviceId: deviceId ? { exact: deviceId } : undefined,
        // CRITICAL: Disable browser voice processing so raw Casio SA-11 audio arrives clean
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
      video: false,
    };

    const acquiredStream = await navigator.mediaDevices.getUserMedia(constraints);
    // Abort cleanly if disconnectLineIn() or another connectLineIn() raced while waiting for permission
    if (seq !== this.connectSeq) {
      acquiredStream.getTracks().forEach((t) => t.stop());
      return;
    }

    this.stream = acquiredStream;
    this.sourceNode = ctx.createMediaStreamSource(this.stream);

    this.rawAnalyser = ctx.createAnalyser();
    this.rawAnalyser.fftSize = 2048;
    this.rawAnalyser.smoothingTimeConstant = 0.72;

    this.filteredAnalyser = ctx.createAnalyser();
    this.filteredAnalyser.fftSize = 4096;
    this.filteredAnalyser.smoothingTimeConstant = 0.72;

    this.agcGainNode = ctx.createGain();
    this.agcGainNode.gain.value = 1.0;
    this.currentAgcGain = 1.0;
    this.noiseFloorDb = -62;

    this.monitorGain = ctx.createGain();
    this.monitorGain.gain.value = this.filterConfig.monitorOutput ? this.filterConfig.monitorGain : 0.0;

    // PCM Recorder tap: prefer off-main-thread AudioWorkletNode, with ScriptProcessorNode fallback
    const maxChunks = Math.ceil((ctx.sampleRate * SA11AudioEngine.MAX_RECORD_SECONDS) / 2048);
    let workletReady = false;
    if (typeof AudioWorkletNode !== 'undefined' && ctx.audioWorklet) {
      try {
        if (!this.workletLoadedContexts.has(ctx)) {
          const blob = new Blob([PCM_RECORDER_WORKLET_CODE], { type: 'application/javascript' });
          const blobUrl = URL.createObjectURL(blob);
          try {
            await ctx.audioWorklet.addModule(blobUrl);
            this.workletLoadedContexts.add(ctx);
          } finally {
            URL.revokeObjectURL(blobUrl);
          }
        }
        // Re-check race condition after awaiting addModule
        if (seq !== this.connectSeq) {
          acquiredStream.getTracks().forEach((t) => t.stop());
          return;
        }
        const workletNode = new AudioWorkletNode(ctx, 'sa11-pcm-recorder', {
          numberOfInputs: 1,
          numberOfOutputs: 1,
          channelCount: 1,
        });
        workletNode.port.onmessage = (
          ev: MessageEvent<Float32Array | { type?: string; tail?: Float32Array | null }>
        ) => {
          const data = ev.data;
          if (
            data &&
            typeof data === 'object' &&
            !(data instanceof Float32Array) &&
            data.type === 'stopped'
          ) {
            if (data.tail instanceof Float32Array && this.recordedChunks.length < maxChunks) {
              this.recordedChunks.push(data.tail);
            }
            const resolve = this.stopFlushResolver;
            this.stopFlushResolver = null;
            resolve?.();
            return;
          }
          if (!this.isRecording) return;
          if (this.recordedChunks.length >= maxChunks) {
            this.isRecording = false;
            workletNode.port.postMessage({ type: 'stop' });
            return;
          }
          if (data instanceof Float32Array) {
            this.recordedChunks.push(data);
          }
        };
        this.recorderWorkletNode = workletNode;
        workletReady = true;
      } catch {
        workletReady = false;
      }
    }

    if (!workletReady) {
      this.recorderFallbackNode = ctx.createScriptProcessor(2048, 1, 1);
      this.recorderFallbackNode.onaudioprocess = (ev) => {
        if (this.isRecording) {
          if (this.recordedChunks.length >= maxChunks) {
            this.isRecording = false;
            return;
          }
          const input = ev.inputBuffer.getChannelData(0);
          this.recordedChunks.push(new Float32Array(input));
        }
      };
    }

    this.rebuildFilterGraph();
  }

  public disconnectLineIn(): void {
    this.connectSeq++;
    this.isRecording = false;
    this.recordedChunks = [];
    if (this.recorderWorkletNode) {
      try {
        this.recorderWorkletNode.port.postMessage({ type: 'stop' });
        this.recorderWorkletNode.port.onmessage = null;
      } catch {}
    }
    if (this.recorderFallbackNode) {
      this.recorderFallbackNode.onaudioprocess = null;
    }
    this.teardownGraph();
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.sourceNode = null;
    this.rawAnalyser = null;
    this.filteredAnalyser = null;
    this.agcGainNode = null;
    this.monitorGain = null;
    this.recorderWorkletNode = null;
    this.recorderFallbackNode = null;
    this.currentAgcGain = 1.0;
    this.noiseFloorDb = -62;
  }

  private teardownGraph(): void {
    try {
      this.sourceNode?.disconnect();
    } catch {}
    try {
      this.rawAnalyser?.disconnect();
    } catch {}
    try {
      this.filteredAnalyser?.disconnect();
    } catch {}
    try {
      this.agcGainNode?.disconnect();
    } catch {}
    try {
      this.monitorGain?.disconnect();
    } catch {}
    try {
      this.recorderWorkletNode?.disconnect();
    } catch {}
    try {
      this.recorderFallbackNode?.disconnect();
    } catch {}
    for (const n of this.filterNodes) {
      try {
        n.disconnect();
      } catch {}
    }
    this.filterNodes = [];
  }

  public updateFilterConfig(partial: Partial<LiveFilterConfig>): void {
    const needsRebuild = partial.enabled !== undefined || partial.notch50Hz !== undefined;

    this.filterConfig = { ...this.filterConfig, ...partial };

    if (this.filterConfig.autoGainEnabled === false) {
      this.currentAgcGain = 1.0;
    }

    if (!this.sourceNode) return;

    if (needsRebuild) {
      this.rebuildFilterGraph();
    } else if (this.monitorGain && this.ctx) {
      // Smooth gain update with zero audio clicks/crackles while dragging slider
      const target = this.filterConfig.monitorOutput ? this.filterConfig.monitorGain : 0.0;
      this.monitorGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.015);
      if (this.agcGainNode && this.filterConfig.autoGainEnabled === false) {
        this.agcGainNode.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.04);
      }
    }
  }

  private rebuildFilterGraph(): void {
    const activeRecorder: AudioNode | null = this.recorderWorkletNode ?? this.recorderFallbackNode;
    if (
      !this.ctx ||
      !this.sourceNode ||
      !this.rawAnalyser ||
      !this.filteredAnalyser ||
      !this.monitorGain ||
      !activeRecorder
    ) {
      return;
    }
    this.teardownGraph();

    // Branch 1: Raw input analyzer
    this.sourceNode.connect(this.rawAnalyser);

    // Common clean input conditioning (50 Hz hum notch + 30 Hz DC block)
    let cleanBus: AudioNode = this.sourceNode;
    if (this.filterConfig.enabled) {
      if (this.filterConfig.notch50Hz) {
        const notch = this.ctx.createBiquadFilter();
        notch.type = 'notch';
        notch.frequency.value = 50;
        notch.Q.value = 25;
        cleanBus.connect(notch);
        cleanBus = notch;
        this.filterNodes.push(notch);
      }
      const dcBlock = this.ctx.createBiquadFilter();
      dcBlock.type = 'highpass';
      dcBlock.frequency.value = 30;
      dcBlock.Q.value = 0.7071;
      cleanBus.connect(dcBlock);
      cleanBus = dcBlock;
      this.filterNodes.push(dcBlock);
    }

    // Branch 2 (Pitch & Spectral Detection): 60 Hz – 4800 Hz (preserves 2nd/3rd harmonics for spectral comb)
    let pitchTail: AudioNode = cleanBus;
    if (this.filterConfig.enabled) {
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 65;
      hp.Q.value = 0.7071;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 4800;
      lp.Q.value = 0.7071;
      pitchTail.connect(hp);
      hp.connect(lp);
      pitchTail = lp;
      this.filterNodes.push(hp, lp);
    }
    pitchTail.connect(this.filteredAnalyser);

    // Branch 3 (Monitor & Recording): Full-bandwidth crisp audio (up to 14 kHz, NOT muffled!)
    let audioTail: AudioNode = cleanBus;
    if (this.filterConfig.enabled) {
      const antiAliasLp = this.ctx.createBiquadFilter();
      antiAliasLp.type = 'lowpass';
      antiAliasLp.frequency.value = 14000;
      antiAliasLp.Q.value = 0.7071;
      audioTail.connect(antiAliasLp);
      audioTail = antiAliasLp;
      this.filterNodes.push(antiAliasLp);
    }

    // Connect recorder (silent sink to destination so AudioWorklet / fallback stays pulled)
    audioTail.connect(activeRecorder);
    const silentGain = this.ctx.createGain();
    silentGain.gain.value = 0;
    activeRecorder.connect(silentGain);
    silentGain.connect(this.ctx.destination);
    this.filterNodes.push(silentGain);

    // Optional live monitoring (crisp full-range sound + smooth AGC compensation when enabled!)
    const now = this.ctx.currentTime;
    const monVal = this.filterConfig.monitorOutput ? this.filterConfig.monitorGain : 0.0;
    this.monitorGain.gain.cancelScheduledValues(now);
    this.monitorGain.gain.setValueAtTime(monVal, now);
    if (this.agcGainNode) {
      const agcVal = this.filterConfig.autoGainEnabled ? this.currentAgcGain : 1.0;
      this.agcGainNode.gain.cancelScheduledValues(now);
      this.agcGainNode.gain.setValueAtTime(agcVal, now);
      audioTail.connect(this.agcGainNode);
      this.agcGainNode.connect(this.monitorGain);
    } else {
      audioTail.connect(this.monitorGain);
    }
    this.monitorGain.connect(this.ctx.destination);
  }

  private agcSilentFrames = 0;

  private readRawRmsDb(): number {
    if (!this.rawAnalyser) return -96;
    this.rawAnalyser.getFloatTimeDomainData(this.rawTimeBuf);
    const start = Math.max(0, this.rawTimeBuf.length - 1024);
    const count = this.rawTimeBuf.length - start;
    let mean = 0;
    for (let i = start; i < this.rawTimeBuf.length; i++) mean += this.rawTimeBuf[i];
    mean /= count;
    let sumSq = 0;
    for (let i = start; i < this.rawTimeBuf.length; i++) {
      const s = this.rawTimeBuf[i] - mean;
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / count);
    return 20 * Math.log10(Math.max(rms, 1e-5));
  }

  // Update AGC ONLY from verified note-onset peaks (never chasing piano decay tails!)
  public applyOnsetAgc(onsetPeakDb: number): void {
    if (!this.agcGainNode || !this.ctx || !this.filterConfig.autoGainEnabled) return;
    if (!Number.isFinite(onsetPeakDb) || onsetPeakDb <= this.noiseFloorDb + 6) return;
    const targetDb = -16;
    const neededGain = Math.pow(10, (targetDb - onsetPeakDb) / 20);
    // Cap boost safely at +10.5 dB (3.35x) so Line-In hiss stays clean
    const clamped = Math.max(0.65, Math.min(3.35, neededGain));
    const tc = clamped < this.currentAgcGain ? 0.03 : 0.14;
    this.currentAgcGain = this.currentAgcGain * 0.35 + clamped * 0.65;
    this.agcSilentFrames = 0;
    this.agcGainNode.gain.setTargetAtTime(this.currentAgcGain, this.ctx.currentTime, tc);
  }

  private updateNoiseFloorAndIdleAgc(rawRmsDb: number, hasActiveSignal: boolean): void {
    // Track ambient Line-In noise floor ONLY during quiet non-burst frames (prevents quiet beeps from raising floor!)
    if (!hasActiveSignal && rawRmsDb < -42) {
      if (rawRmsDb < this.noiseFloorDb) {
        this.noiseFloorDb = Math.max(-78, this.noiseFloorDb * 0.88 + rawRmsDb * 0.12);
      } else if (rawRmsDb < this.noiseFloorDb + 6) {
        this.noiseFloorDb = Math.min(-42, this.noiseFloorDb * 0.98 + rawRmsDb * 0.02);
      }
    }
    if (!this.agcGainNode || !this.ctx) return;
    if (!this.filterConfig.autoGainEnabled) {
      if (Math.abs(this.currentAgcGain - 1.0) > 0.01) {
        this.currentAgcGain = 1.0;
        this.agcGainNode.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.05);
      }
      return;
    }
    if (hasActiveSignal) {
      this.agcSilentFrames = 0;
      // Fast protective pull-down if a sudden loud burst arrives while AGC is boosted
      if (rawRmsDb > -8 && this.currentAgcGain > 1.05) {
        this.currentAgcGain = 1.0;
        this.agcGainNode.gain.setTargetAtTime(1.0, this.ctx.currentTime, 0.02);
      }
    } else {
      this.agcSilentFrames += 1;
      // After ~2s of silence (100 frames at 50 Hz), gently relax boosted gain back toward 1.0 so idle hiss stays quiet
      if (this.agcSilentFrames > 100 && this.currentAgcGain > 1.05) {
        this.currentAgcGain = 1.0 + (this.currentAgcGain - 1.0) * 0.96;
        this.agcGainNode.gain.setTargetAtTime(this.currentAgcGain, this.ctx.currentTime, 0.2);
      }
    }
  }

  private getEffectiveGateDb(): number {
    if (this.filterConfig.autoGainEnabled) {
      return Math.min(this.filterConfig.gateThresholdDb, Math.max(-56, this.noiseFloorDb + 7));
    }
    return this.filterConfig.gateThresholdDb;
  }

  public getNoiseFloorDb(): number {
    return this.noiseFloorDb;
  }

  public getAgcGainDb(): number {
    return Number((20 * Math.log10(Math.max(this.currentAgcGain, 0.1))).toFixed(1));
  }

  public analyzeVolumeBeep(learnedBeepHz: number | null = null, octaveShift = 0): VolumeBeepReading {
    if (!this.rawAnalyser || !this.ctx) {
      return { detected: false, freqHz: null, rmsDb: -96, confidence: 0, matchedLearned: false };
    }
    this.rawAnalyser.getFloatTimeDomainData(this.rawTimeBuf);
    return detectVolumeBeep(
      this.rawTimeBuf,
      this.ctx.sampleRate,
      this.noiseFloorDb,
      learnedBeepHz,
      octaveShift
    );
  }

  public measureBeepCandidateHz(): { freqHz: number | null; rmsDb: number } {
    if (!this.rawAnalyser || !this.ctx) {
      return { freqHz: null, rmsDb: -96 };
    }
    this.rawAnalyser.getFloatTimeDomainData(this.rawTimeBuf);
    const res = measureDominantToneHz(this.rawTimeBuf, this.ctx.sampleRate);
    return { freqHz: res.freqHz, rmsDb: res.rmsDb };
  }

  public analyzeLivePitch(octaveShift = 0, tuningCents = 0, calibrationMode = false): PitchReading {
    if (!this.filteredAnalyser || !this.ctx) {
      return { freqHz: null, key: null, cents: null, rmsDb: -96, rawRmsDb: -96, confidence: 0 };
    }
    this.filteredAnalyser.getFloatTimeDomainData(this.timeBuf);
    const rawRmsDb = this.readRawRmsDb();

    const recentStart = Math.max(0, this.timeBuf.length - 1024);
    let sumSq = 0;
    for (let i = recentStart; i < this.timeBuf.length; i++) {
      sumSq += this.timeBuf[i] * this.timeBuf[i];
    }
    const rms = Math.sqrt(sumSq / (this.timeBuf.length - recentStart));
    const rmsDb = 20 * Math.log10(Math.max(rms, 1e-5));

    const effectiveGate = this.getEffectiveGateDb();
    if (rmsDb < effectiveGate) {
      this.updateNoiseFloorAndIdleAgc(rawRmsDb, false);
      return { freqHz: null, key: null, cents: null, rmsDb, rawRmsDb, confidence: 0 };
    }

    if (calibrationMode) {
      const { freq, confidence } = detectPitchYIN(this.timeBuf, this.ctx.sampleRate);
      if (!freq || confidence < 0.8) {
        return { freqHz: null, key: null, cents: null, rmsDb, rawRmsDb, confidence };
      }
      const adjustedFreq = freq / (Math.pow(2, octaveShift) * Math.pow(2, tuningCents / 1200));
      const match = findClosestSA11Key(adjustedFreq);
      return {
        freqHz: freq,
        key: match?.key ?? null,
        cents: match?.cents ?? null,
        rmsDb,
        rawRmsDb,
        confidence,
      };
    }

    const { key, freqHz, confidence } = detectKeySpectralComb(
      this.timeBuf,
      this.ctx.sampleRate,
      octaveShift,
      tuningCents
    );
    this.updateNoiseFloorAndIdleAgc(rawRmsDb, Boolean(key));
    return {
      freqHz,
      key,
      cents: key ? 0 : null,
      rmsDb,
      rawRmsDb,
      confidence,
    };
  }

  public analyzeLiveChord(octaveShift = 0, tuningCents = 0, maxNotes = 4): ChordReading {
    if (!this.filteredAnalyser || !this.ctx) {
      return { keys: [], midis: [], rmsDb: -96, rawRmsDb: -96, confidence: 0 };
    }
    this.filteredAnalyser.getFloatTimeDomainData(this.timeBuf);
    const rawRmsDb = this.readRawRmsDb();

    const recentStart = Math.max(0, this.timeBuf.length - 1024);
    let sumSq = 0;
    for (let i = recentStart; i < this.timeBuf.length; i++) {
      sumSq += this.timeBuf[i] * this.timeBuf[i];
    }
    const rms = Math.sqrt(sumSq / (this.timeBuf.length - recentStart));
    const rmsDb = 20 * Math.log10(Math.max(rms, 1e-5));

    const effectiveGate = this.getEffectiveGateDb();
    if (rmsDb < effectiveGate) {
      this.updateNoiseFloorAndIdleAgc(rawRmsDb, false);
      return { keys: [], midis: [], rmsDb, rawRmsDb, confidence: 0 };
    }

    const { keys, midis, confidence } = detectChordSpectralComb(
      this.timeBuf,
      this.ctx.sampleRate,
      octaveShift,
      tuningCents,
      maxNotes
    );
    this.updateNoiseFloorAndIdleAgc(rawRmsDb, midis.length > 0);
    return { keys, midis, rmsDb, rawRmsDb, confidence };
  }

  public getAnalyserData(): {
    rawTime: Float32Array;
    filteredTime: Float32Array;
    rawFreq: Uint8Array;
    filteredFreq: Uint8Array;
  } | null {
    if (!this.rawAnalyser || !this.filteredAnalyser) return null;
    if (!this.analyserRawTimeBuf || this.analyserRawTimeBuf.length !== this.rawAnalyser.fftSize) {
      this.analyserRawTimeBuf = new Float32Array(this.rawAnalyser.fftSize);
    }
    if (
      !this.analyserFilteredTimeBuf ||
      this.analyserFilteredTimeBuf.length !== this.filteredAnalyser.fftSize
    ) {
      this.analyserFilteredTimeBuf = new Float32Array(this.filteredAnalyser.fftSize);
    }
    if (!this.analyserRawFreqBuf || this.analyserRawFreqBuf.length !== this.rawAnalyser.frequencyBinCount) {
      this.analyserRawFreqBuf = new Uint8Array(this.rawAnalyser.frequencyBinCount);
    }
    if (
      !this.analyserFilteredFreqBuf ||
      this.analyserFilteredFreqBuf.length !== this.filteredAnalyser.frequencyBinCount
    ) {
      this.analyserFilteredFreqBuf = new Uint8Array(this.filteredAnalyser.frequencyBinCount);
    }
    this.rawAnalyser.getFloatTimeDomainData(this.analyserRawTimeBuf);
    this.filteredAnalyser.getFloatTimeDomainData(this.analyserFilteredTimeBuf);
    this.rawAnalyser.getByteFrequencyData(this.analyserRawFreqBuf);
    this.filteredAnalyser.getByteFrequencyData(this.analyserFilteredFreqBuf);
    return {
      rawTime: this.analyserRawTimeBuf,
      filteredTime: this.analyserFilteredTimeBuf,
      rawFreq: this.analyserRawFreqBuf,
      filteredFreq: this.analyserFilteredFreqBuf,
    };
  }

  public startRecording(): void {
    this.recordedChunks = [];
    this.isRecording = true;
    this.recorderWorkletNode?.port.postMessage({ type: 'start' });
  }

  public stopRecording(): { blob: Blob; durationSec: number } {
    this.isRecording = false;
    this.recorderWorkletNode?.port.postMessage({ type: 'stop' });
    const resolve = this.stopFlushResolver;
    this.stopFlushResolver = null;
    resolve?.();
    const sr = this.getSampleRate();
    const total = this.recordedChunks.reduce((acc, c) => acc + c.length, 0);
    const blob = encodeWavPCM16(this.recordedChunks, sr);
    this.recordedChunks = [];
    return { blob, durationSec: total / sr };
  }

  public async stopRecordingAsync(): Promise<{ blob: Blob; durationSec: number }> {
    if (this.recorderWorkletNode && this.isRecording) {
      await new Promise<void>((resolve) => {
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          this.stopFlushResolver = null;
          resolve();
        };
        const timer = window.setTimeout(finish, 120);
        this.stopFlushResolver = finish;
        this.recorderWorkletNode?.port.postMessage({ type: 'stop' });
      });
    }
    this.isRecording = false;
    const sr = this.getSampleRate();
    const total = this.recordedChunks.reduce((acc, c) => acc + c.length, 0);
    const blob = encodeWavPCM16(this.recordedChunks, sr);
    this.recordedChunks = [];
    return { blob, durationSec: total / sr };
  }

  // =========================================================================
  // Built-in Realistic Multi-Instrument Synth (virtual clicks, lessons, maker)
  // =========================================================================
  public noteOn(midi: number, tone?: SA11Tone, velocity = 0.58): void {
    const existingTimer = this.noteOffTimers.get(midi);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      this.noteOffTimers.delete(midi);
    }
    const ctx = this.ensureContext();
    synthEngine.noteOn(ctx, midi, tone, velocity);
  }

  public noteOff(midi: number): void {
    const existingTimer = this.noteOffTimers.get(midi);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      this.noteOffTimers.delete(midi);
    }
    synthEngine.noteOff(midi);
  }

  public allNotesOff(): void {
    for (const timerId of this.noteOffTimers.values()) {
      window.clearTimeout(timerId);
    }
    this.noteOffTimers.clear();
    synthEngine.allNotesOff();
  }

  public playShortNote(midi: number, tone?: SA11Tone, durationMs = 360, velocity = 0.55): void {
    this.noteOn(midi, tone, velocity);
    const id = window.setTimeout(() => {
      this.noteOffTimers.delete(midi);
      synthEngine.noteOff(midi);
    }, durationMs);
    this.noteOffTimers.set(midi, id);
  }

  public scheduleNoteAt(
    midi: number,
    tone: SA11Tone | undefined,
    startTime: number,
    durationSec: number,
    velocity = 0.55
  ): void {
    const ctx = this.ensureContext();
    synthEngine.scheduleNote(ctx, midi, startTime, durationSec, tone, velocity);
  }

  public playChord(midis: number[], tone?: SA11Tone, durationMs = 700): void {
    const vel = Math.max(0.28, 0.62 / Math.sqrt(Math.max(1, midis.length)));
    for (const m of midis) {
      this.noteOn(m, tone, vel);
      const id = window.setTimeout(() => {
        this.noteOffTimers.delete(m);
        synthEngine.noteOff(m);
      }, durationMs);
      this.noteOffTimers.set(m, id);
    }
  }

  public playMetronomeTick(accent = false): void {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(accent ? 1320 : 880, now);
    gain.gain.setValueAtTime(accent ? 0.24 : 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.onended = () => {
      try {
        osc.disconnect();
      } catch {}
      try {
        gain.disconnect();
      } catch {}
    };
    osc.start(now);
    osc.stop(now + 0.05);
  }

  private getDrumNoiseBuffer(ctx: BaseAudioContext): AudioBuffer {
    if (!this.drumNoiseBuffer || this.drumNoiseBuffer.sampleRate !== ctx.sampleRate) {
      const len = Math.max(1, Math.floor(ctx.sampleRate * 0.25));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.drumNoiseBuffer = buf;
    }
    return this.drumNoiseBuffer;
  }

  public scheduleDrumHit(
    ctx: BaseAudioContext,
    kind: 'kick' | 'snare' | 'hihat' | 'clap',
    startTime: number,
    destination?: AudioNode
  ): void {
    const out = destination ?? ctx.destination;
    const now = Math.max(0, startTime);

    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(g);
      g.connect(out);
      osc.onended = () => {
        try {
          osc.disconnect();
        } catch {}
        try {
          g.disconnect();
        } catch {}
      };
      osc.start(now);
      osc.stop(now + 0.2);
    } else if (kind === 'snare' || kind === 'clap') {
      const src = ctx.createBufferSource();
      src.buffer = this.getDrumNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = kind === 'snare' ? 1800 : 1200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      src.connect(hp);
      hp.connect(g);
      g.connect(out);
      src.onended = () => {
        try {
          src.disconnect();
        } catch {}
        try {
          hp.disconnect();
        } catch {}
        try {
          g.disconnect();
        } catch {}
      };
      src.start(now);
      src.stop(now + 0.13);
    } else {
      // hihat
      const src = ctx.createBufferSource();
      src.buffer = this.getDrumNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7500;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(out);
      src.onended = () => {
        try {
          src.disconnect();
        } catch {}
        try {
          hp.disconnect();
        } catch {}
        try {
          g.disconnect();
        } catch {}
      };
      src.start(now);
      src.stop(now + 0.05);
    }
  }

  public playDrumHit(kind: 'kick' | 'snare' | 'hihat' | 'clap', startTime?: number): void {
    const ctx = this.ensureContext();
    this.scheduleDrumHit(ctx, kind, startTime ?? ctx.currentTime);
  }
}

export const audioEngine = new SA11AudioEngine();
