// Interactive SVG Treble & Bass Clef Musical Staff (Sol & Fa Anahtarlı Porte / Dizek)
// Maps MIDI notes (F3=53 .. C6=84) to exact diatonic staff positions with automatic ledger lines & sharps.

import React from 'react';
import { SA11_KEYS } from '../data/sa11Data';

export type StaffClef = 'treble' | 'bass';

interface MusicStaffSVGProps {
  midiSequence: number[];
  clef?: StaffClef;                // 'treble' (Sol Anahtarı) or 'bass' (Fa Anahtarı)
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
  const safeMidi = Number.isFinite(midi) ? Math.round(midi) : 60;
  const octave = Math.floor(safeMidi / 12) - 1;
  const pc = ((safeMidi % 12) + 12) % 12;
  const info = PC_TO_DIATONIC[pc];
  return {
    diatonic: (octave - 4) * 7 + info.step,
    sharp: info.sharp,
  };
}

export const MusicStaffSVG: React.FC<MusicStaffSVGProps> = ({
  midiSequence,
  clef = 'treble',
  durations,
  currentIndex = -1,
  completedCount = 0,
  livePlayedMidi = null,
  showNoteNames = true,
  onNoteClick,
  compact = false,
}) => {
  const isBass = clef === 'bass';
  const lineGap = compact ? 11 : 13;
  const halfStep = lineGap / 2;
  // Treble: lines E4(2), G4(4), B4(6), D5(8), F5(10) -> top=10, mid=6, bottom=2
  // Bass:   lines G2(-10), B2(-8), D3(-6), F3(-4), A3(-2) -> top=-2, mid=-6, bottom=-10
  const topLine = isBass ? -2 : 10;
  const midLine = isBass ? -6 : 6;
  const bottomLine = isBass ? -10 : 2;
  const staffLines = isBass ? [-10, -8, -6, -4, -2] : [2, 4, 6, 8, 10];

  const yTop = compact ? 38 : 44;
  const yOfDiatonic = (d: number) => yTop + (topLine - d) * halfStep;

  const noteSpacing = compact ? 44 : 52;
  const startX = 76;
  const minW = 540;
  const svgW = Math.max(minW, startX + midiSequence.length * noteSpacing + 32);
  // Dynamically expand bottom padding when low notes (e.g. F3/G3 on Treble Clef) need lower ledger lines
  const minDiatonic =
    midiSequence.length > 0
      ? Math.min(...midiSequence.map((m) => midiToStaffPosition(m).diatonic))
      : bottomLine;
  const lowestNoteY = yOfDiatonic(minDiatonic);
  const baseH = compact ? 136 : 156;
  const labelSpace = showNoteNames ? (compact ? 34 : 38) : 16;
  const svgH = Math.max(baseH, Math.ceil(lowestNoteY + labelSpace));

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
        <line x1={14} y1={yOfDiatonic(topLine)} x2={14} y2={yOfDiatonic(bottomLine)} stroke="#2f2e2b" strokeWidth={1.6} />
        <line x1={svgW - 18} y1={yOfDiatonic(topLine)} x2={svgW - 18} y2={yOfDiatonic(bottomLine)} stroke="#2f2e2b" strokeWidth={1.2} />
        <line x1={svgW - 14} y1={yOfDiatonic(topLine)} x2={svgW - 14} y2={yOfDiatonic(bottomLine)} stroke="#2f2e2b" strokeWidth={2.6} />

        {/* Clef Glyph: Treble (Sol Anahtarı 𝄞) or Vector Bass Clef (Fa Anahtarı 𝄢 anchored on 4th line F3) */}
        {isBass ? (
          <g aria-label="Fa (Bas) Anahtarı">
            {/* Anchor dot on 4th line (F3 = diatonic -4) */}
            <circle cx={30} cy={yOfDiatonic(-4)} r={compact ? 3.5 : 4.2} fill="#2f2e2b" />
            {/* Classic F-clef curve arching up to top line (A3) and sweeping down to 2nd line (B2) */}
            <path
              d={`M 30 ${yOfDiatonic(-4)} C 24 ${yOfDiatonic(-2.2)}, 35 ${yOfDiatonic(-1.4)}, 43 ${yOfDiatonic(-2.3)} C 52 ${yOfDiatonic(-3.3)}, 52 ${yOfDiatonic(-6.2)}, 39 ${yOfDiatonic(-8.1)} C 33 ${yOfDiatonic(-8.9)}, 27 ${yOfDiatonic(-9.4)}, 23 ${yOfDiatonic(-9.6)}`}
              fill="none"
              stroke="#2f2e2b"
              strokeWidth={compact ? 3.2 : 3.7}
              strokeLinecap="round"
            />
            {/* Two characteristic F-clef dots straddling the 4th line (F3) */}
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

        {/* Subtle bar dividers every 4 notes */}
        {midiSequence.map((_, idx) => {
          if (idx === 0 || idx % 4 !== 0) return null;
          const bx = startX + idx * noteSpacing - noteSpacing * 0.48;
          return (
            <line
              key={`bar-${idx}`}
              x1={bx}
              y1={yOfDiatonic(topLine)}
              x2={bx}
              y2={yOfDiatonic(bottomLine)}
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
          const stemUp = diatonic < midLine;
          const stemX = stemUp ? cx + 6.2 : cx - 6.2;
          const stemY2 = stemUp ? cy - (compact ? 27 : 31) : cy + (compact ? 27 : 31);

          return (
            <g
              key={`${midi}-${idx}`}
              role={onNoteClick ? 'button' : undefined}
              tabIndex={onNoteClick ? 0 : undefined}
              aria-label={onNoteClick ? `${keyObj?.solfege ?? midi} (${keyObj?.note ?? midi}) notasını dinle` : undefined}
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
