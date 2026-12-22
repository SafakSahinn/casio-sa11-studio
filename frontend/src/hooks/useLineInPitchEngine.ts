import { useEffect, useRef, useState } from 'react';
import { SA11_KEYS, SA11Key } from '../data/sa11Data';
import { audioEngine, estimateSa11VolumeLevel, VolumeEstimate } from '../audio/audioEngine';
import { liveTelemetryStore } from '../audio/liveTelemetryStore';

export interface UseLineInPitchEngineParams {
  isLineInConnected: boolean;
  effectivePolyphonicMode: boolean;
  octaveShift: number;
  setOctaveShift: (v: number) => void;
  tuningCents: number;
  setTuningCents: (v: number) => void;
  volRefMaxDb: number;
  setVolRefMaxDb: (v: number) => void;
  learnedBeepHz: number | null;
  setLearnedBeepHz: (v: number | null) => void;
  setDetectedNoteLabel: (v: string | null) => void;
}

export function useLineInPitchEngine({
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
}: UseLineInPitchEngineParams) {
  const [detectedMidi, setDetectedMidi] = useState<number | null>(null);
  const [detectedChordMidis, setDetectedChordMidis] = useState<number[]>([]);
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [calibrationProgress, setCalibrationProgress] = useState<number>(0);
  const calibSamplesRef = useRef<number[]>([]);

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

  const octaveShiftRef = useRef(octaveShift);
  octaveShiftRef.current = octaveShift;
  const tuningCentsRef = useRef(tuningCents);
  tuningCentsRef.current = tuningCents;
  const volRefMaxDbRef = useRef<number>(volRefMaxDb);
  volRefMaxDbRef.current = volRefMaxDb;
  const learnedBeepHzRef = useRef<number | null>(learnedBeepHz);
  learnedBeepHzRef.current = learnedBeepHz;

  const volFlashTimerRef = useRef<number | null>(null);
  const volEventTimerRef = useRef<number | null>(null);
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

  useEffect(() => {
    return () => {
      if (volFlashTimerRef.current !== null) window.clearTimeout(volFlashTimerRef.current);
      if (volEventTimerRef.current !== null) window.clearTimeout(volEventTimerRef.current);
    };
  }, []);

  // Real-time Pitch / Chord Detection loop (50 Hz) with 2-frame onset/release hysteresis
  useEffect(() => {
    if (!isLineInConnected) {
      setDetectedMidi(null);
      setDetectedChordMidis([]);
      liveTelemetryStore.reset();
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

    let noteOnsetFramesLeft = 0;
    let noteOnsetPeakDb = -96;
    let framesSinceNoteEnd = 20;

    let maxVolCalibFrames = 0;
    let maxVolCalibPeakDb = -96;

    let waitForSilenceAfterCalib = false;
    let postCalibQuietFrames = 0;

    let beepBurstFrames = 0;
    let beepPeakDb = -96;
    let beepMatchedFreq: number | null = null;
    let beepSuppressed = false;

    const finalizeNoteVolume = (peakDb: number) => {
      if (!Number.isFinite(peakDb) || peakDb < -56) return;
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
          triggerVolFeedback(
            'beep',
            `Ses Bipi Algılandı (${beepMatchedFreq ? `${beepMatchedFreq} Hz` : `${est.level}/5`})`
          );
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

    const chordOnCount = new Map<number, number>();
    const chordOffCount = new Map<number, number>();
    const stableChordSet = new Set<number>();

    const timer = window.setInterval(() => {
      if (isLearningBeepRef.current) {
        const cand = audioEngine.measureBeepCandidateHz();
        const pct = Math.max(0, Math.min(100, ((cand.rmsDb + 60) / 60) * 100));
        liveTelemetryStore.setRmsPct(pct);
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

      if (waitForSilenceAfterCalib && !isCalibratingRef.current && !isCalibratingVolMaxRef.current) {
        const probe = audioEngine.analyzeLivePitch(octaveShiftRef.current, tuningCentsRef.current, false);
        const rawDb = probe.rawRmsDb ?? probe.rmsDb;
        liveTelemetryStore.setRmsPct(Math.max(0, Math.min(100, ((rawDb + 60) / 60) * 100)));
        if (rawDb < Math.max(audioEngine.getNoiseFloorDb() + 5, -48) && !probe.key) {
          postCalibQuietFrames += 1;
          if (postCalibQuietFrames >= 6) {
            waitForSilenceAfterCalib = false;
            postCalibQuietFrames = 0;
            framesSinceNoteEnd = 20;
            beepBurstFrames = 0;
            beepSuppressed = false;
            setDetectedMidi(null);
            setDetectedChordMidis([]);
          }
        } else {
          postCalibQuietFrames = 0;
        }
        return;
      }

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
          liveTelemetryStore.setRmsPct(Math.max(0, Math.min(100, ((learnedBeep.rmsDb + 60) / 60) * 100)));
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
        liveTelemetryStore.setRmsPct(pct);

        const rawSet = new Set<number>(chord.midis);
        let changed = false;
        let newlyStruck = false;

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
            liveTelemetryStore.setPitch(activeKeys[0]?.freq ?? null, 0);
          }
        }
        return;
      }

      const reading = audioEngine.analyzeLivePitch(
        octaveShiftRef.current,
        tuningCentsRef.current,
        isCalibratingRef.current
      );
      const rawDb = reading.rawRmsDb ?? reading.rmsDb;
      const pct = Math.max(0, Math.min(100, ((rawDb + 60) / 60) * 100));
      liveTelemetryStore.setRmsPct(pct);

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

      if (isCalibratingRef.current) {
        if (reading.freqHz && reading.confidence >= 0.85) {
          const buf = calibSamplesRef.current;
          if (buf.length > 0 && Math.abs(reading.freqHz - buf[buf.length - 1]) / buf[buf.length - 1] > 0.04) {
            calibSamplesRef.current = [reading.freqHz];
          } else {
            buf.push(reading.freqHz);
          }
          setCalibrationProgress(calibSamplesRef.current.length);
          liveTelemetryStore.setPitch(reading.freqHz, liveTelemetryStore.getPitchSnapshot().cents);

          if (calibSamplesRef.current.length >= 10) {
            const sorted = [...calibSamplesRef.current].sort((a, b) => a - b);
            const medianFreq = sorted[Math.floor(sorted.length / 2)];
            const f3 = 174.6141;
            const ratio = medianFreq / f3;
            const oct = Math.max(-1, Math.min(1, Math.round(Math.log2(ratio))));
            const expectedF = f3 * Math.pow(2, oct);
            const centsOffset = Math.max(
              -50,
              Math.min(50, Math.round(1200 * Math.log2(medianFreq / expectedF)))
            );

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
            liveTelemetryStore.setPitch(medianFreq, centsOffset);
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
          liveTelemetryStore.setPitch(reading.freqHz, reading.cents);
          if (noteOnsetFramesLeft > 0) {
            noteOnsetPeakDb = Math.max(noteOnsetPeakDb, rawDb);
            noteOnsetFramesLeft -= 1;
            if (noteOnsetFramesLeft === 0) {
              finalizeNoteVolume(noteOnsetPeakDb);
            }
          }
        } else if (m === pendingMidi) {
          pendingCount += 1;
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
            liveTelemetryStore.setPitch(reading.freqHz, reading.cents);
          }
        } else {
          pendingMidi = m;
          pendingCount = 1;
        }
      } else {
        pendingMidi = null;
        pendingCount = 0;
        silentCount += 1;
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
  }, [
    isLineInConnected,
    effectivePolyphonicMode,
    setDetectedNoteLabel,
    setLearnedBeepHz,
    setOctaveShift,
    setTuningCents,
    setVolRefMaxDb,
  ]);

  const resetOnDisconnect = () => {
    setIsCalibrating(false);
    setCalibrationProgress(0);
    calibSamplesRef.current = [];
    setDetectedMidi(null);
    setDetectedChordMidis([]);
    setDetectedNoteLabel(null);
    liveTelemetryStore.reset();
  };

  const toggleCalibration = () => {
    setIsLearningBeep(false);
    setIsCalibratingVolMax(false);
    calibSamplesRef.current = [];
    setCalibrationProgress(0);
    setIsCalibrating((prev) => !prev);
  };

  const toggleLearnBeep = () => {
    setIsCalibrating(false);
    setIsCalibratingVolMax(false);
    setIsLearningBeep((v) => !v);
  };

  const clearLearnedBeep = () => {
    setLearnedBeepHz(null);
    lastBeepPeakDbRef.current = null;
  };

  const toggleCalibrateVolMax = () => {
    setIsCalibrating(false);
    setIsLearningBeep(false);
    setIsCalibratingVolMax((v) => !v);
  };

  return {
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
  };
}
