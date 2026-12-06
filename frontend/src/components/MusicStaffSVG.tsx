// Interactive SVG Treble Clef Musical Staff (Sol Anahtarlı Porte / Dizek)
// Maps MIDI notes (F3=53 .. C6=84) to exact diatonic staff positions with automatic ledger lines & sharps.

import React from 'react';
import { SA11_KEYS } from '../data/sa11Data';

interface MusicStaffSVGProps {
  midiSequence: number[];
  durations?: Array<4 | 2 | 1 | 0.5>; // Optional note durations: whole(4), half(2), quarter(1), eighth(0.5)
  currentIndex?: number;           // Active target note index (highlighted blue)
  completedCount?: number;         // Notes < completedCount highlighted green
  livePlayedMidi?: number | null;  // Optional live-played note highlight
  showNoteNames?: boolean;         // Toggle Do/Re/Mi labels below staff
  onNoteClick?: (midi: number, index: number) => void;
  compact?: boolean;
}

// Diatonic step relative to C4 (MIDI 60 = step 0, D4 = 1, E4 = 2 [bottom line], ..., F5 = 10 [top line])
const PC_TO_DIATONIC: Record<number, { step: number; sharp: boolean }> = {
  0:  { step: 0, sharp: false }, // C
  1:  { step: 0, sharp: true  }, // C#
  2:  { step: 1, sharp: false }, // D
  3:  { step: 1, sharp: true  }, // D#
  4:  { step: 2, sharp: false }, // E
  5:  { step: 3, sharp: false }, // F
  6:  { step: 3, sharp: true  }, // F#
  7:  { step: 4, sharp: false }, // G
  8:  { step: 4, sharp: true  }, // G#
  9:  { step: 5, sharp: false }, // A
  10: { step: 5, sharp: true  }, // A#
  11: { step: 6, sharp: false }, // B
};

export function midiToStaffPosition(midi: number): { diatonic: number; sharp: boolean } {
  const octave = Math.floor(midi / 12) - 1;
  const pc = ((midi % 12) + 12) % 12;
  const info = PC_TO_DIATONIC[pc];
  return {
    diatonic: (octave - 4) * 7 + info.step,
    sharp: info.sharp,
  };
}

export const MusicStaffSVG: React.FC<MusicStaffSVGProps> = ({
  midiSequence,
  durations,
  currentIndex = -1,
  completedCount = 0,
  livePlayedMidi = null,
  showNoteNames = true,
  onNoteClick,
  compact = false,
}) => {
  const lineGap = compact ? 11 : 13;
  const halfStep = lineGap / 2;
  // Top staff line (F5 = diatonic 10) sits at yTop
  const yTop = compact ? 38 : 44;
  // E4 (bottom staff line) = diatonic 2 -> y = yTop + 4 * lineGap
  const yOfDiatonic = (d: number) => yTop + (10 - d) * halfStep;

  const noteSpacing = compact ? 44 : 52;
  const startX = 72;
  const minW = 540;
  const svgW = Math.max(minW, startX + midiSequence.length * noteSpacing + 32);
  const svgH = compact ? 136 : 156;

  // Staff 5 lines: diatonic 2 (E4), 4 (G4), 6 (B4), 8 (D5), 10 (F5)
  const staffLines = [2, 4, 6, 8, 10];

  const getLedgerLines = (d: number): number[] => {
    const ledgers: number[] = [];
    if (d <= 0) {
      for (let l = 0; l >= d; l -= 2) ledgers.push(l);
    } else if (d >= 12) {
      for (let l = 12; l <= d; l += 2) ledgers.push(l);
    }
    return ledgers;
  };

  return (
    <div style={{ overflowX: 'auto', width: '100%', background: '#ffffff', borderRadius: 10, border: '1px solid var(--border)' }}>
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
        <line x1={14} y1={yOfDiatonic(10)} x2={14} y2={yOfDiatonic(2)} stroke="#2f2e2b" strokeWidth={1.6} />
        <line x1={svgW - 18} y1={yOfDiatonic(10)} x2={svgW - 18} y2={yOfDiatonic(2)} stroke="#2f2e2b" strokeWidth={1.2} />
        <line x1={svgW - 14} y1={yOfDiatonic(10)} x2={svgW - 14} y2={yOfDiatonic(2)} stroke="#2f2e2b" strokeWidth={2.6} />

        {/* Treble Clef (Sol Anahtarı 𝄞) */}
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

        {/* Subtle bar dividers every 4 notes */}
        {midiSequence.map((_, idx) => {
          if (idx === 0 || idx % 4 !== 0) return null;
          const bx = startX + idx * noteSpacing - noteSpacing * 0.48;
          return (
            <line
              key={`bar-${idx}`}
              x1={bx}
              y1={yOfDiatonic(10)}
              x2={bx}
              y2={yOfDiatonic(2)}
              stroke="rgba(47, 46, 43, 0.16)"
              strokeWidth={1}
            />
          );
        })}

        {/* Notes */}
        {midiSequence.map((midi, idx) => {
          const { diatonic, sharp } = midiToStaffPosition(midi);
          const cx = startX + idx * noteSpacing;
          const cy = yOfDiatonic(diatonic);
          const ledgers = getLedgerLines(diatonic);
          const keyObj = SA11_KEYS.find((k) => k.midi === midi);

          const isDone = idx < completedCount;
          const isCurrent = idx === currentIndex;
          const isLiveMatch = livePlayedMidi === midi && isCurrent;

          const fill = isLiveMatch
            ? '#eb5757'
            : isCurrent
            ? '#3d5afe'
            : isDone
            ? '#2f9e6e'
            : '#191919';

          const dur = durations?.[idx] ?? 1;
          const isHollow = dur === 4 || dur === 2;
          const hasStem = dur !== 4;
          const hasFlag = dur === 0.5;
          const stemUp = diatonic < 6;
          const stemX = stemUp ? cx + 6.2 : cx - 6.2;
          const stemY2 = stemUp ? cy - (compact ? 27 : 31) : cy + (compact ? 27 : 31);

          return (
            <g
              key={`${midi}-${idx}`}
              style={{ cursor: onNoteClick ? 'pointer' : 'default' }}
              onClick={() => onNoteClick?.(midi, idx)}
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

              {/* Sharp accidental (♯) */}
              {sharp && (
                <text
                  x={cx - 16}
                  y={cy + 4.5}
                  fontSize={compact ? 14 : 16}
                  fontWeight={700}
                  fill={fill}
                  fontFamily="Inter, sans-serif"
                >
                  ♯
                </text>
              )}

              {/* Notehead (hollow for whole/half, solid for quarter/eighth) */}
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

              {/* Stem */}
              {hasStem && (
                <line x1={stemX} y1={cy} x2={stemX} y2={stemY2} stroke={fill} strokeWidth={1.6} />
              )}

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
              {showNoteNames && keyObj && (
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
                    {keyObj.solfege.replace(/\d/, '')}
                  </text>
                  <text
                    x={cx}
                    y={svgH - 5}
                    textAnchor="middle"
                    fontSize={9.5}
                    fill="#787774"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {keyObj.note}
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
