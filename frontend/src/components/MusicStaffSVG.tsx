// Interactive SVG Treble & Bass Clef Musical Staff (Sol & Fa Anahtarlı Porte / Dizek)
// Maps MIDI notes (F3=53 .. C6=84) to exact diatonic staff positions with automatic ledger lines,
// sharps/flats/naturals, key signatures, beat-aware barlines, time signatures, dotted notes,
// visual fingerings (1–5), and vector rests.

import React from 'react';
import { SA11_KEYS } from '../data/sa11Data';

export type StaffClef = 'treble' | 'bass';
export type AccidentalStyle = 'sharp' | 'flat' | 'mixed';
export type NoteDuration = 4 | 3 | 2 | 1.5 | 1 | 0.5;
export type KeySignatureId = 'C' | 'G' | 'D' | 'A' | 'F' | 'Bb' | 'Eb';

interface KeySigMeta {
  type: 'sharp' | 'flat' | null;
  count: number;
  label: string;
  alteredLetters: number[]; // diatonic step mod 7 (C=0, D=1, E=2, F=3, G=4, A=5, B=6)
  trebleDiatonics: number[];
  bassDiatonics: number[];
}

export const KEY_SIGNATURE_META: Record<KeySignatureId, KeySigMeta> = {
  C: {
    type: null,
    count: 0,
    label: 'Do Majör (0)',
    alteredLetters: [],
    trebleDiatonics: [],
    bassDiatonics: [],
  },
  G: {
    type: 'sharp',
    count: 1,
    label: 'Sol Majör (1♯)',
    alteredLetters: [3],
    trebleDiatonics: [10],
    bassDiatonics: [-4],
  },
  D: {
    type: 'sharp',
    count: 2,
    label: 'Re Majör (2♯)',
    alteredLetters: [3, 0],
    trebleDiatonics: [10, 7],
    bassDiatonics: [-4, -7],
  },
  A: {
    type: 'sharp',
    count: 3,
    label: 'La Majör (3♯)',
    alteredLetters: [3, 0, 4],
    trebleDiatonics: [10, 7, 11],
    bassDiatonics: [-4, -7, -3],
  },
  F: {
    type: 'flat',
    count: 1,
    label: 'Fa Majör (1♭)',
    alteredLetters: [6],
    trebleDiatonics: [6],
    bassDiatonics: [-8],
  },
  Bb: {
    type: 'flat',
    count: 2,
    label: 'Si♭ Majör (2♭)',
    alteredLetters: [6, 2],
    trebleDiatonics: [6, 9],
    bassDiatonics: [-8, -5],
  },
  Eb: {
    type: 'flat',
    count: 3,
    label: 'Mi♭ Majör (3♭)',
    alteredLetters: [6, 2, 5],
    trebleDiatonics: [6, 9, 5],
    bassDiatonics: [-8, -5, -9],
  },
};

/**
 * Parse a musical time signature (e.g. '4/4', '3/4', '6/8', '7/8') into quarter-note beat units
 * matching NoteDuration (quarter = 1, eighth = 0.5, half = 2, whole = 4).
 */
export function parseBeatsPerBar(timeSignature?: string): number | null {
  if (!timeSignature) return null;
  const parts = timeSignature.split('/');
  if (parts.length !== 2) return null;
  const num = Number(parts[0]);
  const den = Number(parts[1]);
  if (!Number.isFinite(num) || !Number.isFinite(den) || num <= 0 || den <= 0) return null;
  return (num * 4) / den;
}

/**
 * Compute exact barline positions before symbol indices using cumulative durations & timeSignature.
 * Falls back to every 4 symbols when neither durations nor timeSignature are supplied.
 */
export function computeBarlineIndices(
  length: number,
  durations?: NoteDuration[],
  timeSignature?: string
): Set<number> {
  const out = new Set<number>();
  const beatsPerBar = parseBeatsPerBar(timeSignature);
  if (beatsPerBar !== null && (durations || timeSignature)) {
    let acc = 0;
    for (let i = 0; i < length; i++) {
      if (i > 0 && acc >= beatsPerBar - 1e-4) {
        out.add(i);
        acc = acc - beatsPerBar;
        if (Math.abs(acc) < 1e-4) acc = 0;
      }
      acc += durations?.[i] ?? 1;
    }
    return out;
  }
  for (let i = 4; i < length; i += 4) {
    out.add(i);
  }
  return out;
}

export function resolveInlineAccidental(
  diatonic: number,
  accidental: 'sharp' | 'flat' | null,
  keySignature?: KeySignatureId
): 'sharp' | 'flat' | 'natural' | null {
  if (!keySignature || keySignature === 'C') return accidental;
  const meta = KEY_SIGNATURE_META[keySignature];
  if (!meta || !meta.type) return accidental;
  const letter = ((diatonic % 7) + 7) % 7;
  if (!meta.alteredLetters.includes(letter)) return accidental;
  if (accidental === meta.type) return null; // Already implied by the key signature
  if (accidental === null) return 'natural'; // Cancels the key signature
  return accidental;
}

interface MusicStaffSVGProps {
  midiSequence: Array<number | null>; // null renders an authentic rest symbol (Es)
  clef?: StaffClef; // 'treble' (Sol Anahtarı) or 'bass' (Fa Anahtarı)
  accidentalStyle?: AccidentalStyle; // 'sharp' (♯), 'flat' (♭), or 'mixed' (auto-flat if flat keySignature)
  noteSpellings?: Array<'sharp' | 'flat' | null>; // Optional per-note enharmonic override (e.g. C♯°7 + D♭/F)
  keySignature?: KeySignatureId; // Optional key signature right after clef (e.g. 'G', 'F')
  timeSignature?: string; // Optional e.g. '4/4', '3/4', '6/8'
  durations?: NoteDuration[]; // Whole(4), dotted-half(3), half(2), dotted-quarter(1.5), quarter(1), eighth(0.5)
  fingerings?: Array<number | null>; // Optional 1–5 piano finger numbers printed cleanly above staff
  showFingerings?: boolean; // Toggle finger number display (default true when fingerings provided)
  currentIndex?: number; // Active target note index (highlighted blue)
  completedCount?: number; // Notes < completedCount highlighted green
  livePlayedMidi?: number | null; // Optional live-played note highlight
  showNoteNames?: boolean; // Toggle Do/Re/Mi labels below staff
  onNoteClick?: (midi: number, index: number) => void;
  compact?: boolean;
}

// Diatonic step relative to C4 (MIDI 60 = step 0, D4 = 1, E4 = 2 [bottom line], ..., F5 = 10 [top line])
const PC_TO_DIATONIC_SHARP: Record<number, { step: number; acc: 'sharp' | 'flat' | null }> = {
  0: { step: 0, acc: null }, // C
  1: { step: 0, acc: 'sharp' }, // C♯
  2: { step: 1, acc: null }, // D
  3: { step: 1, acc: 'sharp' }, // D♯
  4: { step: 2, acc: null }, // E
  5: { step: 3, acc: null }, // F
  6: { step: 3, acc: 'sharp' }, // F♯
  7: { step: 4, acc: null }, // G
  8: { step: 4, acc: 'sharp' }, // G♯
  9: { step: 5, acc: null }, // A
  10: { step: 5, acc: 'sharp' }, // A♯
  11: { step: 6, acc: null }, // B
};

const PC_TO_DIATONIC_FLAT: Record<number, { step: number; acc: 'sharp' | 'flat' | null }> = {
  0: { step: 0, acc: null }, // C
  1: { step: 1, acc: 'flat' }, // D♭
  2: { step: 1, acc: null }, // D
  3: { step: 2, acc: 'flat' }, // E♭
  4: { step: 2, acc: null }, // E
  5: { step: 3, acc: null }, // F
  6: { step: 4, acc: 'flat' }, // G♭
  7: { step: 4, acc: null }, // G
  8: { step: 5, acc: 'flat' }, // A♭
  9: { step: 5, acc: null }, // A
  10: { step: 6, acc: 'flat' }, // B♭
  11: { step: 6, acc: null }, // B
};

// Mixed harmonic/Hicaz spelling: F♯ & C♯ as sharps; E♭, A♭, B♭ as flats (e.g. D Hicaz, V/V + iv)
const PC_TO_DIATONIC_MIXED: Record<number, { step: number; acc: 'sharp' | 'flat' | null }> = {
  ...PC_TO_DIATONIC_FLAT,
  1: { step: 0, acc: 'sharp' }, // C♯
  6: { step: 3, acc: 'sharp' }, // F♯
};

const FLAT_NOTE_NAMES: Record<number, { note: string; solfege: string }> = {
  1: { note: 'Db', solfege: 'Re♭' },
  3: { note: 'Eb', solfege: 'Mi♭' },
  6: { note: 'Gb', solfege: 'Sol♭' },
  8: { note: 'Ab', solfege: 'La♭' },
  10: { note: 'Bb', solfege: 'Si♭' },
};

export function formatStaffNoteLabel(
  midi: number,
  accidentalStyle: AccidentalStyle = 'sharp'
): { note: string; solfege: string } {
  const keyObj = SA11_KEYS.find((k) => k.midi === midi);
  const { accidental } = midiToStaffPosition(midi, accidentalStyle);
  if (accidental === 'flat') {
    const pc = ((Math.round(midi) % 12) + 12) % 12;
    const oct = Math.floor(Math.round(midi) / 12) - 1;
    const fl = FLAT_NOTE_NAMES[pc];
    if (fl) return { note: `${fl.note}${oct}`, solfege: fl.solfege };
  }
  return {
    note: keyObj?.note ?? String(midi),
    solfege: keyObj ? keyObj.solfege.replace(/\d/, '') : String(midi),
  };
}

export function midiToStaffPosition(
  midi: number,
  accidentalStyle: AccidentalStyle = 'sharp'
): { diatonic: number; sharp: boolean; accidental: 'sharp' | 'flat' | null } {
  const safeMidi = Number.isFinite(midi) ? Math.round(midi) : 60;
  const octave = Math.floor(safeMidi / 12) - 1;
  const pc = ((safeMidi % 12) + 12) % 12;
  const table =
    accidentalStyle === 'flat'
      ? PC_TO_DIATONIC_FLAT
      : accidentalStyle === 'mixed'
        ? PC_TO_DIATONIC_MIXED
        : PC_TO_DIATONIC_SHARP;
  const info = table[pc];
  return {
    diatonic: (octave - 4) * 7 + info.step,
    sharp: info.acc === 'sharp',
    accidental: info.acc,
  };
}

const ACC_GLYPH: Record<'sharp' | 'flat' | 'natural', string> = {
  sharp: '♯',
  flat: '♭',
  natural: '♮',
};

export const MusicStaffSVG: React.FC<MusicStaffSVGProps> = ({
  midiSequence,
  clef = 'treble',
  accidentalStyle,
  noteSpellings,
  keySignature,
  timeSignature,
  durations,
  fingerings,
  showFingerings = true,
  currentIndex = -1,
  completedCount = 0,
  livePlayedMidi = null,
  showNoteNames = true,
  onNoteClick,
  compact = false,
}) => {
  const isBass = clef === 'bass';
  const keySigMeta = keySignature ? KEY_SIGNATURE_META[keySignature] : null;
  const effectiveAccStyle: AccidentalStyle =
    accidentalStyle ?? (keySigMeta?.type === 'flat' ? 'flat' : 'sharp');

  const lineGap = compact ? 11 : 13;
  const halfStep = lineGap / 2;
  // Treble: lines E4(2), G4(4), B4(6), D5(8), F5(10) -> top=10, mid=6, bottom=2
  // Bass:   lines G2(-10), B2(-8), D3(-6), F3(-4), A3(-2) -> top=-2, mid=-6, bottom=-10
  const topLine = isBass ? -2 : 10;
  const midLine = isBass ? -6 : 6;
  const bottomLine = isBass ? -10 : 2;
  const staffLines = isBass ? [-10, -8, -6, -4, -2] : [2, 4, 6, 8, 10];

  const hasFingerings = Boolean(
    showFingerings && fingerings && fingerings.some((f) => typeof f === 'number')
  );
  const yTop = (compact ? 38 : 44) + (hasFingerings ? 10 : 0);
  const yOfDiatonic = (d: number) => yTop + (topLine - d) * halfStep;

  const noteSpacing = compact ? 44 : 52;
  const keySigDiatonics = keySigMeta ? (isBass ? keySigMeta.bassDiatonics : keySigMeta.trebleDiatonics) : [];
  const keySigCount = keySigDiatonics.length;
  const keySigX0 = isBass ? 65 : 62;
  const keySigStep = compact ? 9.5 : 11;
  const keySigW = keySigCount > 0 ? keySigCount * keySigStep + 8 : 0;

  const tsParts = timeSignature ? timeSignature.split('/') : null;
  const hasTimeSig = Boolean(tsParts && tsParts.length === 2);
  const timeSigX = keySigX0 + keySigW + 10;
  const startX = keySigX0 + keySigW + (hasTimeSig ? 38 : 18);

  const minW = 540;
  const svgW = Math.max(minW, startX + midiSequence.length * noteSpacing + 32);
  // Dynamically expand bottom padding when low notes (e.g. F3/G3 on Treble Clef) need lower ledger lines
  const numericEntries = midiSequence
    .map((m, idx) => ({ m, style: noteSpellings?.[idx] ?? effectiveAccStyle }))
    .filter(
      (e): e is { m: number; style: AccidentalStyle } => typeof e.m === 'number' && Number.isFinite(e.m)
    );
  const minDiatonic =
    numericEntries.length > 0
      ? Math.min(...numericEntries.map((e) => midiToStaffPosition(e.m, e.style).diatonic))
      : bottomLine;
  const lowestNoteY = yOfDiatonic(minDiatonic);
  const baseH = (compact ? 136 : 156) + (hasFingerings ? 10 : 0);
  const labelSpace = showNoteNames ? (compact ? 34 : 38) : 16;
  const svgH = Math.max(baseH, Math.ceil(lowestNoteY + labelSpace));

  const barlineIndices = computeBarlineIndices(midiSequence.length, durations, timeSignature);

  const getLedgerLines = (d: number): number[] => {
    const ledgers: number[] = [];
    const firstLowerLedger = bottomLine - 2;
    const firstUpperLedger = topLine + 2;
    if (d <= firstLowerLedger) {
      for (let l = firstLowerLedger; l >= d; l -= 2) ledgers.push(l);
    } else if (d >= firstUpperLedger) {
      for (let l = firstUpperLedger; l <= d; l += 2) ledgers.push(l);
    }
    return ledgers;
  };

  return (
    <div
      style={{
        overflowX: 'auto',
        width: '100%',
        background: '#ffffff',
        borderRadius: 10,
        border: '1px solid var(--border)',
      }}
    >
      <svg
        width={svgW}
        height={svgH}
        viewBox={`0 0 ${svgW} ${svgH}`}
        style={{ display: 'block', minWidth: '100%' }}
      >
        {/* 5 horizontal staff lines */}
        {staffLines.map((d) => {
          const y = yOfDiatonic(d);
          return (
            <line
              key={d}
              x1={14}
              y1={y}
              x2={svgW - 14}
              y2={y}
              stroke="rgba(47, 46, 43, 0.28)"
              strokeWidth={1.15}
            />
          );
        })}

        {/* Bar lines (left + right double bar) */}
        <line
          x1={14}
          y1={yOfDiatonic(topLine)}
          x2={14}
          y2={yOfDiatonic(bottomLine)}
          stroke="#2f2e2b"
          strokeWidth={1.6}
        />
        <line
          x1={svgW - 18}
          y1={yOfDiatonic(topLine)}
          x2={svgW - 18}
          y2={yOfDiatonic(bottomLine)}
          stroke="#2f2e2b"
          strokeWidth={1.2}
        />
        <line
          x1={svgW - 14}
          y1={yOfDiatonic(topLine)}
          x2={svgW - 14}
          y2={yOfDiatonic(bottomLine)}
          stroke="#2f2e2b"
          strokeWidth={2.6}
        />

        {/* Clef Glyph: Treble (Sol Anahtarı 𝄞) or Vector Bass Clef (Fa Anahtarı 𝄢 anchored on 4th line F3) */}
        {isBass ? (
          <g aria-label="Fa (Bas) Anahtarı">
            <circle cx={30} cy={yOfDiatonic(-4)} r={compact ? 3.5 : 4.2} fill="#2f2e2b" />
            <path
              d={`M 30 ${yOfDiatonic(-4)} C 24 ${yOfDiatonic(-2.2)}, 35 ${yOfDiatonic(-1.4)}, 43 ${yOfDiatonic(-2.3)} C 52 ${yOfDiatonic(-3.3)}, 52 ${yOfDiatonic(-6.2)}, 39 ${yOfDiatonic(-8.1)} C 33 ${yOfDiatonic(-8.9)}, 27 ${yOfDiatonic(-9.4)}, 23 ${yOfDiatonic(-9.6)}`}
              fill="none"
              stroke="#2f2e2b"
              strokeWidth={compact ? 3.2 : 3.7}
              strokeLinecap="round"
            />
            <circle cx={55} cy={yOfDiatonic(-3)} r={compact ? 2.2 : 2.6} fill="#2f2e2b" />
            <circle cx={55} cy={yOfDiatonic(-5)} r={compact ? 2.2 : 2.6} fill="#2f2e2b" />
          </g>
        ) : (
          <text
            x={22}
            y={yOfDiatonic(2) + (compact ? 7 : 9)}
            fontSize={compact ? 60 : 70}
            fill="#2f2e2b"
            fontFamily="serif"
            style={{ userSelect: 'none' }}
          >
            𝄞
          </text>
        )}

        {/* Optional Key Signature (Ton Donanımı) */}
        {keySigMeta && keySigMeta.type && keySigCount > 0 && (
          <g aria-label={`Ton Donanımı ${keySigMeta.label}`} style={{ userSelect: 'none' }}>
            {keySigDiatonics.map((d, kIdx) => (
              <text
                key={`ks-${kIdx}`}
                x={keySigX0 + kIdx * keySigStep}
                y={yOfDiatonic(d) + (keySigMeta.type === 'flat' ? 4 : 4.5)}
                fontSize={compact ? 14 : 16}
                fontWeight={700}
                fill="#2f2e2b"
                fontFamily="Inter, sans-serif"
              >
                {keySigMeta.type === 'flat' ? '♭' : '♯'}
              </text>
            ))}
          </g>
        )}

        {/* Optional Time Signature (e.g. 4/4, 3/4, 6/8) */}
        {hasTimeSig && tsParts && (
          <g aria-label={`Ölçü Birimi ${timeSignature}`} style={{ userSelect: 'none' }}>
            <text
              x={timeSigX}
              y={yOfDiatonic(midLine) - 2}
              textAnchor="middle"
              fontSize={compact ? 18 : 21}
              fontWeight={800}
              fill="#2f2e2b"
              fontFamily="Georgia, serif"
            >
              {tsParts[0]}
            </text>
            <text
              x={timeSigX}
              y={yOfDiatonic(bottomLine) - 1}
              textAnchor="middle"
              fontSize={compact ? 18 : 21}
              fontWeight={800}
              fill="#2f2e2b"
              fontFamily="Georgia, serif"
            >
              {tsParts[1]}
            </text>
          </g>
        )}

        {/* Beat-accurate bar dividers */}
        {midiSequence.map((_, idx) => {
          if (!barlineIndices.has(idx)) return null;
          const bx = startX + idx * noteSpacing - noteSpacing * 0.48;
          return (
            <line
              key={`bar-${idx}`}
              x1={bx}
              y1={yOfDiatonic(topLine)}
              x2={bx}
              y2={yOfDiatonic(bottomLine)}
              stroke="rgba(47, 46, 43, 0.22)"
              strokeWidth={1.1}
            />
          );
        })}

        {/* Notes & Rests */}
        {midiSequence.map((midi, idx) => {
          const cx = startX + idx * noteSpacing;
          const dur = durations?.[idx] ?? 1;
          const isDotted = dur === 3 || dur === 1.5;

          // Render authentic vector Rest (Es) when midi === null
          if (midi === null) {
            const yMid = yOfDiatonic(midLine);
            const yFourth = yOfDiatonic(topLine - 2);
            const restLabel =
              dur === 4
                ? 'Birlik Es'
                : dur === 3
                  ? 'N. İkilik Es'
                  : dur === 2
                    ? 'İkilik Es'
                    : dur === 1.5
                      ? 'N. Dörtlük Es'
                      : dur === 0.5
                        ? 'Sekizlik Es'
                        : 'Dörtlük Es';
            return (
              <g key={`rest-${idx}`} aria-label={`${restLabel} (${dur} vuruş)`}>
                {dur === 4 ? (
                  <rect x={cx - 6.5} y={yFourth} width={13} height={5.2} rx={0.8} fill="#37352f" />
                ) : dur === 2 || dur === 3 ? (
                  <rect x={cx - 6.5} y={yMid - 5.2} width={13} height={5.2} rx={0.8} fill="#37352f" />
                ) : dur === 0.5 ? (
                  <g>
                    <circle cx={cx - 2.5} cy={yMid - 4.5} r={2.6} fill="#37352f" />
                    <path
                      d={`M ${cx - 1} ${yMid - 3.5} Q ${cx + 3.5} ${yMid - 3} ${cx + 5} ${yMid - 6} L ${cx - 0.5} ${yMid + 11}`}
                      fill="none"
                      stroke="#37352f"
                      strokeWidth={2}
                      strokeLinecap="round"
                    />
                  </g>
                ) : (
                  <path
                    d={`M ${cx - 2} ${yMid - 14} L ${cx + 4} ${yMid - 6} L ${cx - 3} ${yMid + 1} L ${cx + 3.5} ${yMid + 8} C ${cx - 1.5} ${yMid + 7.5}, ${cx - 4.5} ${yMid + 11.5}, ${cx + 1.5} ${yMid + 15.5}`}
                    fill="none"
                    stroke="#37352f"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {isDotted && <circle cx={cx + 11} cy={yMid - halfStep * 0.5} r={2.2} fill="#37352f" />}
                {showNoteNames && (
                  <>
                    <text
                      x={cx}
                      y={svgH - (compact ? 16 : 19)}
                      textAnchor="middle"
                      fontSize={compact ? 10 : 10.5}
                      fontWeight={700}
                      fill="#787774"
                      fontFamily="Inter, sans-serif"
                    >
                      Es
                    </text>
                    <text
                      x={cx}
                      y={svgH - 5}
                      textAnchor="middle"
                      fontSize={9.2}
                      fill="#9b9a97"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {dur}v
                    </text>
                  </>
                )}
              </g>
            );
          }

          const noteStyle: AccidentalStyle = noteSpellings?.[idx] ?? effectiveAccStyle;
          const { diatonic, accidental } = midiToStaffPosition(midi, noteStyle);
          const inlineAcc = resolveInlineAccidental(diatonic, accidental, keySignature);
          const cy = yOfDiatonic(diatonic);
          const ledgers = getLedgerLines(diatonic);
          const labelInfo = formatStaffNoteLabel(midi, noteStyle);
          const fingering = hasFingerings ? fingerings?.[idx] : null;

          const isDone = idx < completedCount;
          const isCurrent = idx === currentIndex;
          const isLiveMatch = livePlayedMidi === midi && isCurrent;

          const fill = isLiveMatch ? '#eb5757' : isCurrent ? '#3d5afe' : isDone ? '#2f9e6e' : '#191919';

          const isHollow = dur === 4 || dur === 3 || dur === 2;
          const hasStem = dur !== 4;
          const hasFlag = dur === 0.5;
          const stemUp = diatonic < midLine;
          const stemX = stemUp ? cx + 6.2 : cx - 6.2;
          const stemY2 = stemUp ? cy - (compact ? 27 : 31) : cy + (compact ? 27 : 31);
          const dotY = Math.abs(diatonic) % 2 === 0 ? cy - halfStep * 0.45 : cy;

          return (
            <g
              key={`${midi}-${idx}`}
              role={onNoteClick ? 'button' : undefined}
              tabIndex={onNoteClick ? 0 : undefined}
              aria-label={onNoteClick ? `${labelInfo.solfege} (${labelInfo.note}) notasını dinle` : undefined}
              style={{ cursor: onNoteClick ? 'pointer' : 'default' }}
              onClick={() => onNoteClick?.(midi, idx)}
              onKeyDown={
                onNoteClick
                  ? (ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        onNoteClick(midi, idx);
                      }
                    }
                  : undefined
              }
            >
              {/* Active highlight column behind current note */}
              {isCurrent && (
                <rect
                  x={cx - 18}
                  y={10}
                  width={36}
                  height={svgH - 20}
                  rx={8}
                  fill="rgba(61, 90, 254, 0.09)"
                  stroke="rgba(61, 90, 254, 0.3)"
                  strokeWidth={1}
                />
              )}

              {/* Printed Fingering Numeral (1–5) cleanly above top staff margin */}
              {typeof fingering === 'number' && (
                <text
                  x={cx}
                  y={16}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight={800}
                  fill={isCurrent ? '#3d5afe' : isDone ? '#2f9e6e' : '#52525b'}
                  fontFamily="JetBrains Mono, monospace"
                  aria-label={`Parmak ${fingering}`}
                >
                  {fingering}
                </text>
              )}

              {/* Ledger lines */}
              {ledgers.map((ld) => (
                <line
                  key={`ld-${ld}`}
                  x1={cx - 12}
                  y1={yOfDiatonic(ld)}
                  x2={cx + 12}
                  y2={yOfDiatonic(ld)}
                  stroke="rgba(47, 46, 43, 0.45)"
                  strokeWidth={1.2}
                />
              ))}

              {/* Sharp (♯), Flat (♭), or Natural (♮) inline accidental (respects keySignature) */}
              {inlineAcc && (
                <text
                  x={cx - 16}
                  y={cy + (inlineAcc === 'flat' ? 4 : 4.5)}
                  fontSize={compact ? 14 : 16}
                  fontWeight={700}
                  fill={fill}
                  fontFamily="Inter, sans-serif"
                >
                  {ACC_GLYPH[inlineAcc]}
                </text>
              )}

              {/* Notehead (hollow for whole/dotted-half/half, solid for dotted-quarter/quarter/eighth) */}
              <ellipse
                cx={cx}
                cy={cy}
                rx={compact ? 6.4 : 7.2}
                ry={compact ? 4.6 : 5.2}
                transform={`rotate(-18 ${cx} ${cy})`}
                fill={isHollow ? '#ffffff' : fill}
                stroke={fill}
                strokeWidth={isHollow ? 2.1 : 0}
              />

              {/* Augmentation dot for dotted notes (3 or 1.5 beats) */}
              {isDotted && (
                <circle cx={cx + (compact ? 11.2 : 12.6)} cy={dotY} r={compact ? 2.1 : 2.4} fill={fill} />
              )}

              {/* Stem */}
              {hasStem && <line x1={stemX} y1={cy} x2={stemX} y2={stemY2} stroke={fill} strokeWidth={1.6} />}

              {/* Eighth-note flag */}
              {hasFlag && (
                <path
                  d={
                    stemUp
                      ? `M ${stemX} ${stemY2} Q ${stemX + 10} ${stemY2 + 6} ${stemX + 7} ${stemY2 + 16}`
                      : `M ${stemX} ${stemY2} Q ${stemX + 10} ${stemY2 - 6} ${stemX + 7} ${stemY2 - 16}`
                  }
                  fill="none"
                  stroke={fill}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                />
              )}

              {/* Optional Solfege & Note Name below */}
              {showNoteNames && (
                <>
                  <text
                    x={cx}
                    y={svgH - (compact ? 16 : 19)}
                    textAnchor="middle"
                    fontSize={compact ? 10.5 : 11}
                    fontWeight={isCurrent ? 800 : 600}
                    fill={fill}
                    fontFamily="Inter, sans-serif"
                  >
                    {labelInfo.solfege}
                  </text>
                  <text
                    x={cx}
                    y={svgH - 5}
                    textAnchor="middle"
                    fontSize={9.5}
                    fill="#787774"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {labelInfo.note}
                  </text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

interface GrandStaffSVGProps {
  trebleMidis: number[];
  bassMidis: number[];
  trebleFingerings?: Array<number | null>;
  bassFingerings?: Array<number | null>;
  showFingerings?: boolean;
  accidentalStyle?: AccidentalStyle;
  keySignature?: KeySignatureId;
  timeSignature?: string;
  caption?: string;
  activeCol?: number; // >= 0 highlights current two-hand target column
  completedCols?: number; // columns < completedCols highlighted green
  heldMidis?: number[]; // live held MIDI keys (lights matched treble/bass notehead green)
  headerAction?: React.ReactNode;
  onPlayColumn?: (midis: number[]) => void;
}

export const GrandStaffSVG: React.FC<GrandStaffSVGProps> = ({
  trebleMidis,
  bassMidis,
  trebleFingerings,
  bassFingerings,
  showFingerings = true,
  accidentalStyle,
  keySignature,
  timeSignature,
  caption,
  activeCol = -1,
  completedCols = 0,
  heldMidis = [],
  headerAction,
  onPlayColumn,
}) => {
  const cols = Math.max(trebleMidis.length, bassMidis.length);
  const keySigMeta = keySignature ? KEY_SIGNATURE_META[keySignature] : null;
  const effectiveAccStyle: AccidentalStyle =
    accidentalStyle ?? (keySigMeta?.type === 'flat' ? 'flat' : 'sharp');

  const lineGap = 11;
  const halfStep = lineGap / 2;
  const maxTrebleDiatonic =
    trebleMidis.length > 0
      ? Math.max(10, ...trebleMidis.map((m) => midiToStaffPosition(m, effectiveAccStyle).diatonic))
      : 10;
  const hasAnyFingerings = Boolean(
    showFingerings &&
    ((trebleFingerings && trebleFingerings.some((f) => typeof f === 'number')) ||
      (bassFingerings && bassFingerings.some((f) => typeof f === 'number')))
  );
  const extraTop = Math.max(0, (maxTrebleDiatonic - 10) * halfStep) + (hasAnyFingerings ? 10 : 0);
  const trebleTopY = 36 + extraTop;
  const bassTopY = trebleTopY + 92;
  const yTreble = (d: number) => trebleTopY + (10 - d) * halfStep;
  const yBass = (d: number) => bassTopY + (-2 - d) * halfStep;
  const noteSpacing = 54;

  const keySigCount = keySigMeta ? keySigMeta.count : 0;
  const keySigX0 = 75;
  const keySigW = keySigCount > 0 ? keySigCount * 10 + 8 : 0;
  const tsParts = timeSignature ? timeSignature.split('/') : null;
  const hasTimeSig = Boolean(tsParts && tsParts.length === 2);
  const timeSigX = keySigX0 + keySigW + 9;
  const startX = Math.max(88, keySigX0 + keySigW + (hasTimeSig ? 34 : 16));

  const svgW = Math.max(540, startX + cols * noteSpacing + 30);
  const svgH = Math.ceil(bassTopY + (hasAnyFingerings ? 96 : 84));

  const trebleLines = [2, 4, 6, 8, 10];
  const bassLines = [-10, -8, -6, -4, -2];
  const practiceMode = activeCol >= 0 || completedCols > 0;
  const barlineIndices = computeBarlineIndices(cols, undefined, timeSignature);

  const getLedgers = (d: number, bottomLine: number, topLine: number) => {
    const out: number[] = [];
    if (d <= bottomLine - 2) {
      for (let l = bottomLine - 2; l >= d; l -= 2) out.push(l);
    } else if (d >= topLine + 2) {
      for (let l = topLine + 2; l <= d; l += 2) out.push(l);
    }
    return out;
  };

  return (
    <div
      style={{
        overflowX: 'auto',
        width: '100%',
        background: '#ffffff',
        borderRadius: 10,
        border: '1px solid var(--border)',
        padding: '10px 10px 6px',
      }}
    >
      {(caption || headerAction) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 8,
            padding: '0 4px',
          }}
        >
          {caption && (
            <div style={{ fontSize: 12.2, fontWeight: 700, color: 'var(--accent)', flex: '1 1 280px' }}>
              🎹 {caption} (Sütunlara tıklayıp iki sesi birlikte dinle!)
            </div>
          )}
          {headerAction && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              {headerAction}
            </div>
          )}
        </div>
      )}
      <svg
        width={svgW}
        height={svgH}
        viewBox={`0 0 ${svgW} ${svgH}`}
        aria-label="Büyük Porte (Sol ve Fa Anahtarı Birlikte)"
        style={{ display: 'block', minWidth: '100%' }}
      >
        {/* Curly Piano Brace connecting Treble and Bass staves */}
        <path
          d={`M 22 ${yTreble(10)} C 10 ${yTreble(6)}, 20 ${(yTreble(2) + yBass(-2)) / 2 - 8}, 9 ${(yTreble(2) + yBass(-2)) / 2} C 20 ${(yTreble(2) + yBass(-2)) / 2 + 8}, 10 ${yBass(-6)}, 22 ${yBass(-10)}`}
          fill="none"
          stroke="#2f2e2b"
          strokeWidth={2.2}
          strokeLinecap="round"
        />

        {/* Shared Left & Right Double Barlines */}
        <line x1={26} y1={yTreble(10)} x2={26} y2={yBass(-10)} stroke="#2f2e2b" strokeWidth={1.6} />
        <line
          x1={svgW - 18}
          y1={yTreble(10)}
          x2={svgW - 18}
          y2={yBass(-10)}
          stroke="#2f2e2b"
          strokeWidth={1.2}
        />
        <line
          x1={svgW - 14}
          y1={yTreble(10)}
          x2={svgW - 14}
          y2={yBass(-10)}
          stroke="#2f2e2b"
          strokeWidth={2.6}
        />

        {/* Upper Treble Staff Lines */}
        {trebleLines.map((d) => (
          <line
            key={`t-${d}`}
            x1={26}
            y1={yTreble(d)}
            x2={svgW - 14}
            y2={yTreble(d)}
            stroke="rgba(47,46,43,0.28)"
            strokeWidth={1.1}
          />
        ))}
        {/* Lower Bass Staff Lines */}
        {bassLines.map((d) => (
          <line
            key={`b-${d}`}
            x1={26}
            y1={yBass(d)}
            x2={svgW - 14}
            y2={yBass(d)}
            stroke="rgba(47,46,43,0.28)"
            strokeWidth={1.1}
          />
        ))}

        {/* Treble Clef */}
        <text
          x={32}
          y={yTreble(2) + 7}
          fontSize={58}
          fill="#2f2e2b"
          fontFamily="serif"
          style={{ userSelect: 'none' }}
        >
          𝄞
        </text>

        {/* Vector Bass Clef */}
        <g aria-label="Fa (Bas) Anahtarı">
          <circle cx={42} cy={yBass(-4)} r={3.4} fill="#2f2e2b" />
          <path
            d={`M 42 ${yBass(-4)} C 36 ${yBass(-2.2)}, 47 ${yBass(-1.4)}, 55 ${yBass(-2.3)} C 63 ${yBass(-3.3)}, 63 ${yBass(-6.2)}, 51 ${yBass(-8.1)} C 45 ${yBass(-8.9)}, 39 ${yBass(-9.4)}, 35 ${yBass(-9.6)}`}
            fill="none"
            stroke="#2f2e2b"
            strokeWidth={3.1}
            strokeLinecap="round"
          />
          <circle cx={66} cy={yBass(-3)} r={2.1} fill="#2f2e2b" />
          <circle cx={66} cy={yBass(-5)} r={2.1} fill="#2f2e2b" />
        </g>

        {/* Optional Key Signature on BOTH Treble & Bass Staves */}
        {keySigMeta && keySigMeta.type && keySigCount > 0 && (
          <g aria-label={`Ton Donanımı ${keySigMeta.label}`} style={{ userSelect: 'none' }}>
            {keySigMeta.trebleDiatonics.map((d, kIdx) => (
              <text
                key={`gks-t-${kIdx}`}
                x={keySigX0 + kIdx * 10}
                y={yTreble(d) + (keySigMeta.type === 'flat' ? 3.5 : 4)}
                fontSize={14}
                fontWeight={700}
                fill="#2f2e2b"
                fontFamily="Inter, sans-serif"
              >
                {keySigMeta.type === 'flat' ? '♭' : '♯'}
              </text>
            ))}
            {keySigMeta.bassDiatonics.map((d, kIdx) => (
              <text
                key={`gks-b-${kIdx}`}
                x={keySigX0 + kIdx * 10}
                y={yBass(d) + (keySigMeta.type === 'flat' ? 3.5 : 4)}
                fontSize={14}
                fontWeight={700}
                fill="#2f2e2b"
                fontFamily="Inter, sans-serif"
              >
                {keySigMeta.type === 'flat' ? '♭' : '♯'}
              </text>
            ))}
          </g>
        )}

        {/* Optional Time Signature on BOTH staves */}
        {hasTimeSig && tsParts && (
          <g aria-label={`Ölçü Birimi ${timeSignature}`} style={{ userSelect: 'none' }}>
            <text
              x={timeSigX}
              y={yTreble(6) - 1}
              textAnchor="middle"
              fontSize={17}
              fontWeight={800}
              fill="#2f2e2b"
              fontFamily="Georgia, serif"
            >
              {tsParts[0]}
            </text>
            <text
              x={timeSigX}
              y={yTreble(2) - 1}
              textAnchor="middle"
              fontSize={17}
              fontWeight={800}
              fill="#2f2e2b"
              fontFamily="Georgia, serif"
            >
              {tsParts[1]}
            </text>
            <text
              x={timeSigX}
              y={yBass(-6) - 1}
              textAnchor="middle"
              fontSize={17}
              fontWeight={800}
              fill="#2f2e2b"
              fontFamily="Georgia, serif"
            >
              {tsParts[0]}
            </text>
            <text
              x={timeSigX}
              y={yBass(-10) - 1}
              textAnchor="middle"
              fontSize={17}
              fontWeight={800}
              fill="#2f2e2b"
              fontFamily="Georgia, serif"
            >
              {tsParts[1]}
            </text>
          </g>
        )}

        {/* Aligned Columns (Right Hand Treble + Left Hand Bass) */}
        {Array.from({ length: cols }, (_, idx) => {
          const cx = startX + idx * noteSpacing;
          const tm = trebleMidis[idx];
          const bm = bassMidis[idx];
          const pair = [bm, tm].filter((m): m is number => typeof m === 'number' && Number.isFinite(m));
          const tPos = typeof tm === 'number' ? midiToStaffPosition(tm, effectiveAccStyle) : null;
          const bPos = typeof bm === 'number' ? midiToStaffPosition(bm, effectiveAccStyle) : null;
          const tInlineAcc = tPos
            ? resolveInlineAccidental(tPos.diatonic, tPos.accidental, keySignature)
            : null;
          const bInlineAcc = bPos
            ? resolveInlineAccidental(bPos.diatonic, bPos.accidental, keySignature)
            : null;
          const tLabel = typeof tm === 'number' ? formatStaffNoteLabel(tm, effectiveAccStyle) : null;
          const bLabel = typeof bm === 'number' ? formatStaffNoteLabel(bm, effectiveAccStyle) : null;
          const tFinger = hasAnyFingerings ? trebleFingerings?.[idx] : null;
          const bFinger = hasAnyFingerings ? bassFingerings?.[idx] : null;

          const isColDone = idx < completedCols;
          const isColActive = idx === activeCol;
          const tHeld = isColActive && typeof tm === 'number' && heldMidis.includes(tm);
          const bHeld = isColActive && typeof bm === 'number' && heldMidis.includes(bm);

          const tColor =
            isColDone || tHeld ? '#2f9e6e' : isColActive ? '#3d5afe' : practiceMode ? '#6b6a65' : '#3d5afe';

          const bColor =
            isColDone || bHeld ? '#2f9e6e' : isColActive ? '#3d5afe' : practiceMode ? '#6b6a65' : '#2f9e6e';

          return (
            <g
              key={`gs-col-${idx}`}
              role={onPlayColumn ? 'button' : undefined}
              tabIndex={onPlayColumn ? 0 : undefined}
              style={{ cursor: onPlayColumn ? 'pointer' : 'default' }}
              onClick={() => onPlayColumn?.(pair)}
              onKeyDown={
                onPlayColumn
                  ? (ev) => {
                      if (ev.key === 'Enter' || ev.key === ' ') {
                        ev.preventDefault();
                        onPlayColumn(pair);
                      }
                    }
                  : undefined
              }
            >
              {barlineIndices.has(idx) && (
                <line
                  x1={cx - noteSpacing * 0.48}
                  y1={yTreble(10)}
                  x2={cx - noteSpacing * 0.48}
                  y2={yBass(-10)}
                  stroke="rgba(47,46,43,0.22)"
                  strokeWidth={1.1}
                />
              )}

              {/* Active or Completed Two-Hand Column Highlight */}
              {(isColActive || isColDone) && (
                <rect
                  x={cx - 21}
                  y={6}
                  width={42}
                  height={svgH - 12}
                  rx={8}
                  fill={isColDone ? 'rgba(47, 158, 110, 0.08)' : 'rgba(61, 90, 254, 0.11)'}
                  stroke={isColDone ? 'rgba(47, 158, 110, 0.28)' : 'rgba(61, 90, 254, 0.45)'}
                  strokeWidth={isColActive ? 1.4 : 1}
                />
              )}

              {/* Subtle click hit-area */}
              <rect x={cx - 18} y={10} width={36} height={svgH - 18} rx={6} fill="transparent" />

              {/* Treble Note */}
              {tPos && (
                <>
                  {getLedgers(tPos.diatonic, 2, 10).map((ld) => (
                    <line
                      key={`tld-${ld}`}
                      x1={cx - 11}
                      y1={yTreble(ld)}
                      x2={cx + 11}
                      y2={yTreble(ld)}
                      stroke="rgba(47,46,43,0.45)"
                      strokeWidth={1.1}
                    />
                  ))}
                  {tInlineAcc && (
                    <text
                      x={cx - 15}
                      y={yTreble(tPos.diatonic) + 4}
                      fontSize={13}
                      fontWeight={700}
                      fill={tColor}
                    >
                      {ACC_GLYPH[tInlineAcc]}
                    </text>
                  )}
                  <ellipse
                    cx={cx}
                    cy={yTreble(tPos.diatonic)}
                    rx={6.2}
                    ry={4.4}
                    transform={`rotate(-18 ${cx} ${yTreble(tPos.diatonic)})`}
                    fill={tColor}
                  />
                  <line
                    x1={tPos.diatonic < 6 ? cx + 5.8 : cx - 5.8}
                    y1={yTreble(tPos.diatonic)}
                    x2={tPos.diatonic < 6 ? cx + 5.8 : cx - 5.8}
                    y2={tPos.diatonic < 6 ? yTreble(tPos.diatonic) - 24 : yTreble(tPos.diatonic) + 24}
                    stroke={tColor}
                    strokeWidth={1.5}
                  />
                  {tLabel && (
                    <text
                      x={cx}
                      y={hasAnyFingerings ? 26 : 18}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={isColActive ? 800 : 700}
                      fill={tColor}
                    >
                      {tLabel.solfege} ({tLabel.note})
                    </text>
                  )}
                  {typeof tFinger === 'number' && (
                    <text
                      x={cx}
                      y={14}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={800}
                      fill="#52525b"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      P{tFinger}
                    </text>
                  )}
                </>
              )}

              {/* Bass Note */}
              {bPos && (
                <>
                  {getLedgers(bPos.diatonic, -10, -2).map((ld) => (
                    <line
                      key={`bld-${ld}`}
                      x1={cx - 11}
                      y1={yBass(ld)}
                      x2={cx + 11}
                      y2={yBass(ld)}
                      stroke="rgba(47,46,43,0.45)"
                      strokeWidth={1.1}
                    />
                  ))}
                  {bInlineAcc && (
                    <text
                      x={cx - 15}
                      y={yBass(bPos.diatonic) + 4}
                      fontSize={13}
                      fontWeight={700}
                      fill={bColor}
                    >
                      {ACC_GLYPH[bInlineAcc]}
                    </text>
                  )}
                  <ellipse
                    cx={cx}
                    cy={yBass(bPos.diatonic)}
                    rx={6.2}
                    ry={4.4}
                    transform={`rotate(-18 ${cx} ${yBass(bPos.diatonic)})`}
                    fill={bColor}
                  />
                  <line
                    x1={bPos.diatonic < -6 ? cx + 5.8 : cx - 5.8}
                    y1={yBass(bPos.diatonic)}
                    x2={bPos.diatonic < -6 ? cx + 5.8 : cx - 5.8}
                    y2={bPos.diatonic < -6 ? yBass(bPos.diatonic) - 24 : yBass(bPos.diatonic) + 24}
                    stroke={bColor}
                    strokeWidth={1.5}
                  />
                  {bLabel && (
                    <text
                      x={cx}
                      y={svgH - (hasAnyFingerings ? 17 : 6)}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={isColActive ? 800 : 700}
                      fill={bColor}
                    >
                      {bLabel.solfege} ({bLabel.note})
                    </text>
                  )}
                  {typeof bFinger === 'number' && (
                    <text
                      x={cx}
                      y={svgH - 4}
                      textAnchor="middle"
                      fontSize={10}
                      fontWeight={800}
                      fill="#52525b"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      P{bFinger}
                    </text>
                  )}
                </>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
