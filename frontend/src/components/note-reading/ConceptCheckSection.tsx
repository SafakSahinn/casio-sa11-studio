import React from 'react';
import { HelpCircle } from 'lucide-react';
import type { BeginnerStudyGuide } from '../../data/beginnerStudyGuides';

interface ConceptCheckSectionProps {
  lessonId: string;
  conceptCheck: BeginnerStudyGuide['conceptCheck'];
  conceptAnswers: Record<string, number>;
  onSelectAnswer: (ansKey: string, optionIdx: number, isCorrect: boolean, allRight: boolean) => void;
}

export const ConceptCheckSection: React.FC<ConceptCheckSectionProps> = React.memo(
  ({ lessonId, conceptCheck, conceptAnswers, onSelectAnswer }) => {
    if (conceptCheck.length === 0) return null;

    return (
      <div
        style={{
          border: '1px solid var(--border)',
          borderRadius: 12,
          padding: '18px 20px',
          background: 'var(--panel)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: 800,
            fontSize: 15.2,
            color: 'var(--text-h)',
            marginBottom: 14,
          }}
        >
          <HelpCircle size={17} color="var(--accent)" /> Mini Kavram Kontrolü (Anladığını Anında Doğrula)
        </div>

        <div className="grid-2" style={{ gap: 14 }}>
          {conceptCheck.map((item, qIdx) => {
            const ansKey = `${lessonId}-q${qIdx}`;
            const picked = conceptAnswers[ansKey];
            const isAnswered = picked !== undefined;
            const isRight = picked === item.correctIdx;

            return (
              <div
                key={ansKey}
                style={{
                  background: 'var(--card-bg)',
                  borderRadius: 10,
                  padding: '14px 16px',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-h)', lineHeight: 1.5 }}>
                  {qIdx + 1}. {item.q}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {item.options.map((opt, oIdx) => {
                    const selected = picked === oIdx;
                    const showOk = isAnswered && oIdx === item.correctIdx;
                    const showWrong = isAnswered && selected && !isRight;
                    return (
                      <button
                        key={oIdx}
                        onClick={() => {
                          const nextAnswers = { ...conceptAnswers, [ansKey]: oIdx };
                          const allRight = conceptCheck.every(
                            (q, idx) => nextAnswers[`${lessonId}-q${idx}`] === q.correctIdx
                          );
                          onSelectAnswer(ansKey, oIdx, oIdx === item.correctIdx, allRight);
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '9px 12px',
                          borderRadius: 8,
                          fontSize: 13.5,
                          cursor: 'pointer',
                          fontWeight: selected || showOk ? 700 : 500,
                          border: `1.5px solid ${
                            showOk
                              ? 'var(--ok)'
                              : showWrong
                                ? 'var(--danger)'
                                : selected
                                  ? 'var(--accent)'
                                  : 'var(--border)'
                          }`,
                          background: showOk
                            ? 'var(--ok-soft)'
                            : showWrong
                              ? 'var(--danger-soft)'
                              : 'var(--card-bg)',
                          color: 'var(--text-h)',
                        }}
                      >
                        {String.fromCharCode(65 + oIdx)}) {opt}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <div
                    style={{
                      fontSize: 13,
                      lineHeight: 1.55,
                      padding: '9px 11px',
                      borderRadius: 8,
                      background: isRight ? 'var(--ok-soft)' : 'var(--danger-soft)',
                      color: isRight ? 'var(--ok)' : 'var(--danger)',
                    }}
                  >
                    <strong>{isRight ? '✓ Doğru!' : '✗ Tekrar İncele:'}</strong> {item.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);
