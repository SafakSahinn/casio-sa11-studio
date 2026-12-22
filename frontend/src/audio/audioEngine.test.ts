// Automated DSP & Music Staff Unit Tests for SA-11 Studio
// Run via: npm test (compiles with local TypeScript and executes on Node's built-in node:test runner)

import {
  detectChordSpectralComb,
  detectKeySpectralComb,
  detectPitchYIN,
  detectVolumeBeep,
  estimateSa11VolumeLevel,
  measureDominantToneHz,
} from './audioEngine';
import { designActiveFilterLocal, processWavLocal, sosFiltFilt } from './localDspFallback';
import { SA11SynthEngine } from './synthEngine';
import { SA11_KEYS, SA11_TONES, MUSIC_LESSONS, FAMOUS_SONGS, midiToFreq } from '../data/sa11Data';
import { ACADEMIC_CURRICULUM, ACADEMIC_BOOKS } from '../data/academicCurriculum';
import { BEGINNER_STUDY_GUIDES } from '../data/beginnerStudyGuides';
import {
  midiToStaffPosition,
  formatStaffNoteLabel,
  resolveInlineAccidental,
  KEY_SIGNATURE_META,
  parseBeatsPerBar,
  computeBarlineIndices,
} from '../components/MusicStaffSVG';

export interface UnitTestCase {
  name: string;
  run: () => void | Promise<void>;
}

const SAMPLE_RATE = 48000;
const BUF_LEN = 4096;

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(message);
  }
}

function assertArrayEqual(actual: number[], expected: number[], label: string): void {
  const ok = actual.length === expected.length && actual.every((v, i) => v === expected[i]);
  if (!ok) {
    throw new Error(`${label}: expected [${expected.join(', ')}], got [${actual.join(', ')}]`);
  }
}

// Deterministic PRNG (Mulberry32) so all tests are 100% reproducible
function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function synthSingleNote(
  freqHz: number,
  harmonics: number[],
  noiseAmp = 0,
  detuneCents = 0,
  seed = 42
): Float32Array {
  const buf = new Float32Array(BUF_LEN);
  const f0 = freqHz * Math.pow(2, detuneCents / 1200);
  const rng = createRng(seed);
  for (let i = 0; i < BUF_LEN; i++) {
    const t = i / SAMPLE_RATE;
    let v = 0;
    for (let h = 0; h < harmonics.length; h++) {
      const hf = f0 * (h + 1);
      if (hf < SAMPLE_RATE * 0.48) {
        v += harmonics[h] * Math.sin(2 * Math.PI * hf * t);
      }
    }
    if (noiseAmp > 0) {
      v += (rng() * 2 - 1) * noiseAmp;
    }
    buf[i] = v * 0.25;
  }
  return buf;
}

function synthChord(
  midis: number[],
  harmonics: number[] = [1.0, 0.52, 0.26, 0.12],
  noiseAmp = 0,
  seed = 101
): Float32Array {
  const buf = new Float32Array(BUF_LEN);
  const rng = createRng(seed);
  const gain = 0.25 / Math.sqrt(Math.max(1, midis.length));
  for (let i = 0; i < BUF_LEN; i++) {
    const t = i / SAMPLE_RATE;
    let v = 0;
    for (let nIdx = 0; nIdx < midis.length; nIdx++) {
      const f0 = midiToFreq(midis[nIdx]);
      const phaseOffset = nIdx * 1.13;
      for (let h = 0; h < harmonics.length; h++) {
        const hf = f0 * (h + 1);
        if (hf < SAMPLE_RATE * 0.48) {
          v += harmonics[h] * Math.sin(2 * Math.PI * hf * t + phaseOffset);
        }
      }
    }
    if (noiseAmp > 0) {
      v += (rng() * 2 - 1) * noiseAmp;
    }
    buf[i] = v * gain;
  }
  return buf;
}

export const AUDIO_ENGINE_TEST_CASES: UnitTestCase[] = [
  {
    name: 'detectKeySpectralComb passes all 256 single-key scenarios (32 keys F3–C6 × 8 harmonic/detune profiles)',
    run: () => {
      const profiles: Array<{
        name: string;
        harmonics: number[];
        noiseAmp?: number;
        detuneCents?: number;
      }> = [
        { name: 'pure sine', harmonics: [1.0] },
        { name: 'piano harmonics', harmonics: [1.0, 0.55, 0.3, 0.15] },
        { name: 'bright organ/brass', harmonics: [0.8, 0.9, 0.65, 0.4] },
        { name: 'SA-11 strong 2nd harmonic', harmonics: [0.45, 1.0, 0.35, 0.2] },
        { name: 'rich 3rd harmonic', harmonics: [0.7, 0.4, 0.85, 0.2] },
        { name: '+25 cents sharp', harmonics: [1.0, 0.5, 0.25], detuneCents: 25 },
        { name: '-25 cents flat', harmonics: [1.0, 0.5, 0.25], detuneCents: -25 },
        { name: 'noisy Line-In floor', harmonics: [1.0, 0.5, 0.25], noiseAmp: 0.06 },
      ];

      const failures: string[] = [];
      for (const profile of profiles) {
        for (const key of SA11_KEYS) {
          const buf = synthSingleNote(
            key.freq,
            profile.harmonics,
            profile.noiseAmp ?? 0,
            profile.detuneCents ?? 0,
            key.midi * 31
          );
          const res = detectKeySpectralComb(buf, SAMPLE_RATE, 0, 0);
          if (res.key?.midi !== key.midi) {
            failures.push(
              `${profile.name} @ ${key.note} (${key.midi}): got ${res.key?.note ?? 'null'} (${res.key?.midi ?? 'null'})`
            );
          }
        }
      }
      assert(
        failures.length === 0,
        `256-scenario failures (${failures.length}):\n${failures.slice(0, 10).join('\n')}`
      );
    },
  },
  {
    name: 'detectKeySpectralComb rejects silence and pure white noise',
    run: () => {
      const silence = new Float32Array(BUF_LEN);
      assert(detectKeySpectralComb(silence, SAMPLE_RATE).key === null, 'Silence should return null');

      const rng = createRng(999);
      const whiteNoise = new Float32Array(BUF_LEN);
      for (let i = 0; i < BUF_LEN; i++) whiteNoise[i] = (rng() * 2 - 1) * 0.25;
      assert(detectKeySpectralComb(whiteNoise, SAMPLE_RATE).key === null, 'White noise should return null');
    },
  },
  {
    name: 'detectPitchYIN estimates fundamental within ±10 cents across F3–C6 (no 2*tau octave drop)',
    run: () => {
      const testMidis = [53, 55, 60, 64, 67, 69, 72, 77, 84];
      for (const midi of testMidis) {
        const expectedHz = midiToFreq(midi);
        const buf = synthSingleNote(expectedHz, [1.0, 0.6, 0.35, 0.2], 0, 0, midi);
        const { freq, confidence } = detectPitchYIN(buf, SAMPLE_RATE);
        assert(freq !== null, `YIN returned null for MIDI ${midi}`);
        assert(confidence > 0.85, `Low YIN confidence (${confidence}) for MIDI ${midi}`);
        const centsErr = Math.abs(1200 * Math.log2((freq as number) / expectedHz));
        assert(centsErr < 10, `YIN cents error ${centsErr.toFixed(2)}c too high for MIDI ${midi}`);
      }
    },
  },
  {
    name: 'detectChordSpectralComb detects all triads and 4-note 7th chords (Steps 22–23)',
    run: () => {
      const chordCases: Array<{ name: string; midis: number[] }> = [
        { name: 'C Major (Do–Mi–Sol)', midis: [60, 64, 67] },
        { name: 'C Minor (Do–Mi♭–Sol)', midis: [60, 63, 67] },
        { name: 'A Minor (La3–Do4–Mi4)', midis: [57, 60, 64] },
        { name: 'F Major Low (Fa3–La3–Do4)', midis: [53, 57, 60] },
        { name: 'G Major (Sol4–Si4–Re5)', midis: [67, 71, 74] },
        { name: 'F Major (Fa4–La4–Do5)', midis: [65, 69, 72] },
        { name: 'G7 (Sol3–Si3–Re4–Fa4)', midis: [55, 59, 62, 65] },
        { name: 'G7 High (Sol4–Si4–Re5–Fa5)', midis: [67, 71, 74, 77] },
        { name: 'B Diminished (Si3–Re4–Fa4)', midis: [59, 62, 65] },
        { name: 'C Augmented (Do4–Mi4–Sol♯4)', midis: [60, 64, 68] },
        { name: 'D Minor (Re4–Fa4–La4)', midis: [62, 65, 69] },
      ];
      for (const tc of chordCases) {
        const buf = synthChord(tc.midis, [1.0, 0.52, 0.26, 0.12], 0.02, tc.midis[0] * 17);
        const res = detectChordSpectralComb(buf, SAMPLE_RATE, 0, 0, 4);
        assertArrayEqual(res.midis, tc.midis, tc.name);
      }

      // Uneven finger dynamics (e.g. softer 3rd/5th) on C major and G7
      const unevenC = new Float32Array(BUF_LEN);
      const c1 = synthSingleNote(midiToFreq(60), [1.0, 0.5, 0.25], 0, 12, 1);
      const c2 = synthSingleNote(midiToFreq(64), [1.0, 0.5, 0.25], 0, -10, 2);
      const c3 = synthSingleNote(midiToFreq(67), [1.0, 0.5, 0.25], 0, 8, 3);
      for (let i = 0; i < BUF_LEN; i++) {
        unevenC[i] = c1[i] * 1.0 + c2[i] * 0.55 + c3[i] * 0.7;
      }
      assertArrayEqual(
        detectChordSpectralComb(unevenC, SAMPLE_RATE, 0, 0, 4).midis,
        [60, 64, 67],
        'Uneven-volume slightly detuned C major'
      );
    },
  },
  {
    name: 'detectChordSpectralComb does not hallucinate extra harmonic notes on single-key strikes',
    run: () => {
      for (const key of SA11_KEYS) {
        const pianoBuf = synthSingleNote(key.freq, [1.0, 0.65, 0.38, 0.18], 0.01, 0, key.midi);
        assertArrayEqual(
          detectChordSpectralComb(pianoBuf, SAMPLE_RATE).midis,
          [key.midi],
          `piano single key ${key.note}`
        );

        const strong2ndBuf = synthSingleNote(key.freq, [0.45, 1.0, 0.32, 0.15], 0.01, 0, key.midi + 100);
        assertArrayEqual(
          detectChordSpectralComb(strong2ndBuf, SAMPLE_RATE).midis,
          [key.midi],
          `SA-11 strong-2nd single key ${key.note}`
        );
      }
    },
  },
  {
    name: 'detectChordSpectralComb rejects silence and white noise',
    run: () => {
      assertArrayEqual(detectChordSpectralComb(new Float32Array(BUF_LEN), SAMPLE_RATE).midis, [], 'silence');
      const rng = createRng(12345);
      const whiteNoise = new Float32Array(BUF_LEN);
      for (let i = 0; i < BUF_LEN; i++) whiteNoise[i] = (rng() * 2 - 1) * 0.25;
      assertArrayEqual(detectChordSpectralComb(whiteNoise, SAMPLE_RATE).midis, [], 'white noise');
    },
  },
  {
    name: 'midiToStaffPosition accurately maps Grand Staff (Treble & Bass Clef) reference notes',
    run: () => {
      const checks: Array<{ midi: number; diatonic: number; sharp: boolean; label: string }> = [
        { midi: 53, diatonic: -4, sharp: false, label: 'F3 (Bass 4th line)' },
        { midi: 57, diatonic: -2, sharp: false, label: 'A3 (Bass top line)' },
        { midi: 60, diatonic: 0, sharp: false, label: 'C4 (Middle C bridge)' },
        { midi: 64, diatonic: 2, sharp: false, label: 'E4 (Treble bottom line)' },
        { midi: 66, diatonic: 3, sharp: true, label: 'F#4 (Treble 1st space sharp)' },
        { midi: 67, diatonic: 4, sharp: false, label: 'G4 (Treble 2nd line)' },
        { midi: 77, diatonic: 10, sharp: false, label: 'F5 (Treble top line)' },
      ];
      for (const c of checks) {
        const pos = midiToStaffPosition(c.midi);
        assert(
          pos.diatonic === c.diatonic && pos.sharp === c.sharp,
          `${c.label}: expected (${c.diatonic}, ${c.sharp}), got (${pos.diatonic}, ${pos.sharp})`
        );
      }
      // Non-integer / NaN safety guard
      const safePos = midiToStaffPosition(Number.NaN);
      assert(safePos.diatonic === 0 && !safePos.sharp, 'NaN MIDI should fall back cleanly to C4');

      // Flat & Mixed (Re Hicaz: Eb4 + F#4 + Bb4) accidental spelling verification
      const bb3Flat = midiToStaffPosition(58, 'flat');
      assert(
        bb3Flat.diatonic === -1 && bb3Flat.accidental === 'flat',
        `Bb3 flat expected (-1, flat), got (${bb3Flat.diatonic}, ${bb3Flat.accidental})`
      );
      assert(
        formatStaffNoteLabel(58, 'flat').solfege === 'Si♭' && formatStaffNoteLabel(58, 'flat').note === 'Bb3',
        'Bb3 label mismatch'
      );

      const eb4Mix = midiToStaffPosition(63, 'mixed');
      const fs4Mix = midiToStaffPosition(66, 'mixed');
      const bb4Mix = midiToStaffPosition(70, 'mixed');
      assert(eb4Mix.diatonic === 2 && eb4Mix.accidental === 'flat', 'Hicaz Eb4 must be E line with flat');
      assert(fs4Mix.diatonic === 3 && fs4Mix.accidental === 'sharp', 'Hicaz F#4 must be F space with sharp');
      assert(bb4Mix.diatonic === 6 && bb4Mix.accidental === 'flat', 'Hicaz Bb4 must be B line with flat');
      assert(formatStaffNoteLabel(63, 'mixed').solfege === 'Mi♭', 'Hicaz Eb4 solfege must be Mi♭');
      assert(formatStaffNoteLabel(66, 'mixed').solfege === 'Fa♯', 'Hicaz F#4 solfege must be Fa♯');
      assert(formatStaffNoteLabel(70, 'mixed').solfege === 'Si♭', 'Hicaz Bb4 solfege must be Si♭');

      // Key signature accidental suppression & natural cancellation verification (G Major 1♯, F Major 1♭)
      assert(
        KEY_SIGNATURE_META.G.count === 1 && KEY_SIGNATURE_META.F.count === 1,
        'G and F key signatures must have 1 accidental'
      );
      const fSharpPos = midiToStaffPosition(78, 'sharp'); // F#5
      assert(
        resolveInlineAccidental(fSharpPos.diatonic, fSharpPos.accidental, 'G') === null,
        'F#5 should be suppressed in G Major key signature'
      );
      const fNatPos = midiToStaffPosition(77, 'sharp'); // F5 natural
      assert(
        resolveInlineAccidental(fNatPos.diatonic, fNatPos.accidental, 'G') === 'natural',
        'F5 natural should show ♮ in G Major key signature'
      );
      const bFlatPos = midiToStaffPosition(58, 'flat'); // Bb3
      assert(
        resolveInlineAccidental(bFlatPos.diatonic, bFlatPos.accidental, 'F') === null,
        'Bb3 should be suppressed in F Major key signature'
      );
      const bNatPos = midiToStaffPosition(59, 'flat'); // B3 natural
      assert(
        resolveInlineAccidental(bNatPos.diatonic, bNatPos.accidental, 'F') === 'natural',
        'B3 natural should show ♮ in F Major key signature'
      );

      // Beat-aware barlines verification (4/4 dotted, 4/4 restsDemo, 3/4 waltz, 7/8 & 9/8 Aksak)
      assert(
        parseBeatsPerBar('4/4') === 4 && parseBeatsPerBar('3/4') === 3 && parseBeatsPerBar('6/8') === 3,
        'parseBeatsPerBar basic meters'
      );
      assert(
        parseBeatsPerBar('7/8') === 3.5 && parseBeatsPerBar('9/8') === 4.5,
        'parseBeatsPerBar Aksak meters'
      );
      const bars16 = Array.from(computeBarlineIndices(8, [4, 3, 1, 1.5, 0.5, 2, 2, 2], '4/4'));
      assertArrayEqual(bars16, [1, 3, 6], 'Step 16 4/4 exact barline indices');
      const barsRests = Array.from(computeBarlineIndices(8, [1, 1, 0.5, 0.5, 1, 2, 2, 4], '4/4'));
      assertArrayEqual(barsRests, [5, 7], 'Step 16 restsDemo 4/4 exact barline indices');
      const bars25 = Array.from(computeBarlineIndices(9, [1.5, 0.5, 1, 1, 1, 1, 0.5, 1, 1.5], '3/4'));
      assertArrayEqual(bars25, [3, 6], 'Step 25 3/4 exact barline indices');
    },
  },
  {
    name: 'Pitch and chord detectors safely handle empty, tiny, or invalid sampleRate buffers without NaN/crash',
    run: () => {
      for (const len of [0, 1, 2, 3]) {
        const buf = new Float32Array(len);
        assert(detectKeySpectralComb(buf, SAMPLE_RATE).key === null, `single-key len=${len}`);
        assertArrayEqual(detectChordSpectralComb(buf, SAMPLE_RATE).midis, [], `chord len=${len}`);
        assert(detectPitchYIN(buf, SAMPLE_RATE).freq === null, `yin len=${len}`);
      }
      const normal = new Float32Array(BUF_LEN);
      assert(detectKeySpectralComb(normal, 0).key === null, 'zero sampleRate single-key');
      assertArrayEqual(detectChordSpectralComb(normal, -48000).midis, [], 'negative sampleRate chord');
      assert(detectPitchYIN(normal, Number.NaN).freq === null, 'NaN sampleRate YIN');
    },
  },
  {
    name: 'designActiveFilterLocal supports odd orders and sanitizes NaN/out-of-range inputs cleanly',
    run: () => {
      for (const order of [1, 3, 5]) {
        const res = designActiveFilterLocal({
          approx: 'butterworth',
          ftype: 'lowpass',
          order,
          fc: 2400,
          fs: 48000,
        });
        assert(
          res.stages.some((s) => s.order === 1),
          `Order ${order} should include a 1st-order real pole stage`
        );
        assert(
          res.bode.mag_db.every((v) => Number.isFinite(v)),
          `Order ${order} Bode mag_db must be finite`
        );
        assert(
          res.sos.every((sec) => sec.every((c) => Number.isFinite(c))),
          `Order ${order} SOS must be finite`
        );
      }

      const dirty = designActiveFilterLocal({
        approx: 'cheby1',
        ftype: 'bandpass',
        order: Number.NaN,
        fc: Number.NaN,
        fc_high: Number.POSITIVE_INFINITY,
        rp: -5,
        fs: 0,
        c_base_nf: 0,
      });
      assert(dirty.sos.length > 0, 'Sanitized filter must still produce SOS sections');
      assert(
        dirty.bode.mag_db.every((v) => Number.isFinite(v)),
        'Sanitized filter Bode must be finite'
      );
    },
  },
  {
    name: 'processWavLocal parses stereo WAVs with extra JUNK chunks, preserves duration, and rejects malformed files',
    run: async () => {
      const sr = 48000;
      const nFrames = sr / 2; // 0.5 seconds stereo
      const junkPayloadLen = 12;
      const dataLen = nFrames * 2 * 2; // 2 channels * 2 bytes
      const totalLen = 12 + (8 + junkPayloadLen) + (8 + 16) + (8 + dataLen);
      const ab = new ArrayBuffer(totalLen);
      const dv = new DataView(ab);
      const putStr = (off: number, s: string) => {
        for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i));
      };
      putStr(0, 'RIFF');
      dv.setUint32(4, totalLen - 8, true);
      putStr(8, 'WAVE');
      // Extra JUNK chunk before fmt
      putStr(12, 'JUNK');
      dv.setUint32(16, junkPayloadLen, true);
      const fmtOff = 12 + 8 + junkPayloadLen;
      putStr(fmtOff, 'fmt ');
      dv.setUint32(fmtOff + 4, 16, true);
      dv.setUint16(fmtOff + 8, 1, true); // PCM
      dv.setUint16(fmtOff + 10, 2, true); // Stereo (2 channels)
      dv.setUint32(fmtOff + 12, sr, true);
      dv.setUint32(fmtOff + 16, sr * 4, true);
      dv.setUint16(fmtOff + 20, 4, true);
      dv.setUint16(fmtOff + 22, 16, true);
      const dataOff = fmtOff + 24;
      putStr(dataOff, 'data');
      dv.setUint32(dataOff + 4, dataLen, true);
      for (let i = 0; i < nFrames; i++) {
        const s = Math.sin((2 * Math.PI * 440 * i) / sr) * 0.4 + Math.sin((2 * Math.PI * 50 * i) / sr) * 0.08;
        const int16 = Math.round(s * 32767);
        dv.setInt16(dataOff + 8 + i * 4, int16, true);
        dv.setInt16(dataOff + 8 + i * 4 + 2, int16, true);
      }

      const res = await processWavLocal(new Blob([ab], { type: 'audio/wav' }), {
        approx: 'bessel',
        ftype: 'lowpass',
        order: 4,
        fc: 5500,
        remove_50hz_hum: true,
        remove_dc_offset: true,
        noise_gate_db: -48,
        normalize_peak: true,
      });

      assert(
        Math.abs(res.duration_sec - 0.5) < 0.01,
        `Stereo downmix duration should stay ~0.5s, got ${res.duration_sec}`
      );
      assert(Number.isFinite(res.metrics.after_rms_db), 'after_rms_db must be finite');
      assert(
        res.spectrum_after.mag_db.length === 72 && res.spectrum_after.mag_db.every((v) => Number.isFinite(v)),
        'spectrum_after must have 72 finite bins'
      );
      assert(res.cleaned_wav_base64.length > 100, 'cleaned_wav_base64 must be non-empty');

      // Malformed / too-short WAV must throw cleanly
      let threw = false;
      try {
        await processWavLocal(new Blob([new Uint8Array(12)]), {
          approx: 'bessel',
          ftype: 'lowpass',
          order: 4,
          fc: 5500,
          remove_50hz_hum: false,
          remove_dc_offset: false,
          noise_gate_db: -96,
          normalize_peak: false,
        });
      } catch {
        threw = true;
      }
      assert(threw, 'Short/invalid WAV must throw a descriptive error');
    },
  },
  {
    name: 'SA-11 data, 44-step curriculum, rhythm/grand-staff data, study guides, lessons, and songs are 100% consistent and in range F3–C6',
    run: () => {
      assert(
        SA11_KEYS.length === 32 && SA11_KEYS[0].midi === 53 && SA11_KEYS[31].midi === 84,
        'SA11_KEYS must span 53..84'
      );
      assert(SA11_TONES.length === 100, 'SA11_TONES must contain 100 tones');
      const toneCodes = new Set(SA11_TONES.map((t) => t.code));
      assert(toneCodes.size === 100, 'SA11_TONES codes must be unique');
      const bookIds = new Set(ACADEMIC_BOOKS.map((b) => b.id));
      const keyByMidi = new Map(SA11_KEYS.map((k) => [k.midi, k]));

      assert(
        ACADEMIC_CURRICULUM.length === 44,
        `Curriculum must have 44 steps, got ${ACADEMIC_CURRICULUM.length}`
      );
      const phaseSet = new Set(ACADEMIC_CURRICULUM.map((s) => s.phase));
      assert(phaseSet.size === 8, `Curriculum must have 8 phases, got ${phaseSet.size}`);
      const stepIds = new Set<string>();
      ACADEMIC_CURRICULUM.forEach((step, idx) => {
        assert(step.stepNo === idx + 1, `Step ${step.id} stepNo mismatch`);
        assert(!stepIds.has(step.id), `Duplicate step id ${step.id}`);
        stepIds.add(step.id);
        for (const m of step.midis) {
          assert(m >= 53 && m <= 84, `Out-of-range MIDI ${m} in step ${step.id}`);
        }
        if (step.durations) {
          assert(step.durations.length === step.midis.length, `durations length mismatch in ${step.id}`);
        }
        if (step.fingerings) {
          assert(step.fingerings.length === step.midis.length, `fingerings length mismatch in ${step.id}`);
        }
        if (step.noteSpellings) {
          assert(
            step.noteSpellings.length === step.midis.length,
            `noteSpellings length mismatch in ${step.id}`
          );
        }
        const allRhythms = [
          ...(step.rhythmPattern ? [step.rhythmPattern] : []),
          ...(step.rhythmPatterns ?? []),
        ];
        for (const rp of allRhythms) {
          assert(
            rp.beatOffsets.length + (rp.restOffsets?.length ?? 0) === rp.labels.length,
            `rhythmPattern labels mismatch in ${step.id} (${rp.timeSig})`
          );
          assert(rp.bpm >= 40 && rp.bpm <= 180, `Invalid rhythmPattern bpm in ${step.id}`);
          assert(rp.totalBeats >= 2, `Invalid rhythmPattern totalBeats in ${step.id}`);
        }
        if (step.grandStaffDemo) {
          assert(
            step.grandStaffDemo.trebleMidis.length === step.grandStaffDemo.bassMidis.length,
            `grandStaffDemo lengths mismatch in ${step.id}`
          );
          for (const m of [...step.grandStaffDemo.trebleMidis, ...step.grandStaffDemo.bassMidis]) {
            assert(m >= 53 && m <= 84, `Out-of-range grandStaffDemo MIDI ${m} in ${step.id}`);
          }
        }
        for (const vc of step.visualCards ?? []) {
          if (vc.midi !== undefined) {
            assert(vc.midi >= 53 && vc.midi <= 84, `Out-of-range visualCard MIDI ${vc.midi} in ${step.id}`);
          }
        }
        for (const ch of step.chordDrills ?? []) {
          for (const m of ch.midis) {
            assert(m >= 53 && m <= 84, `Out-of-range chord MIDI ${m} in ${step.id}`);
          }
          // Verify any PC keyboard hint letters match actual SA11_KEYS pcKey bindings
          const pcMatch = ch.hint.match(/PC:\s*([A-Z0-9 +]+)/);
          if (pcMatch) {
            const hintKeys = pcMatch[1]
              .split('+')
              .map((s) => s.trim().toLowerCase())
              .filter(Boolean);
            const expectedKeys = ch.midis.map((m) => keyByMidi.get(m)?.pcKey ?? '');
            assert(
              hintKeys.length === expectedKeys.length && hintKeys.every((k, i) => k === expectedKeys[i]),
              `PC hint mismatch in ${step.id} (${ch.symbol}): hint=[${hintKeys.join(',')}], expected=[${expectedKeys.join(',')}]`
            );
          }
        }
        const guide = BEGINNER_STUDY_GUIDES[step.id];
        assert(Boolean(guide), `Missing study guide for ${step.id}`);
        assert(bookIds.has(guide.recommendedBookId), `Invalid recommendedBookId in ${step.id}`);
        assert(guide.lessonSections.length === 3, `Expected 3 lessonSections in ${step.id}`);
        assert(guide.howToStudy.length === 3, `Expected 3 howToStudy items in ${step.id}`);
        assert(guide.conceptCheck.length >= 2, `Expected >=2 conceptCheck questions in ${step.id}`);
        for (const q of guide.conceptCheck) {
          assert(q.correctIdx >= 0 && q.correctIdx < q.options.length, `Invalid correctIdx in ${step.id}`);
        }
      });

      assert(
        Object.keys(BEGINNER_STUDY_GUIDES).length === ACADEMIC_CURRICULUM.length,
        'No orphaned study guides allowed'
      );
      for (const lesson of MUSIC_LESSONS) {
        assert(lesson.targetMidiSequence.length > 0, `Empty sequence in ${lesson.id}`);
        assert(toneCodes.has(lesson.recommendedToneCode), `Invalid tone code in ${lesson.id}`);
        for (const m of lesson.targetMidiSequence) {
          assert(m >= 53 && m <= 84, `Out-of-range MIDI ${m} in ${lesson.id}`);
        }
      }
      for (const song of FAMOUS_SONGS) {
        assert(song.midiSequence.length > 0, `Empty sequence in ${song.id}`);
        assert(toneCodes.has(song.recommendedToneCode), `Invalid tone code in ${song.id}`);
        if (song.durations) {
          assert(
            song.durations.length === song.midiSequence.length,
            `durations length mismatch in song ${song.id}`
          );
        }
        if (song.fingerings) {
          assert(
            song.fingerings.length === song.midiSequence.length,
            `fingerings length mismatch in song ${song.id}`
          );
        }
        for (const m of song.midiSequence) {
          assert(m >= 53 && m <= 84, `Out-of-range MIDI ${m} in ${song.id}`);
        }
      }
    },
  },
  {
    name: 'Physical SA-11 volume estimator & confirmation beep detector accurately separate beeps from notes and noise',
    run: () => {
      // 1) 5-step volume level mapping & clipping/low/NaN safety
      const lv5 = estimateSa11VolumeLevel(-12.5, -12);
      const lv4 = estimateSa11VolumeLevel(-18.0, -12);
      const lv3 = estimateSa11VolumeLevel(-23.5, -12);
      const lv2 = estimateSa11VolumeLevel(-29.5, -12);
      const lv1 = estimateSa11VolumeLevel(-46.0, -12);
      const clip = estimateSa11VolumeLevel(-1.2, -12);
      const nanSafe = estimateSa11VolumeLevel(Number.NaN, Number.NaN);
      assert(lv5.level === 5 && lv5.status === 'ideal', `Expected lv5=5/ideal, got ${JSON.stringify(lv5)}`);
      assert(lv4.level === 4, `Expected lv4=4, got ${lv4.level}`);
      assert(lv3.level === 3, `Expected lv3=3, got ${lv3.level}`);
      assert(lv2.level === 2, `Expected lv2=2, got ${lv2.level}`);
      assert(lv1.level === 1 && lv1.status === 'low', `Expected lv1=1/low, got ${JSON.stringify(lv1)}`);
      assert(
        clip.level === 5 && clip.status === 'clipping',
        `Expected clipping status, got ${JSON.stringify(clip)}`
      );
      assert(
        Number.isFinite(nanSafe.peakDb) && nanSafe.level === 1,
        'NaN peakDb must safely resolve to level 1'
      );

      // 2) High-band Casio confirmation beeps (1800, 2400, 3200 Hz) WITH +0.25 DC offset must be detected
      for (const beepHz of [1800, 2400, 3200]) {
        const buf = new Float32Array(2048);
        for (let i = 0; i < buf.length; i++) {
          buf[i] = 0.25 + 0.14 * Math.sin((2 * Math.PI * beepHz * i) / SAMPLE_RATE);
        }
        const res = detectVolumeBeep(buf, SAMPLE_RATE, -62, null);
        assert(res.detected, `Expected high-band beep at ${beepHz} Hz to be detected`);
        assert(
          res.freqHz !== null && Math.abs(res.freqHz - beepHz) <= 40,
          `Expected freq ~${beepHz} Hz, got ${res.freqHz}`
        );

        const meas = measureDominantToneHz(buf, SAMPLE_RATE);
        assert(
          meas.freqHz !== null && Math.abs(meas.freqHz - beepHz) <= 20,
          `measureDominantToneHz expected ~${beepHz}, got ${meas.freqHz}`
        );
      }

      // 3) Normal Casio SA-11 musical keys (F3, C4, A4, C6 with harmonics) must NOT trigger high-band beep
      for (const keyMidi of [53, 60, 69, 84]) {
        const buf = synthSingleNote(midiToFreq(keyMidi), [1.0, 0.55, 0.3, 0.12]);
        const res = detectVolumeBeep(buf, SAMPLE_RATE, -62, null, 0);
        assert(
          !res.detected,
          `Normal musical key MIDI ${keyMidi} must NOT falsely trigger detectVolumeBeep (got ${res.freqHz} Hz)`
        );
      }

      // 3b) When octaveShift = +1 (F4–C7), high musical keys (e.g. F6=1396 Hz, C7=2093 Hz) must NOT trigger high-band beep!
      for (const highHz of [1396.9, 1760.0, 2093.0]) {
        const buf = synthSingleNote(highHz, [1.0, 0.45, 0.2]);
        const res = detectVolumeBeep(buf, SAMPLE_RATE, -62, null, 1);
        assert(
          !res.detected,
          `octaveShift=+1 musical note ${highHz} Hz must NOT falsely trigger high-band beep (got ${res.freqHz} Hz)`
        );
      }

      // 4) White noise and silence must NOT trigger beep or dominant tone
      const noise = new Float32Array(2048);
      let seed = 987654321;
      for (let i = 0; i < noise.length; i++) {
        seed = (1664525 * seed + 1013904223) >>> 0;
        noise[i] = ((seed / 0xffffffff) * 2 - 1) * 0.08;
      }
      assert(
        !detectVolumeBeep(noise, SAMPLE_RATE, -62, null).detected,
        'White noise must NOT trigger volume beep'
      );
      assert(
        !detectVolumeBeep(new Float32Array(2048), SAMPLE_RATE, -62, null).detected,
        'Silence must NOT trigger volume beep'
      );

      // 5) User-learned beep frequency (e.g. 920 Hz) works cleanly when taught
      const learnedBuf = new Float32Array(2048);
      for (let i = 0; i < learnedBuf.length; i++) {
        learnedBuf[i] = 0.12 * Math.sin((2 * Math.PI * 920 * i) / SAMPLE_RATE);
      }
      const learnedRes = detectVolumeBeep(learnedBuf, SAMPLE_RATE, -62, 920);
      assert(
        learnedRes.detected && learnedRes.matchedLearned,
        'Learned beep frequency 920 Hz should be detected cleanly'
      );
    },
  },
  {
    name: 'Active filter math: Chebyshev I equiripple passband, Bessel group delay, exact MFB RC sizing, and zero-ringing sosFiltFilt',
    run: () => {
      // 1) Chebyshev I (order 4, rp = 0.5 dB, fc = 2000 Hz) must stay equiripple in passband (NO +11 dB resonant spike!)
      const cheb = designActiveFilterLocal({
        approx: 'cheby1',
        ftype: 'lowpass',
        order: 4,
        fc: 2000,
        rp: 0.5,
        fs: 48000,
        topology: 'mfb',
        c_base_nf: 10,
      });
      const passbandMags = cheb.bode.freqs
        .map((f, i) => ({ f, db: cheb.bode.mag_db[i] }))
        .filter((p) => p.f <= 1900);
      const maxPassDb = Math.max(...passbandMags.map((p) => p.db));
      const minPassDb = Math.min(...passbandMags.map((p) => p.db));
      assert(
        maxPassDb <= 0.35 && minPassDb >= -0.85,
        `Chebyshev I passband ripple out of spec: [${minPassDb}, ${maxPassDb}] dB`
      );

      // Stopband attenuation at 6 kHz (3x fc) must be strong (> 30 dB)
      const stopIdx = cheb.bode.freqs.findIndex((f) => f >= 6000);
      assert(
        stopIdx >= 0 && cheb.bode.mag_db[stopIdx] < -30,
        `Expected >30 dB stopband attenuation at 6 kHz, got ${cheb.bode.mag_db[stopIdx]} dB`
      );

      // 2) Exact MFB RC component verification against analytical circuit equations
      for (const st of cheb.stages) {
        const r1 = st.components.R1_ohm;
        const r2 = st.components.R2_ohm;
        const r3 = st.components.R3_ohm;
        const c1 = st.components.C1_nF * 1e-9;
        const c2 = st.components.C2_nF * 1e-9;
        assert(Math.abs(r1 - r2) < 0.2, `Unity-gain MFB must have R1 == R2 (${r1} vs ${r2})`);
        const w0Actual = 1 / Math.sqrt(r2 * r3 * c1 * c2);
        const f0Actual = w0Actual / (2 * Math.PI);
        const qActual = 1 / (w0Actual * c2 * (r2 + 2 * r3));
        assert(
          Math.abs(f0Actual - st.f0_hz) / st.f0_hz < 0.01,
          `MFB f0 mismatch: ${f0Actual} vs ${st.f0_hz}`
        );
        assert(Math.abs(qActual - st.q) / st.q < 0.01, `MFB Q mismatch: ${qActual} vs ${st.q}`);
      }

      // 3) Bessel (order 4, fc = 2000 Hz) must have non-zero positive passband group delay
      const bes = designActiveFilterLocal({
        approx: 'bessel',
        ftype: 'lowpass',
        order: 4,
        fc: 2000,
        fs: 48000,
      });
      const passGd = bes.bode.freqs
        .map((f, i) => ({ f, gd: bes.bode.group_delay_ms[i] }))
        .filter((p) => p.f >= 100 && p.f <= 1200);
      assert(
        passGd.length > 5 && passGd.every((p) => p.gd > 0.05 && p.gd < 2.0),
        'Bessel passband group_delay_ms must be positive and physical'
      );

      // 4) Odd-reflection padded sosFiltFilt on a constant signal = 1.0 must have ZERO boundary ringing!
      const dc = new Float64Array(1024).fill(1.0);
      const filteredDc = sosFiltFilt(dc, bes.sos);
      let maxErr = 0;
      for (let i = 0; i < filteredDc.length; i++) {
        maxErr = Math.max(maxErr, Math.abs(filteredDc[i] - 1.0));
      }
      assert(
        maxErr < 1e-4,
        `Zero-phase sosFiltFilt boundary ringing detected on constant DC: maxErr=${maxErr}`
      );
    },
  },
  {
    name: 'SA11SynthEngine.scheduleNote avoids 1.0 gain spike on future-scheduled release',
    run: () => {
      const gainCalls: Array<{ method: string; args: number[] }> = [];
      const makeParam = (track = false) => ({
        value: 1.0,
        setValueAtTime: (...args: number[]) => {
          if (track) gainCalls.push({ method: 'setValueAtTime', args });
        },
        linearRampToValueAtTime: (...args: number[]) => {
          if (track) gainCalls.push({ method: 'linearRampToValueAtTime', args });
        },
        exponentialRampToValueAtTime: (...args: number[]) => {
          if (track) gainCalls.push({ method: 'exponentialRampToValueAtTime', args });
        },
        setTargetAtTime: (...args: number[]) => {
          if (track) gainCalls.push({ method: 'setTargetAtTime', args });
        },
        cancelScheduledValues: (...args: number[]) => {
          if (track) gainCalls.push({ method: 'cancelScheduledValues', args });
        },
      });

      let gainCreated = 0;
      const mockCtx = {
        currentTime: 0,
        sampleRate: 48000,
        destination: {},
        createDynamicsCompressor: () => ({
          threshold: { value: 0 },
          knee: { value: 0 },
          ratio: { value: 0 },
          attack: { value: 0 },
          release: { value: 0 },
          connect: () => {},
          disconnect: () => {},
        }),
        createGain: () => {
          gainCreated += 1;
          // 1st gain is masterGain; subsequent gains are voice envelope/sub-gains
          return {
            gain: makeParam(gainCreated > 1),
            connect: () => {},
            disconnect: () => {},
          };
        },
        createOscillator: () => ({
          type: 'sine',
          frequency: makeParam(false),
          detune: makeParam(false),
          connect: () => {},
          disconnect: () => {},
          start: () => {},
          stop: () => {},
          onended: null,
        }),
        createBiquadFilter: () => ({
          type: 'lowpass',
          frequency: makeParam(false),
          Q: makeParam(false),
          connect: () => {},
          disconnect: () => {},
        }),
      } as unknown as BaseAudioContext;

      const synth = new SA11SynthEngine();
      synth.scheduleNote(mockCtx, 60, 1.0, 0.5, SA11_TONES[0], 0.4);

      const badSpikes = gainCalls.filter(
        (c) => c.method === 'setValueAtTime' && c.args[0] >= 0.99 && c.args[1] >= 1.49
      );
      assert(
        badSpikes.length === 0,
        `Future-scheduled note release must not spike gain to 1.0 (got ${JSON.stringify(badSpikes)})`
      );
      const smoothDecays = gainCalls.filter(
        (c) => c.method === 'setTargetAtTime' && c.args[0] <= 0.001 && c.args[1] >= 1.49
      );
      assert(smoothDecays.length > 0, 'Future-scheduled note release must use smooth setTargetAtTime decay');
    },
  },
  {
    name: 'processWavLocal parses non-standard WAV where data chunk appears before fmt chunk',
    run: async () => {
      const sr = 24000;
      const nFrames = 2400;
      const dataBytes = nFrames * 2;
      const fmtSize = 16;
      const totalSize = 12 + (8 + dataBytes) + (8 + fmtSize);
      const buf = new ArrayBuffer(totalSize);
      const v = new DataView(buf);
      const writeTag = (off: number, s: string) => {
        for (let i = 0; i < 4; i++) v.setUint8(off + i, s.charCodeAt(i));
      };
      writeTag(0, 'RIFF');
      v.setUint32(4, totalSize - 8, true);
      writeTag(8, 'WAVE');
      // Place data chunk BEFORE fmt chunk
      let o = 12;
      writeTag(o, 'data');
      v.setUint32(o + 4, dataBytes, true);
      o += 8;
      for (let i = 0; i < nFrames; i++) {
        const s = Math.sin((2 * Math.PI * 440 * i) / sr) * 0.4;
        v.setInt16(o + i * 2, Math.round(s * 32767), true);
      }
      o += dataBytes;
      writeTag(o, 'fmt ');
      v.setUint32(o + 4, fmtSize, true);
      v.setUint16(o + 8, 1, true);
      v.setUint16(o + 10, 1, true);
      v.setUint32(o + 12, sr, true);
      v.setUint32(o + 16, sr * 2, true);
      v.setUint16(o + 20, 2, true);
      v.setUint16(o + 22, 16, true);

      const res = await processWavLocal(new Blob([buf], { type: 'audio/wav' }), {
        approx: 'butterworth',
        ftype: 'lowpass',
        order: 2,
        fc: 5000,
        remove_50hz_hum: false,
        remove_dc_offset: false,
        noise_gate_db: -96,
        normalize_peak: false,
      });
      assert(res.sample_rate === sr, `Expected sample_rate=${sr}, got ${res.sample_rate}`);
      assert(Math.abs(res.duration_sec - 0.1) < 0.01, `Expected duration ~0.1s, got ${res.duration_sec}`);
    },
  },
];
