import React, { useEffect } from 'react';
import { ACADEMIC_CURRICULUM } from '../../data/academicCurriculum';
import { ProgressBackupToolbar } from '../CapstoneAndTools';

export type RoadmapFilter = 'core' | 'all' | 'weak' | 'done';

interface RoadmapDrawerProps {
  currentLessonId: string;
  progressMap: Record<string, number>;
  weakLessons: string[];
  conceptAnswers?: Record<string, number>;
  completedSteps: number;
  roadmapFilter: RoadmapFilter;
  onSetRoadmapFilter: (filter: RoadmapFilter) => void;
  onSelectLesson: (stepId: string) => void;
  onClose: () => void;
  onImportProgress?: (
    impMap: Record<string, number>,
    impWeak: string[],
    impConceptAnswers?: Record<string, number>,
    impGrandCompleted?: string[],
    impExamModesDone?: string[]
  ) => void;
}

export const RoadmapDrawer: React.FC<RoadmapDrawerProps> = ({
  currentLessonId,
  progressMap,
  weakLessons,
  conceptAnswers,
  completedSteps,
  roadmapFilter,
  onSetRoadmapFilter,
  onSelectLesson,
  onClose,
  onImportProgress,
}) => {
  // Milestone Certificate Breakdown: Aşama 1–5 (Temel Müzik Sertifikası) vs Aşama 6–8 (İleri Armoni & Teknik)
  const isAdvancedPhase = (phase: string) =>
    phase.includes('Aşama 6') || phase.includes('Aşama 7') || phase.includes('Aşama 8');

  const phaseGroups: Array<{ phase: string; steps: typeof ACADEMIC_CURRICULUM }> = [];
  for (const step of ACADEMIC_CURRICULUM) {
    const p = progressMap[step.id] ?? 0;
    const isDone = step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
    const isWeak = weakLessons.includes(step.id);
    if (roadmapFilter === 'core' && isAdvancedPhase(step.phase)) continue;
    if (roadmapFilter === 'weak' && !isWeak) continue;
    if (roadmapFilter === 'done' && !isDone) continue;
    const existing = phaseGroups.find((g) => g.phase === step.phase);
    if (existing) existing.steps.push(step);
    else phaseGroups.push({ phase: step.phase, steps: [step] });
  }
  const totalPhaseCount = new Set(ACADEMIC_CURRICULUM.map((s) => s.phase)).size;

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const coreSteps = ACADEMIC_CURRICULUM.filter((s) => !isAdvancedPhase(s.phase));
  const advSteps = ACADEMIC_CURRICULUM.filter((s) => isAdvancedPhase(s.phase));
  const coreDone = coreSteps.filter((s) => {
    const p = progressMap[s.id] ?? 0;
    return s.kind === 'quiz' || s.kind === 'measure' ? p >= 1 : p >= s.midis.length;
  }).length;
  const advDone = advSteps.filter((s) => {
    const p = progressMap[s.id] ?? 0;
    return s.kind === 'quiz' || s.kind === 'measure' ? p >= 1 : p >= s.midis.length;
  }).length;

  return (
    <div className="card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <span style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--text-h)' }}>
          {ACADEMIC_CURRICULUM.length} Adımlı {totalPhaseCount} Aşamalı Eksiksiz Müzik Yol Haritası
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <div className="segmented-control">
            <button
              type="button"
              className={`seg-btn ${roadmapFilter === 'core' ? 'active' : ''}`}
              onClick={() => onSetRoadmapFilter('core')}
            >
              Giriş Parkuru ({coreSteps.length})
            </button>
            <button
              type="button"
              className={`seg-btn ${roadmapFilter === 'all' ? 'active' : ''}`}
              onClick={() => onSetRoadmapFilter('all')}
            >
              Tümü ({ACADEMIC_CURRICULUM.length})
            </button>
            <button
              type="button"
              className={`seg-btn ${roadmapFilter === 'weak' ? 'active' : ''}`}
              onClick={() => onSetRoadmapFilter('weak')}
            >
              Tekrar Önerilen ({weakLessons.length})
            </button>
            <button
              type="button"
              className={`seg-btn ${roadmapFilter === 'done' ? 'active' : ''}`}
              onClick={() => onSetRoadmapFilter('done')}
            >
              Tamamlanan ({completedSteps})
            </button>
          </div>
          <span className="chip ok mono">
            İlerleme: {completedSteps} / {ACADEMIC_CURRICULUM.length}
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 10 }}>
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 9,
            background: coreDone === coreSteps.length ? 'var(--ok-soft)' : 'var(--panel)',
            border: `1px solid ${coreDone === coreSteps.length ? 'var(--ok)' : 'var(--border)'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div>
            <div style={{ fontSize: 12.2, fontWeight: 800, color: 'var(--text-h)' }}>
              🎓 Temel Müzik Sertifikası (Aşama 1–5)
            </div>
            <div style={{ fontSize: 11.3, color: 'var(--muted)' }}>
              Nota okuma, ritim, temel akorlar ve çift el okuma
            </div>
          </div>
          <span className={`chip mono ${coreDone === coreSteps.length ? 'ok' : 'accent'}`}>
            {coreDone}/{coreSteps.length}
          </span>
        </div>
        <div
          style={{
            padding: '10px 12px',
            borderRadius: 9,
            background: advDone === advSteps.length ? 'var(--ok-soft)' : 'var(--panel)',
            border: `1px solid ${advDone === advSteps.length ? 'var(--ok)' : 'var(--border)'}`,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div>
            <div style={{ fontSize: 12.2, fontWeight: 800, color: 'var(--text-h)' }}>
              🏆 İleri Armoni & Teknik (Aşama 6–8)
            </div>
            <div style={{ fontSize: 11.3, color: 'var(--muted)' }}>
              Modlar, caz/pop armonisi, kontrpuan, makam ve beste
            </div>
          </div>
          <span className={`chip mono ${advDone === advSteps.length ? 'ok' : ''}`}>
            {advDone}/{advSteps.length}
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          padding: '8px 10px',
          borderRadius: 9,
          background: 'var(--panel)',
          border: '1px solid var(--border)',
        }}
      >
        <span style={{ fontSize: 12.2, color: 'var(--muted)' }}>
          İlerlemeni JSON olarak yedekleyebilir veya başarı sertifikanı indirebilirsin:
        </span>
        <ProgressBackupToolbar
          completedSteps={completedSteps}
          totalSteps={ACADEMIC_CURRICULUM.length}
          coreDone={coreDone}
          coreTotal={coreSteps.length}
          progressMap={progressMap}
          weakLessons={weakLessons}
          conceptAnswers={conceptAnswers}
          onImportProgress={onImportProgress}
        />
      </div>

      {phaseGroups.length === 0 ? (
        <div style={{ fontSize: 13, color: 'var(--muted)', padding: '12px 4px' }}>
          {roadmapFilter === 'weak'
            ? 'Harika! Şu an tekrar önerilen (Mini Kavram Testinde hata yapılan) bir adım yok.'
            : 'Henüz tamamlanan adım yok — 1. adımdan başlayabilirsin!'}
        </div>
      ) : (
        phaseGroups.map((group) => {
          const doneInGroup = group.steps.filter((s) => {
            const p = progressMap[s.id] ?? 0;
            return s.kind === 'quiz' || s.kind === 'measure' ? p >= 1 : p >= s.midis.length;
          }).length;
          return (
            <div key={group.phase} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  paddingBottom: 4,
                  borderBottom: '1px solid var(--border)',
                }}
              >
                <span
                  style={{ fontSize: 12.2, fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.2px' }}
                >
                  {group.phase}
                </span>
                <span className="mono" style={{ fontSize: 11.5, color: 'var(--muted)', fontWeight: 700 }}>
                  {doneInGroup}/{group.steps.length}
                </span>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(235px, 1fr))',
                  gap: 8,
                }}
              >
                {group.steps.map((step) => {
                  const isSel = step.id === currentLessonId;
                  const p = progressMap[step.id] ?? 0;
                  const isDone =
                    step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
                  const isWeak = weakLessons.includes(step.id);
                  return (
                    <div
                      key={step.id}
                      role="button"
                      tabIndex={0}
                      aria-current={isSel ? 'step' : undefined}
                      onClick={() => {
                        onSelectLesson(step.id);
                        onClose();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectLesson(step.id);
                          onClose();
                        }
                      }}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 9,
                        border: `1.5px solid ${isSel ? 'var(--accent)' : isWeak ? 'rgba(217,119,6,0.55)' : 'var(--border)'}`,
                        background: isSel
                          ? 'var(--active-bg)'
                          : isWeak
                            ? 'var(--warn-soft)'
                            : 'var(--card-bg)',
                        cursor: 'pointer',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 4,
                          marginBottom: 4,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span className="chip" style={{ fontSize: 10.5 }}>
                          {step.badge}
                        </span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {isWeak && (
                            <span
                              className="chip"
                              style={{
                                fontSize: 10,
                                background: 'rgba(217,119,6,0.14)',
                                color: 'var(--warn)',
                                fontWeight: 700,
                              }}
                            >
                              ↻ Tekrar
                            </span>
                          )}
                          {isDone && <span className="chip ok mono">✓ Tamam</span>}
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, fontSize: 12.8, color: 'var(--text-h)' }}>
                        {step.title}
                      </div>
                      <div style={{ fontSize: 11.4, color: 'var(--muted)', marginTop: 2 }}>
                        {step.subtitle}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};
