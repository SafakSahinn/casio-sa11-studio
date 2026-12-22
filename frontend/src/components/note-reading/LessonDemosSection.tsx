import React from 'react';
import { Play, Sparkles, Square } from 'lucide-react';
import { ReadingLesson, VisualDemoCard } from '../../data/academicCurriculum';
import { GrandStaffSVG, MusicStaffSVG } from '../MusicStaffSVG';
import { NOTE_DURATIONS } from './noteReadingConfig';

interface LessonDemosSectionProps {
  currentLesson: ReadingLesson;
  isDemoPlaying: boolean;
  showNames: boolean;
  showFingerings: boolean;
  userPlayedMidis: number[];
  grandActive: boolean;
  grandFinished: boolean;
  grandEverCompleted?: boolean;
  grandColIdx: number;
  grandTotalCols: number;
  onRunDemoAction: (action: NonNullable<VisualDemoCard['demoAction']>) => void;
  onPlayNoteWithVisual: (midi: number, durationMs?: number) => void;
  onPlayChordWithVisual: (midis: number[], durationMs?: number) => void;
  onPlayLessonDemo: (sequence: Array<number | null>, durations?: Array<4 | 3 | 2 | 1.5 | 1 | 0.5>) => void;
  onPlayGrandStaffDemo: () => void;
  onToggleGrandActive: () => void;
}

export const LessonDemosSection: React.FC<LessonDemosSectionProps> = ({
  currentLesson,
  isDemoPlaying,
  showNames,
  showFingerings,
  userPlayedMidis,
  grandActive,
  grandFinished,
  grandEverCompleted = false,
  grandColIdx,
  grandTotalCols,
  onRunDemoAction,
  onPlayNoteWithVisual,
  onPlayChordWithVisual,
  onPlayLessonDemo,
  onPlayGrandStaffDemo,
  onToggleGrandActive,
}) => {
  return (
    <>
      {/* Interactive Acoustic & Visual Demo Cards */}
      {currentLesson.visualCards && currentLesson.visualCards.length > 0 && (
        <div className="visual-cards-grid">
          {currentLesson.visualCards.map((vc, i) => (
            <button
              key={i}
              onClick={() => {
                if (vc.demoAction) onRunDemoAction(vc.demoAction);
                else if (vc.midi) onPlayNoteWithVisual(vc.midi, 480);
              }}
              className={`visual-demo-card ${vc.demoAction || vc.midi ? 'is-interactive' : ''}`}
            >
              <div className="visual-demo-big">{vc.big}</div>
              <div className="visual-demo-title">{vc.title}</div>
              <div className="visual-demo-sub">{vc.sub}</div>
            </button>
          ))}
        </div>
      )}

      {/* Step 16 Note Durations Reference */}
      {currentLesson.kind === 'durations' && (
        <div className="durations-ref-grid">
          {NOTE_DURATIONS.map((item) => (
            <div key={item.name} className="duration-ref-card">
              <div className="duration-ref-left">
                <div className="duration-ref-symbol">{item.symbol}</div>
                <div>
                  <div className="duration-ref-name">{item.name}</div>
                  <div className="mono duration-ref-beats">{item.beats}</div>
                  <div className="duration-ref-desc">{item.desc}</div>
                </div>
              </div>
              {item.durationMs > 0 && (
                <button className="btn btn-sm" onClick={() => onPlayNoteWithVisual(60, item.durationMs)}>
                  <Play size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Step 16 Rests (Es) Live Staff Reference */}
      {currentLesson.restsDemo && (
        <div className="staff-subcard">
          <div className="flex-between-wrap">
            <div>
              <div className="staff-subcard-title">
                🤫 Portede Es (Sus) İşaretleri — Gerçek Sessizlik Notasyonu
              </div>
              <div className="text-muted-xs mt-2">{currentLesson.restsDemo.caption}</div>
            </div>
            <button
              className={`btn btn-sm ${isDemoPlaying ? 'btn-danger' : ''}`}
              onClick={() =>
                onPlayLessonDemo(currentLesson.restsDemo!.sequence, currentLesson.restsDemo!.durations)
              }
            >
              {isDemoPlaying ? (
                <>
                  <Square size={12} /> Durdur
                </>
              ) : (
                <>
                  <Play size={13} /> Es’lerle Dinle
                </>
              )}
            </button>
          </div>
          <MusicStaffSVG
            midiSequence={currentLesson.restsDemo.sequence}
            durations={currentLesson.restsDemo.durations}
            timeSignature={currentLesson.restsDemo.timeSignature}
            showNoteNames={showNames}
            onNoteClick={(midi) => onPlayNoteWithVisual(midi)}
            compact
          />
        </div>
      )}

      {/* Real Piano Grand Staff (Treble + Bass Combined) with Live Two-Hand Tracking */}
      {currentLesson.grandStaffDemo && (
        <GrandStaffSVG
          trebleMidis={currentLesson.grandStaffDemo.trebleMidis}
          bassMidis={currentLesson.grandStaffDemo.bassMidis}
          trebleFingerings={currentLesson.grandStaffDemo.trebleFingerings}
          bassFingerings={currentLesson.grandStaffDemo.bassFingerings}
          showFingerings={showFingerings}
          accidentalStyle={currentLesson.accidentalStyle ?? 'sharp'}
          keySignature={currentLesson.keySignature}
          timeSignature={currentLesson.timeSignature}
          caption={currentLesson.grandStaffDemo.caption}
          activeCol={grandActive && !grandFinished ? grandColIdx : -1}
          completedCols={grandColIdx}
          heldMidis={grandActive ? userPlayedMidis : []}
          onPlayColumn={(midis) => onPlayChordWithVisual(midis, 650)}
          headerAction={
            <>
              {(grandColIdx > 0 || grandEverCompleted) && (
                <span
                  className={`chip ${grandFinished || grandEverCompleted ? 'ok' : 'accent'} mono text-xs`}
                >
                  {grandFinished || grandEverCompleted
                    ? `✓ İki El Tamam (${grandTotalCols}/${grandTotalCols})`
                    : `İki El: ${grandColIdx}/${grandTotalCols}`}
                </span>
              )}
              <button
                className={`btn btn-sm ${isDemoPlaying ? 'btn-danger' : ''}`}
                onClick={onPlayGrandStaffDemo}
              >
                {isDemoPlaying ? (
                  <>
                    <Square size={12} /> Durdur
                  </>
                ) : (
                  <>
                    <Play size={12} /> İki Eli Dinle
                  </>
                )}
              </button>
              <button
                className={`btn btn-sm ${grandActive ? 'btn-danger' : 'btn-primary'}`}
                onClick={onToggleGrandActive}
              >
                <Sparkles size={12} />
                {grandActive
                  ? 'İki El Pratiğini Durdur'
                  : grandFinished
                    ? 'İki El Tekrarla'
                    : 'İki El Canlı Pratik'}
              </button>
            </>
          }
        />
      )}
    </>
  );
};
