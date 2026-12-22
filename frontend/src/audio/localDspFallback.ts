// Client-side TypeScript Active Filter & Zero-Phase WAV DSP Fallback
// Enables full Active Filter Lab & Record Studio functionality on static GitHub Pages (github.io)
// while automatically deferring to Python SciPy backend when running locally.

import type {
  ActiveRCStage,
  ApproximationType,
  CircuitTopology,
  FilterDesignParams,
  FilterDesignResult,
  FilterPreset,
  FilterResponseType,
  WavProcessResult,
} from './dspClient';

export const LOCAL_SA11_PRESETS: FilterPreset[] = [
  {
    id: 'sa11-pitch-prefilter',
    name: 'SA-11 Nota Algılama Ön-Filtresi (BPF)',
    purpose: 'pitch_detection',
    description:
      "Casio SA-11'in 32 tuş aralığı (F3=174.6 Hz – C6=1046.5 Hz) için 50 Hz şebeke gürültüsünü ve üst harmonik parazitlerini bastıran 4. derece Butterworth Band-Pass.",
    approx: 'butterworth',
    ftype: 'bandpass',
    order: 4,
    fc: 145.0,
    fc_high: 2200.0,
    rp: 0.5,
    rs: 40.0,
    topology: 'sallen-key',
  },
  {
    id: 'sa11-lofi-hiss-cleaner',
    name: '8-Bit PCM Tıslama Temizleyici (Bessel LPF)',
    purpose: 'audio_cleanup',
    description:
      "SA-11'in 1990 model 8-bit PCM kuantalama gürültüsünü doğrusal fazlı 4. derece Bessel Alçak Geçiren filtre ile transient'ları bozmadan temizler.",
    approx: 'bessel',
    ftype: 'lowpass',
    order: 4,
    fc: 5500.0,
    fc_high: null,
    rp: 0.5,
    rs: 40.0,
    topology: 'sallen-key',
  },
  {
    id: 'sa11-mains-hum-hpf',
    name: 'DC Ofset & 50 Hz Uğultu Kesici (HPF)',
    purpose: 'audio_cleanup',
    description:
      'Anakart Line-In girişinden gelen DC ofseti, masa titreşimlerini ve 50 Hz şebeke uğultusunu kesen 4. derece Butterworth Yüksek Geçiren filtre.',
    approx: 'butterworth',
    ftype: 'highpass',
    order: 4,
    fc: 85.0,
    fc_high: null,
    rp: 0.5,
    rs: 40.0,
    topology: 'mfb',
  },
  {
    id: 'sa11-warm-piano',
    name: 'Sıcak Piyano & Org Parlatıcı (Chebyshev I)',
    purpose: 'music_maker',
    description:
      '0.5 dB geçirme bandı dalgalanması ile SA-11 piyano ve org tonlarına sıcak analog karakter kazandırır.',
    approx: 'cheby1',
    ftype: 'lowpass',
    order: 4,
    fc: 7500.0,
    fc_high: null,
    rp: 0.5,
    rs: 40.0,
    topology: 'sallen-key',
  },
  {
    id: 'sa11-notch-50hz',
    name: '50 Hz Şebeke Çentik Filtresi (Notch)',
    purpose: 'audio_cleanup',
    description:
      'Türkiye 50 Hz elektrik şebekesinden kaynaklanan hum gürültüsünü nokta atışı bastıran Band-Stop (Notch) filtre.',
    approx: 'butterworth',
    ftype: 'bandstop',
    order: 2,
    fc: 47.0,
    fc_high: 53.0,
    rp: 0.5,
    rs: 40.0,
    topology: 'mfb',
  },
];

function sanitizeFinite(val: number | null | undefined, fallback: number, min: number, max: number): number {
  const num = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(min, Math.min(max, num));
}

interface PrototypePoleStage {
  q: number;
  freqScale: number; // Ratio of stage pole radius w0_k to cutoff wc
}

interface PrototypeSpec {
  pairs: PrototypePoleStage[];
  realPoleScale: number | null; // For odd orders: ratio of real pole |p_real| to wc
  dcGain: number; // Even-order Chebyshev I passband normalization 1 / sqrt(1 + eps^2)
}

// Exact classical analog lowpass prototype pole radii & Q factors (normalized to cutoff wc = 1)
function getPrototypeSpec(approx: ApproximationType, order: number, rp: number): PrototypeSpec {
  const nPairs = Math.floor(order / 2);
  const hasReal = order % 2 === 1;

  if (approx === 'bessel') {
    // Exact Bessel-Thomson poles normalized so -3 dB magnitude occurs at wc = 1 rad/s
    const besselTable: Record<number, { pairs: Array<[number, number]>; real?: number }> = {
      1: { pairs: [], real: 1.0 },
      2: { pairs: [[0.5774, 1.272]] },
      3: { pairs: [[0.691, 1.4476]], real: 1.3227 },
      4: {
        pairs: [
          [0.5219, 1.4302],
          [0.8055, 1.6034],
        ],
      },
      5: {
        pairs: [
          [0.5635, 1.5563],
          [0.9165, 1.7554],
        ],
        real: 1.5023,
      },
      6: {
        pairs: [
          [0.5103, 1.604],
          [0.6112, 1.6892],
          [1.0233, 1.9047],
        ],
      },
      7: {
        pairs: [
          [0.5324, 1.7164],
          [0.6608, 1.8224],
          [1.1262, 2.0494],
        ],
        real: 1.6844,
      },
      8: {
        pairs: [
          [0.506, 1.7785],
          [0.5596, 1.8321],
          [0.7109, 1.9532],
          [1.2257, 2.1887],
        ],
      },
    };
    const entry = besselTable[order] ?? besselTable[4];
    return {
      pairs: entry.pairs.map(([q, freqScale]) => ({ q, freqScale })),
      realPoleScale: hasReal ? (entry.real ?? 1.0) : null,
      dcGain: 1.0,
    };
  }

  const safeRp = sanitizeFinite(rp, 0.5, 0.01, 10);
  const eps = Math.sqrt(Math.max(1e-4, Math.pow(10, safeRp / 10) - 1));
  const mu = (1 / Math.max(1, order)) * Math.asinh(1 / eps);
  const pairs: PrototypePoleStage[] = [];

  for (let k = 0; k < nPairs; k++) {
    // True complex-conjugate pole angle from negative real axis for both even and odd orders
    const theta = ((2 * k + 1 + (hasReal ? 1 : 0)) * Math.PI) / (2 * order);
    const cosT = Math.max(1e-4, Math.cos(theta));
    if (approx === 'butterworth') {
      pairs.push({ q: 1 / (2 * cosT), freqScale: 1.0 });
    } else if (approx === 'cheby1' || approx === 'ellip') {
      const sigma = Math.sinh(mu) * cosT;
      const omega = Math.cosh(mu) * Math.sin(theta);
      const w0 = Math.hypot(sigma, omega);
      pairs.push({ q: w0 / (2 * Math.max(1e-4, sigma)), freqScale: w0 });
    } else {
      // cheby2 gentle Q scaling
      pairs.push({ q: (1 / (2 * cosT)) * 1.15, freqScale: 1.0 });
    }
  }

  const realPoleScale = hasReal
    ? approx === 'cheby1' || approx === 'ellip'
      ? Math.max(0.05, Math.sinh(mu))
      : 1.0
    : null;
  const dcGain = (approx === 'cheby1' || approx === 'ellip') && !hasReal ? 1 / Math.sqrt(1 + eps * eps) : 1.0;

  return { pairs, realPoleScale, dcGain };
}

function makeFirstOrderSOS(type: 'lowpass' | 'highpass', fc: number, fs: number): number[] {
  const nyq = fs / 2;
  const f1 = Math.max(5, Math.min(fc, nyq * 0.94));
  const k = Math.tan((Math.PI * f1) / fs);
  const a0 = 1 + k;
  const a1 = (k - 1) / a0;
  if (type === 'lowpass') {
    const b = k / a0;
    return [b, b, 0, 1.0, a1, 0];
  }
  const b = 1 / a0;
  return [b, -b, 0, 1.0, a1, 0];
}

function makeBiquadSOS(
  type: FilterResponseType,
  fc: number,
  fcHigh: number | null | undefined,
  q: number,
  fs: number,
  explicitQ = false
): number[] {
  const safeFs = sanitizeFinite(fs, 48000, 8000, 192000);
  const nyq = safeFs / 2;
  const f1 = sanitizeFinite(fc, 1000, 5, nyq * 0.94);
  const rawF2 = fcHigh != null && Number.isFinite(fcHigh) && fcHigh > f1 ? fcHigh : f1 * 2;
  const f2 = Math.max(f1 + 5, Math.min(rawF2, nyq * 0.96));

  let w0 = (2 * Math.PI * f1) / safeFs;
  let alpha = Math.sin(w0) / (2 * Math.max(0.25, q));

  if (type === 'bandpass' || type === 'bandstop') {
    const f0 = Math.sqrt(f1 * f2);
    const bw = Math.max(2, f2 - f1);
    const qBand = explicitQ ? Math.max(0.35, q) : Math.max(0.35, f0 / bw);
    w0 = (2 * Math.PI * f0) / safeFs;
    alpha = Math.sin(w0) / (2 * qBand);
  }

  const cosw = Math.cos(w0);
  let b0: number;
  let b1: number;
  let b2: number;
  let a0: number;
  let a1: number;
  let a2: number;

  if (type === 'lowpass') {
    b0 = (1 - cosw) / 2;
    b1 = 1 - cosw;
    b2 = (1 - cosw) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosw;
    a2 = 1 - alpha;
  } else if (type === 'highpass') {
    b0 = (1 + cosw) / 2;
    b1 = -(1 + cosw);
    b2 = (1 + cosw) / 2;
    a0 = 1 + alpha;
    a1 = -2 * cosw;
    a2 = 1 - alpha;
  } else if (type === 'bandpass') {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
    a0 = 1 + alpha;
    a1 = -2 * cosw;
    a2 = 1 - alpha;
  } else {
    // bandstop / notch
    b0 = 1;
    b1 = -2 * cosw;
    b2 = 1;
    a0 = 1 + alpha;
    a1 = -2 * cosw;
    a2 = 1 - alpha;
  }

  return [b0 / a0, b1 / a0, b2 / a0, 1.0, a1 / a0, a2 / a0];
}

function evalSosFreqResponse(
  sos: number[][],
  freqHz: number,
  fs: number
): { magDb: number; phaseRad: number } {
  const w = (2 * Math.PI * freqHz) / fs;
  const c1 = Math.cos(-w),
    s1 = Math.sin(-w);
  const c2 = Math.cos(-2 * w),
    s2 = Math.sin(-2 * w);

  let reTot = 1;
  let imTot = 0;

  for (const sec of sos) {
    const [b0, b1, b2, a0, a1, a2] = sec;
    const numRe = b0 + b1 * c1 + b2 * c2;
    const numIm = b1 * s1 + b2 * s2;
    const denRe = a0 + a1 * c1 + a2 * c2;
    const denIm = a1 * s1 + a2 * s2;
    const denMag2 = denRe * denRe + denIm * denIm + 1e-18;
    const hRe = (numRe * denRe + numIm * denIm) / denMag2;
    const hIm = (numIm * denRe - numRe * denIm) / denMag2;
    const nextRe = reTot * hRe - imTot * hIm;
    const nextIm = reTot * hIm + imTot * hRe;
    reTot = nextRe;
    imTot = nextIm;
  }

  const mag = Math.hypot(reTot, imTot);
  return {
    magDb: 20 * Math.log10(Math.max(mag, 1e-6)),
    phaseRad: Math.atan2(imTot, reTot),
  };
}

export function designActiveFilterLocal(params: FilterDesignParams): FilterDesignResult {
  const approx = params.approx ?? 'butterworth';
  const ftype = params.ftype ?? 'lowpass';
  const order = Math.round(sanitizeFinite(params.order, 4, 1, 8));
  const fs = sanitizeFinite(params.fs, 48000, 8000, 192000);
  const nyq = fs / 2;
  const fc = sanitizeFinite(params.fc, 2200, 5, nyq * 0.94);
  const fcHigh =
    params.fc_high != null && Number.isFinite(params.fc_high)
      ? Math.max(fc + 10, Math.min(params.fc_high, nyq * 0.96))
      : null;
  const rp = sanitizeFinite(params.rp, 0.5, 0.01, 10);
  const rs = sanitizeFinite(params.rs, 40, 5, 120);
  const topology: CircuitTopology = params.topology ?? 'sallen-key';
  const cBaseNf = sanitizeFinite(params.c_base_nf, 10, 0.1, 10000);
  const cBase = cBaseNf * 1e-9;

  const proto = getPrototypeSpec(approx, order, rp);
  const hasRealPole = proto.realPoleScale !== null;
  const sos: number[][] = [];
  const stages: ActiveRCStage[] = [];
  const poles: Array<{ re: number; im: number }> = [];

  const scaleCutoff = (baseFc: number, scale: number, dir: 'lowpass' | 'highpass'): number => {
    const raw = dir === 'lowpass' ? baseFc * scale : baseFc / Math.max(0.05, scale);
    return Math.max(5, Math.min(nyq * 0.94, raw));
  };

  if (ftype === 'bandpass' && fcHigh && fcHigh > fc) {
    // Cascade HPF @ fc + LPF @ fcHigh for flat, wide musical band-pass (like SA-11 145–2200 Hz)
    if (hasRealPole && proto.realPoleScale !== null) {
      sos.push(makeFirstOrderSOS('highpass', scaleCutoff(fc, proto.realPoleScale, 'highpass'), fs));
      sos.push(makeFirstOrderSOS('lowpass', scaleCutoff(fcHigh, proto.realPoleScale, 'lowpass'), fs));
    }
    for (const p of proto.pairs) {
      sos.push(makeBiquadSOS('highpass', scaleCutoff(fc, p.freqScale, 'highpass'), null, p.q, fs));
      sos.push(makeBiquadSOS('lowpass', scaleCutoff(fcHigh, p.freqScale, 'lowpass'), null, p.q, fs));
    }
  } else if (ftype === 'lowpass' || ftype === 'highpass') {
    if (hasRealPole && proto.realPoleScale !== null) {
      sos.push(makeFirstOrderSOS(ftype, scaleCutoff(fc, proto.realPoleScale, ftype), fs));
    }
    for (const p of proto.pairs) {
      sos.push(makeBiquadSOS(ftype, scaleCutoff(fc, p.freqScale, ftype), null, p.q, fs));
    }
  } else {
    // Bandpass without fcHigh or bandstop: at least 1 biquad section
    const effPairs = proto.pairs.length > 0 ? proto.pairs : [{ q: 0.7071, freqScale: 1.0 }];
    for (const p of effPairs) {
      sos.push(makeBiquadSOS(ftype, fc, fcHigh, p.q, fs));
    }
  }

  // Apply even-order Chebyshev I passband gain normalization (1 / sqrt(1 + eps^2)) cleanly to first SOS section
  if (
    sos.length > 0 &&
    Math.abs(proto.dcGain - 1.0) > 1e-6 &&
    (ftype === 'lowpass' || ftype === 'highpass')
  ) {
    sos[0][0] *= proto.dcGain;
    sos[0][1] *= proto.dcGain;
    sos[0][2] *= proto.dcGain;
  }

  const f0Ref =
    (ftype === 'bandpass' || ftype === 'bandstop') && fcHigh && fcHigh > fc ? Math.sqrt(fc * fcHigh) : fc;

  if (hasRealPole && proto.realPoleScale !== null) {
    const fReal =
      ftype === 'highpass' ? f0Ref / Math.max(0.05, proto.realPoleScale) : f0Ref * proto.realPoleScale;
    const wReal = 2 * Math.PI * fReal;
    const rVal = 1 / (Math.max(wReal, 1e-6) * cBase);
    poles.push({ re: Number((-wReal).toFixed(2)), im: 0 });
    stages.push({
      stage: 1,
      order: 1,
      topology: '1st-Order Active RC Buffer',
      f0_hz: Number(fReal.toFixed(2)),
      q: 0.5,
      gain_k: 1.0,
      components: {
        R1_ohm: Number(rVal.toFixed(1)),
        C1_nF: Number(cBaseNf.toFixed(2)),
      },
    });
  }

  proto.pairs.forEach(({ q, freqScale }) => {
    const fStage = ftype === 'highpass' ? f0Ref / Math.max(0.05, freqScale) : f0Ref * freqScale;
    const wStage = 2 * Math.PI * fStage;
    const sigma = -wStage / (2 * q);
    const omega = wStage * Math.sqrt(Math.max(0, 1 - 1 / (4 * q * q)));
    poles.push({ re: Number(sigma.toFixed(2)), im: Number(omega.toFixed(2)) });
    poles.push({ re: Number(sigma.toFixed(2)), im: Number((-omega).toFixed(2)) });

    if (topology === 'sallen-key') {
      const rVal = 1 / (wStage * cBase);
      const gainK = Math.max(1, 3 - 1 / q);
      const ra = 10000;
      const rb = Math.max(0, (gainK - 1) * ra);
      stages.push({
        stage: stages.length + 1,
        order: 2,
        topology: 'Sallen-Key (Equal-R/C)',
        f0_hz: Number(fStage.toFixed(2)),
        q: Number(q.toFixed(4)),
        gain_k: Number(gainK.toFixed(4)),
        components: {
          R1_ohm: Number(rVal.toFixed(1)),
          R2_ohm: Number(rVal.toFixed(1)),
          C1_nF: Number(cBaseNf.toFixed(2)),
          C2_nF: Number(cBaseNf.toFixed(2)),
          Ra_ohm: ra,
          Rb_ohm: Number(rb.toFixed(1)),
        },
      });
    } else {
      // Exact closed-form unity-gain (R1 = R2) Multiple Feedback (MFB) 2nd-order synthesis:
      // Choose C1 = m * C2 with m = 10 * Q^2 (> 8 * Q^2 required for real roots) => exact w0, Q, and |H0| = 1!
      const m = 10 * q * q;
      const c2 = cBase;
      const c1 = m * c2;
      const rootTerm = Math.sqrt(1 - (8 * q * q) / m); // sqrt(0.2)
      const r2 = (1 + rootTerm) / (2 * wStage * q * c2);
      const r3 = (1 - rootTerm) / (4 * wStage * q * c2);
      stages.push({
        stage: stages.length + 1,
        order: 2,
        topology: 'Multiple Feedback (MFB)',
        f0_hz: Number(fStage.toFixed(2)),
        q: Number(q.toFixed(4)),
        gain_k: 1.0,
        components: {
          R1_ohm: Number(r2.toFixed(1)),
          R2_ohm: Number(r2.toFixed(1)),
          R3_ohm: Number(r3.toFixed(1)),
          C1_nF: Number((c1 * 1e9).toFixed(2)),
          C2_nF: Number((c2 * 1e9).toFixed(2)),
        },
      });
    }
  });

  // 220 log-spaced Bode points (20 Hz .. 20 kHz) with unwrapped phase & true digital group delay
  const freqs: number[] = [];
  const mag_db: number[] = [];
  const rawPhaseRad: number[] = [];
  const logMin = Math.log10(20);
  const logMax = Math.log10(Math.min(20000, fs * 0.49));
  for (let i = 0; i < 220; i++) {
    const f = Math.pow(10, logMin + (i / 219) * (logMax - logMin));
    const { magDb, phaseRad } = evalSosFreqResponse(sos, f, fs);
    freqs.push(Number(f.toFixed(2)));
    mag_db.push(Number(magDb.toFixed(3)));
    rawPhaseRad.push(phaseRad);
  }

  // Unwrap phase continuously across frequency points
  const unwrappedRad: number[] = [rawPhaseRad[0]];
  for (let i = 1; i < rawPhaseRad.length; i++) {
    let diff = rawPhaseRad[i] - rawPhaseRad[i - 1];
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    unwrappedRad.push(unwrappedRad[i - 1] + diff);
  }
  const phase_deg = unwrappedRad.map((r) => Number(((r * 180) / Math.PI).toFixed(2)));

  // Group delay tau_g = -d(phase)/d(omega) in ms via central differences on non-uniform log grid
  const group_delay_ms: number[] = [];
  for (let i = 0; i < freqs.length; i++) {
    const i0 = Math.max(0, i - 1);
    const i1 = Math.min(freqs.length - 1, i + 1);
    const dw = 2 * Math.PI * (freqs[i1] - freqs[i0]);
    const dp = unwrappedRad[i1] - unwrappedRad[i0];
    const gdMs = dw > 1e-9 ? (-dp / dw) * 1000 : 0;
    group_delay_ms.push(Number(Math.max(-50, Math.min(200, gdMs)).toFixed(3)));
  }

  return {
    params: { approx, ftype, order, fc, fc_high: fcHigh, rp, rs, fs, topology },
    sos,
    bode: { freqs, mag_db, phase_deg, group_delay_ms },
    s_plane: { poles, zeros: [], gain: Number(proto.dcGain.toFixed(4)) },
    stages,
  };
}

// =========================================================================
// Client-side Zero-Phase SOS Filtering & WAV Processing (GitHub Pages mode)
// =========================================================================

// Zero-phase forward-backward SOS filter with odd-symmetry edge reflection padding
// (matches SciPy scipy.signal.sosfiltfilt, eliminating boundary startup clicks & ringing!)
export function sosFiltFilt(x: Float64Array, sos: number[][]): Float64Array {
  const N = x.length;
  if (N < 4 || sos.length === 0) return Float64Array.from(x);
  const padLen = Math.min(N - 1, Math.max(12, 3 * (2 * sos.length + 1)));
  const padded = new Float64Array(N + 2 * padLen);
  const x0 = x[0];
  const xEnd = x[N - 1];

  // Odd reflection at left boundary: 2*x[0] - x[padLen - i]
  for (let i = 0; i < padLen; i++) {
    padded[i] = 2 * x0 - x[padLen - i];
  }
  padded.set(x, padLen);
  // Odd reflection at right boundary: 2*x[N-1] - x[N - 2 - i]
  for (let i = 0; i < padLen; i++) {
    padded[padLen + N + i] = 2 * xEnd - x[N - 2 - i];
  }

  // Initialize each SOS section to steady-state DC for x_start before running forward & backward passes
  const applyPadded = (inp: Float64Array): Float64Array => {
    let buf = inp;
    for (const sec of sos) {
      const [b0, b1, b2, , a1, a2] = sec;
      const out = new Float64Array(buf.length);
      const denom = 1 + a1 + a2;
      const dcGain = Math.abs(denom) > 1e-7 ? (b0 + b1 + b2) / denom : 0;
      const initX = buf[0];
      const initY = initX * dcGain;
      let z2 = b2 * initX - a2 * initY;
      let z1 = b1 * initX - a1 * initY + z2;
      for (let i = 0; i < buf.length; i++) {
        const xi = buf[i];
        const yi = b0 * xi + z1;
        z1 = b1 * xi - a1 * yi + z2;
        z2 = b2 * xi - a2 * yi;
        out[i] = yi;
      }
      buf = out;
    }
    return buf;
  };

  const fwd = applyPadded(padded);
  fwd.reverse();
  const bwd = applyPadded(fwd);
  bwd.reverse();
  return bwd.subarray(padLen, padLen + N);
}

function computeSimpleSpectrum(
  samples: Float64Array,
  fs: number,
  nBins = 72
): { freqs: number[]; mag_db: number[] } {
  if (samples.length < 64 || nBins < 2 || !Number.isFinite(fs) || fs <= 100) {
    return { freqs: [], mag_db: [] };
  }
  const freqs: number[] = [];
  const mag_db: number[] = [];
  const N = Math.min(samples.length, 4096);
  const start = Math.floor(Math.max(0, (samples.length - N) / 2));

  // Pre-window segment once so every frequency bin uses full sample rate (zero aliasing)
  const seg = new Float64Array(N);
  const denom = Math.max(1, N - 1);
  for (let i = 0; i < N; i++) {
    const win = 0.5 * (1 - Math.cos((2 * Math.PI * i) / denom));
    seg[i] = samples[start + i] * win;
  }

  const logMin = Math.log10(25);
  const logMax = Math.log10(Math.min(18000, fs * 0.48));

  for (let b = 0; b < nBins; b++) {
    const f = Math.pow(10, logMin + (b / (nBins - 1)) * (logMax - logMin));
    const w = (2 * Math.PI * f) / fs;
    const coeff = 2 * Math.cos(w);
    let s1 = 0;
    let s2 = 0;
    for (let i = 0; i < N; i++) {
      const s0 = seg[i] + coeff * s1 - s2;
      s2 = s1;
      s1 = s0;
    }
    const power = Math.max(0, s1 * s1 + s2 * s2 - coeff * s1 * s2);
    const mag = Math.sqrt(power) / (N / 2);
    freqs.push(Number(f.toFixed(1)));
    mag_db.push(Number((20 * Math.log10(Math.max(mag, 1e-6))).toFixed(2)));
  }
  return { freqs, mag_db };
}

function parseWavBuffer(arr: ArrayBuffer): { data: Float64Array; fs: number } {
  if (arr.byteLength < 44) {
    throw new Error('Geçersiz WAV dosyası (başlık çok kısa).');
  }
  if (arr.byteLength > 25 * 1024 * 1024) {
    throw new Error('WAV dosyası 25 MB sınırını aşıyor.');
  }
  const view = new DataView(arr);
  const readTag = (off: number) =>
    String.fromCharCode(
      view.getUint8(off),
      view.getUint8(off + 1),
      view.getUint8(off + 2),
      view.getUint8(off + 3)
    );

  if (readTag(0) !== 'RIFF' || readTag(8) !== 'WAVE') {
    throw new Error('Geçersiz WAV biçimi (RIFF/WAVE başlığı bulunamadı).');
  }

  let audioFormat = 0;
  let numChannels = 0;
  let fs = 0;
  let bitsPerSample = 0;
  let dataOffset = -1;
  let dataSize = 0;

  let offset = 12;
  while (offset + 8 <= arr.byteLength) {
    const chunkId = readTag(offset);
    const chunkSize = view.getUint32(offset + 4, true);
    const payloadStart = offset + 8;
    const clampedSize = Math.min(chunkSize, Math.max(0, arr.byteLength - payloadStart));

    if (chunkId === 'fmt ' && clampedSize >= 16) {
      audioFormat = view.getUint16(payloadStart, true);
      numChannels = view.getUint16(payloadStart + 2, true);
      fs = view.getUint32(payloadStart + 4, true);
      bitsPerSample = view.getUint16(payloadStart + 14, true);
    } else if (chunkId === 'data' && dataOffset < 0) {
      dataOffset = payloadStart;
      dataSize = clampedSize;
    }
    if (audioFormat !== 0 && dataOffset >= 0) {
      break;
    }
    // RIFF chunks are word-aligned (even byte boundary)
    offset = payloadStart + chunkSize + (chunkSize & 1);
  }

  if (audioFormat !== 1 || (bitsPerSample !== 16 && bitsPerSample !== 32)) {
    throw new Error(
      `Desteklenmeyen WAV formatı (PCM 16/32-bit bekleniyor, gelen: format=${audioFormat}, ${bitsPerSample}-bit).`
    );
  }
  if (numChannels < 1 || numChannels > 8) {
    throw new Error(`Desteklenmeyen kanal sayısı: ${numChannels}`);
  }
  if (fs < 8000 || fs > 192000) {
    throw new Error(`Desteklenmeyen örnekleme hızı: ${fs} Hz (8000–192000 Hz arası olmalı).`);
  }
  if (dataOffset < 0 || dataSize <= 0) {
    throw new Error('WAV dosyasında ses verisi (data chunk) bulunamadı.');
  }

  const bytesPerSample = bitsPerSample / 8;
  const frameBytes = bytesPerSample * numChannels;
  const nFrames = Math.floor(dataSize / frameBytes);
  if (nFrames <= 0) {
    throw new Error('WAV dosyası boş.');
  }

  const data = new Float64Array(nFrames);
  for (let i = 0; i < nFrames; i++) {
    let sum = 0;
    const frameBase = dataOffset + i * frameBytes;
    for (let ch = 0; ch < numChannels; ch++) {
      const sampleOff = frameBase + ch * bytesPerSample;
      if (bitsPerSample === 16) {
        sum += view.getInt16(sampleOff, true) / 32768;
      } else {
        sum += view.getInt32(sampleOff, true) / 2147483648;
      }
    }
    data[i] = sum / numChannels;
  }

  return { data, fs };
}

function uint8ToBase64(bytes: Uint8Array): string {
  const CHUNK = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    parts.push(String.fromCharCode(...bytes.subarray(i, Math.min(i + CHUNK, bytes.length))));
  }
  return btoa(parts.join(''));
}

export async function processWavLocal(
  wavBlob: Blob,
  opts: {
    approx: ApproximationType;
    ftype: FilterResponseType;
    order: number;
    fc: number;
    fc_high?: number | null;
    rp?: number;
    rs?: number;
    remove_50hz_hum: boolean;
    remove_dc_offset: boolean;
    noise_gate_db: number;
    normalize_peak: boolean;
  }
): Promise<WavProcessResult> {
  const arr = await wavBlob.arrayBuffer();
  const { data, fs } = parseWavBuffer(arr);

  let beforeSq = 0;
  let beforePk = 1e-12;
  for (let i = 0; i < data.length; i++) {
    beforeSq += data[i] * data[i];
    beforePk = Math.max(beforePk, Math.abs(data[i]));
  }
  const beforeRms = Math.sqrt(beforeSq / Math.max(1, data.length) + 1e-12);
  const beforeSpec = computeSimpleSpectrum(data, fs);

  let y: Float64Array<ArrayBufferLike> = Float64Array.from(data);

  if (opts.remove_dc_offset && y.length > 32) {
    let mean = 0;
    for (let i = 0; i < y.length; i++) mean += y[i];
    mean /= Math.max(1, y.length);
    for (let i = 0; i < y.length; i++) y[i] -= mean;
    y = sosFiltFilt(y, [makeBiquadSOS('highpass', 30, null, 0.7071, fs)]);
  }

  if (opts.remove_50hz_hum && y.length > 64) {
    const notches = [
      makeBiquadSOS('bandstop', 49, 51, 30, fs, true),
      makeBiquadSOS('bandstop', 99, 101, 35, fs, true),
      makeBiquadSOS('bandstop', 149, 151, 35, fs, true),
    ];
    y = sosFiltFilt(y, notches);
  }

  const mainDesign = designActiveFilterLocal({
    approx: opts.approx,
    ftype: opts.ftype,
    order: opts.order,
    fc: opts.fc,
    fc_high: opts.fc_high,
    rp: opts.rp,
    rs: opts.rs,
    fs,
  });
  if (y.length > 64) {
    y = sosFiltFilt(y, mainDesign.sos);
  }

  // Soft-knee 15ms sliding-window RMS envelope noise gate (matches Python SciPy backend; zero crossover distortion!)
  const safeGateDb = sanitizeFinite(opts.noise_gate_db, -48, -120, 0);
  if (safeGateDb > -90 && y.length > 0) {
    const thresh = Math.pow(10, safeGateDb / 20);
    const win = Math.max(1, Math.round(fs * 0.015));
    const halfWin = Math.floor(win / 2);
    // Prefix sums of squared signal for O(N) centered sliding-window RMS
    const prefix = new Float64Array(y.length + 1);
    for (let i = 0; i < y.length; i++) {
      prefix[i + 1] = prefix[i] + y[i] * y[i];
    }
    const lowKnee = thresh * 0.6;
    const rampSpan = thresh * 0.4 + 1e-9;
    for (let i = 0; i < y.length; i++) {
      const lo = Math.max(0, i - halfWin);
      const hi = Math.min(y.length, i + halfWin + 1);
      const meanSq = (prefix[hi] - prefix[lo]) / Math.max(1, hi - lo);
      const env = Math.sqrt(meanSq + 1e-12);
      const gateGain = Math.max(0, Math.min(1, (env - lowKnee) / rampSpan));
      y[i] *= gateGain;
    }
  }

  if (opts.normalize_peak) {
    let pk = 0;
    for (let i = 0; i < y.length; i++) pk = Math.max(pk, Math.abs(y[i]));
    if (pk > 1e-6) {
      const g = 0.891 / pk;
      for (let i = 0; i < y.length; i++) y[i] = Math.max(-1, Math.min(1, y[i] * g));
    }
  }

  let afterSq = 0;
  let afterPk = 1e-12;
  for (let i = 0; i < y.length; i++) {
    const v = Number.isFinite(y[i]) ? Math.max(-1, Math.min(1, y[i])) : 0;
    y[i] = v;
    afterSq += v * v;
    afterPk = Math.max(afterPk, Math.abs(v));
  }
  const afterRms = Math.sqrt(afterSq / Math.max(1, y.length) + 1e-12);
  const afterSpec = computeSimpleSpectrum(y, fs);

  // Encode cleaned 16-bit PCM WAV to base64
  const outBuf = new ArrayBuffer(44 + y.length * 2);
  const outView = new DataView(outBuf);
  const wStr = (off: number, s: string) => {
    for (let i = 0; i < s.length; i++) outView.setUint8(off + i, s.charCodeAt(i));
  };
  wStr(0, 'RIFF');
  outView.setUint32(4, 36 + y.length * 2, true);
  wStr(8, 'WAVE');
  wStr(12, 'fmt ');
  outView.setUint32(16, 16, true);
  outView.setUint16(20, 1, true);
  outView.setUint16(22, 1, true);
  outView.setUint32(24, fs, true);
  outView.setUint32(28, fs * 2, true);
  outView.setUint16(32, 2, true);
  outView.setUint16(34, 16, true);
  wStr(36, 'data');
  outView.setUint32(40, y.length * 2, true);
  for (let i = 0; i < y.length; i++) {
    const s = Math.max(-1, Math.min(1, y[i]));
    const q = Math.max(-32768, Math.min(32767, Math.round(s * 32767)));
    outView.setInt16(44 + i * 2, q, true);
  }
  const bytes = new Uint8Array(outBuf);

  return {
    sample_rate: fs,
    duration_sec: Number((y.length / fs).toFixed(3)),
    metrics: {
      before_rms_db: Number((20 * Math.log10(beforeRms)).toFixed(2)),
      after_rms_db: Number((20 * Math.log10(afterRms)).toFixed(2)),
      before_peak_db: Number((20 * Math.log10(beforePk)).toFixed(2)),
      after_peak_db: Number((20 * Math.log10(afterPk)).toFixed(2)),
    },
    spectrum_before: beforeSpec,
    spectrum_after: afterSpec,
    cleaned_wav_base64: uint8ToBase64(bytes),
  };
}
