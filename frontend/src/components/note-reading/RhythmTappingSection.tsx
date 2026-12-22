import React from 'react';
import { Play, Square } from 'lucide-react';
import { RhythmPattern } from '../../data/academicCurriculum';

export interface RhythmGrade {
  label: string;
  deltaMs: number;
  tone: 'ok' | 'warn' | 'danger';
}

interface RhythmTappingSectionProps {
  activeRhythm: RhythmPattern;
  rhythmChoices: RhythmPattern[];
  rhythmPatternIdx: number;
  rhythmActive: boolean;
  rhythmTickBeat: number;
  rhythmScores: number[];
  rhythmLastGrade: RhythmGrade | null;
  rhythmBpm?: number;
  rhythmCountIn?: number;
  onChangeBpm?: (bpm: number) => void;
  onSelectPattern: (idx: number) => void;
  onToggleActive: () => void;
  onTap: () => void;
}

export const RhythmTappingSection: React.FC<RhythmTappingSectionProps> = ({
  activeRhythm,
  rhythmChoices,
  rhythmPatternIdx,
  rhythmActive,
  rhythmTickBeat,
  rhythmScores,
  rhythmLastGrade,
  rhythmBpm = activeRhythm.bpm,
  rhythmCountIn = 0,
  onChangeBpm,
  onSelectPattern,
  onToggleActive,
  onTap,
}) => {
  return (
    <div className="rhythm-trainer-box">
      <div className="flex-between-wrap">
        <div>
          <div className="rhythm-trainer-title">
            <span>🥁 Ders-İçi Ritim Vurma Pratiği</span>
            <span className="chip accent mono text-xs">
              {activeRhythm.timeSig} · {rhythmBpm} BPM
            </span>
            {onChangeBpm && (
              <>
                <button
                  type="button"
                  className="btn btn-sm btn-compact"
                  onClick={() => onChangeBpm(Math.max(52, rhythmBpm - 6))}
                  title="Tempoyu yavaşlat"
                >
                  −BPM
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-compact"
                  onClick={() => onChangeBpm(Math.min(136, rhythmBpm + 6))}
                  title="Tempoyu hızlandır"
                >
                  +BPM
                </button>
              </>
            )}
          </div>
          <div className="text-muted-sm mt-2">
            {activeRhythm.name} — Başlat’a bas, ardından <strong>Boşluk (Space)</strong>, alttaki düğme veya herhangi bir <strong>Casio SA-11 tuşu</strong> ile ritmi yakala!
          </div>
          {rhythmChoices.length > 1 && (
            <div className="flex-wrap-gap-xs mt-8">
              {rhythmChoices.map((rp, rpIdx) => {
                const hasDuplicateTimeSig =
                  rhythmChoices.filter((x) => x.timeSig === rp.timeSig).length > 1;
                const shortLabel = hasDuplicateTimeSig
                  ? rp.name.split('·')[0].trim()
                  : rp.timeSig;
                return (
                  <button
                    key={`${rp.timeSig}-${rpIdx}`}
                    className={`btn btn-sm btn-compact ${rhythmPatternIdx === rpIdx ? 'btn-primary' : ''}`}
                    onClick={() => onSelectPattern(rpIdx)}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex-wrap-gap-sm">
          {rhythmScores.length > 0 && (
            <span className="chip ok mono">
              İsabet: %{Math.round(rhythmScores.reduce((a, b) => a + b, 0) / rhythmScores.length)}
            </span>
          )}
          <button
            className={`btn btn-sm ${rhythmActive ? 'btn-danger' : 'btn-primary'}`}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleActive();
            }}
          >
            {rhythmActive ? (
              <>
                <Square size={12} /> Ritmi Durdur
              </>
            ) : (
              <>
                <Play size={13} /> Ritim Pratiğini Başlat
              </>
            )}
          </button>
          {rhythmActive && rhythmCountIn > 0 && (
            <span className="chip warn mono">⏳ Hazırlık: {rhythmCountIn}</span>
          )}
          {rhythmActive && rhythmCountIn === 0 && (
            <button
              className="btn btn-sm btn-ok"
              onClick={(e) => {
                e.currentTarget.blur();
                onTap();
              }}
            >
              Vur! (Boşluk)
            </button>
          )}
        </div>
      </div>

      <div className="rhythm-slots-grid">
        {activeRhythm.labels.map((lbl, idx) => {
          const isRestTile = lbl.toLowerCase().includes('es');
          const allSlots = [
            ...activeRhythm.beatOffsets.map((o) => ({ o, rest: false })),
            ...(activeRhythm.restOffsets ?? []).map((o) => ({ o, rest: true })),
          ].sort((a, b) => a.o - b.o);
          const slotObj = allSlots[idx];
          const targetHalfBeat = slotObj ? Math.round(slotObj.o * 2) : -99;
          const isLit = rhythmActive && rhythmTickBeat === targetHalfBeat;
          const tileClass = `rhythm-slot-tile${isRestTile ? ' is-rest' : ''}${isLit ? ' is-lit' : ''}`;
          return (
            <div key={`${lbl}-${idx}`} className={tileClass}>
              {lbl}
            </div>
          );
        })}
      </div>

      {rhythmLastGrade && (
        <div className="rhythm-grade-row">
          <span
            className={`chip fw-700 ${
              rhythmLastGrade.tone === 'ok'
                ? 'ok'
                : rhythmLastGrade.tone === 'danger'
                  ? 'danger'
                  : 'warn'
            }`}
          >
            {rhythmLastGrade.label} (
            {rhythmLastGrade.deltaMs >= 0 ? `+${rhythmLastGrade.deltaMs}` : rhythmLastGrade.deltaMs} ms)
          </span>
          <span className="text-muted-xs">
            Hedef: ±45 ms içi &quot;Mükemmel&quot;, ±95 ms içi &quot;İyi&quot;.
          </span>
        </div>
      )}
    </div>
  );
};
