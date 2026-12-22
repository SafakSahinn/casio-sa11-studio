import React, { lazy, Suspense } from 'react';
import { AlertTriangle, BookOpen, Lightbulb, Sigma, X } from 'lucide-react';
import { ACADEMIC_CURRICULUM } from '../../data/academicCurriculum';
import { BeginnerStudyGuide } from '../../data/beginnerStudyGuides';
import { getVisualTypeForLesson } from './noteReadingConfig';

const CuriosityVisualLab = lazy(() =>
  import('../CuriosityVisualLab').then((m) => ({ default: m.CuriosityVisualLab }))
);

type AcademicLesson = (typeof ACADEMIC_CURRICULUM)[number];

interface LessonTheorySectionProps {
  currentLesson: AcademicLesson;
  beginnerGuide: BeginnerStudyGuide | undefined;
  showDetailedReading: boolean;
  onToggleDetailedReading: () => void;
  showTechFormula: boolean;
  onToggleTechFormula: () => void;
  onCloseTechFormula: () => void;
  onPreviewChord: (midis: number[]) => void;
  onPreviewScale: (midis: number[]) => void;
}

export const LessonTheorySection: React.FC<LessonTheorySectionProps> = ({
  currentLesson,
  beginnerGuide,
  showDetailedReading,
  onToggleDetailedReading,
  showTechFormula,
  onToggleTechFormula,
  onCloseTechFormula,
  onPreviewChord,
  onPreviewScale,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Zero-Knowledge Beginner Blueprint */}
      {beginnerGuide && (
        <div
          style={{
            background: 'linear-gradient(135deg, #f5f8ff 0%, #f9fbff 100%)',
            border: '1px solid rgba(61, 90, 254, 0.22)',
            borderRadius: 12,
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 800,
              fontSize: 15,
              color: 'var(--accent)',
            }}
          >
            <Lightbulb size={18} /> Sıfırdan Başlayanlar İçin: Sezgisel Anlatım & Nasıl Çalışmalısın?
          </div>

          <p style={{ fontSize: 14.8, color: 'var(--text-h)', lineHeight: 1.7 }}>
            <strong>Günlük Hayat Analojisi:</strong> {beginnerGuide.analogy}
          </p>

          <div className="grid-2" style={{ gap: 14 }}>
            {/* 3-Step Practice Plan */}
            <div
              style={{
                background: 'var(--card-bg)',
                borderRadius: 10,
                padding: '14px 16px',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--text-h)', marginBottom: 8 }}>
                🎯 Adım Adım Çalışma Planı (3 Mikro Adım)
              </div>
              <ol
                style={{
                  paddingLeft: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  fontSize: 13.8,
                  color: 'var(--text)',
                  lineHeight: 1.6,
                }}
              >
                {beginnerGuide.howToStudy.map((stepText, idx) => (
                  <li key={idx}>{stepText}</li>
                ))}
              </ol>
            </div>

            {/* Common Mistake + SA-11 Practical Tip */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div
                style={{
                  background: 'var(--warn-soft)',
                  borderRadius: 10,
                  padding: '12px 14px',
                  border: '1px solid rgba(217, 119, 6, 0.28)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontWeight: 750,
                    fontSize: 13,
                    color: 'var(--warn)',
                    marginBottom: 4,
                  }}
                >
                  <AlertTriangle size={14} /> Yeni Başlayanların Sık Yaptığı Hata
                </div>
                <div style={{ fontSize: 13.4, color: 'var(--text)', lineHeight: 1.55 }}>
                  {beginnerGuide.commonMistake}
                </div>
              </div>
              <div
                style={{
                  background: 'var(--ok-soft)',
                  borderRadius: 10,
                  padding: '12px 14px',
                  border: '1px solid rgba(47, 158, 110, 0.28)',
                }}
              >
                <div style={{ fontWeight: 750, fontSize: 13, color: 'var(--ok)', marginBottom: 4 }}>
                  🎹 Casio SA-11 Pratik İpucu
                </div>
                <div style={{ fontSize: 13.4, color: 'var(--text)', lineHeight: 1.55 }}>
                  {beginnerGuide.sa11Tip}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rich, Accessible Music Lesson Explanation + Compact Optional Physics/Math Sidebar */}
      <div className="grid-study-split">
        {/* Left (Wider): Collapsible 3-Part Lesson Narrative */}
        <div
          style={{
            background: 'var(--card-bg)',
            borderRadius: 12,
            padding: '18px 20px',
            border: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                fontWeight: 800,
                fontSize: 15.5,
                color: 'var(--text-h)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <BookOpen size={17} color="var(--accent)" /> Detaylı Konu Anlatımı (
              {beginnerGuide ? `${beginnerGuide.lessonSections.length} Bölüm` : 'Teori'})
            </div>
            <button className="btn btn-sm" onClick={onToggleDetailedReading}>
              {showDetailedReading ? 'Özete Daralt ▲' : 'Tüm Bölümleri Oku ▼'}
            </button>
          </div>
          {beginnerGuide
            ? (showDetailedReading
                ? beginnerGuide.lessonSections
                : beginnerGuide.lessonSections.slice(0, 1)
              ).map((sec, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <h3 style={{ fontSize: 14.5, fontWeight: 750, color: 'var(--text-h)' }}>{sec.heading}</h3>
                  <p
                    style={{ fontSize: 14.4, color: 'var(--text)', lineHeight: 1.72, whiteSpace: 'pre-line' }}
                  >
                    {sec.body}
                  </p>
                </div>
              ))
            : (showDetailedReading ? currentLesson.deepTheory : currentLesson.deepTheory.slice(0, 1)).map(
                (para, i) => (
                  <p key={i} style={{ fontSize: 14.4, color: 'var(--text)', lineHeight: 1.72 }}>
                    {para}
                  </p>
                )
              )}
          {!showDetailedReading && beginnerGuide && beginnerGuide.lessonSections.length > 1 && (
            <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>
              +{beginnerGuide.lessonSections.length - 1} alt başlık daha var — istersen yukarıdan genişlet ya
              da doğrudan aşağıdaki pratiğe geç!
            </div>
          )}
        </div>

        {/* Right: Key Summary Rules + Light Optional Physics & Math Box */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div
            style={{
              background: 'var(--side)',
              borderRadius: 12,
              padding: '16px 18px',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 8, color: 'var(--text-h)' }}>
              📌 Akılda Kalacak Özet Kurallar
            </div>
            <ul
              style={{
                paddingLeft: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 7,
                fontSize: 13.8,
                lineHeight: 1.65,
              }}
            >
              {currentLesson.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          {/* Light, Non-Intimidating Engineering / Math Side Note with Expand Trigger */}
          <div
            style={{
              background: 'var(--accent-soft)',
              border: '1px solid rgba(61, 90, 254, 0.22)',
              borderRadius: 12,
              padding: '15px 17px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <span
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 13.2,
                  fontWeight: 800,
                  color: 'var(--accent)',
                }}
              >
                <Sigma size={15} /> Meraklısına: Fizik, Dalga & Matematik
              </span>
              <button
                className={`btn btn-sm ${showTechFormula ? 'btn-primary' : ''}`}
                style={{ padding: '4px 10px', fontSize: 11.8, whiteSpace: 'normal', maxWidth: '100%' }}
                onClick={onToggleTechFormula}
              >
                {showTechFormula ? 'Labı Daralt ▲' : '📊 Dalga Grafiği & Derin Analiz ▼'}
              </button>
            </div>

            {beginnerGuide?.lightMathNote && (
              <p style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.65 }}>
                {beginnerGuide.lightMathNote}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* FULL-WIDTH EXPANDABLE "MERAKLISINA" VISUAL WAVE & MATH LAB */}
      {showTechFormula && (
        <div
          style={{
            background: 'linear-gradient(180deg, #f5f7ff 0%, #fafbff 100%)',
            border: '1.5px solid rgba(61, 90, 254, 0.28)',
            borderRadius: 12,
            padding: '18px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div
              style={{
                fontWeight: 800,
                fontSize: 15,
                color: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Sigma size={17} /> Meraklısına Laboratuvarı — İnteraktif Grafik, Akustik & Matematiksel Analiz
            </div>
            <button className="btn btn-sm" onClick={onCloseTechFormula}>
              <X size={13} /> Kapat
            </button>
          </div>

          <Suspense
            fallback={
              <div style={{ padding: 16, textAlign: 'center', fontSize: 13, color: 'var(--muted)' }}>
                İnteraktif görsel laboratuvar yükleniyor…
              </div>
            }
          >
            <CuriosityVisualLab
              visualType={getVisualTypeForLesson(currentLesson.id)}
              lessonId={currentLesson.id}
              onPreviewChord={onPreviewChord}
              onPreviewScale={onPreviewScale}
            />
          </Suspense>

          {/* Deep Physics / Music-Math Analysis + Formula Box */}
          <div className={currentLesson.formulaBox ? 'grid-2' : ''} style={{ gap: 14, alignItems: 'start' }}>
            <div
              style={{
                background: 'var(--card-bg)',
                borderRadius: 10,
                padding: '14px 16px',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <div style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--text-h)' }}>
                🔬 Derin Akademik & Akustik Analiz
              </div>
              {currentLesson.deepTheory.map((para, i) => (
                <p
                  key={i}
                  style={{ fontSize: 13.5, color: 'var(--text)', lineHeight: 1.68, whiteSpace: 'pre-line' }}
                >
                  {para}
                </p>
              ))}
            </div>

            {currentLesson.formulaBox && (
              <div
                style={{
                  background: 'var(--card-bg)',
                  borderRadius: 10,
                  padding: '14px 16px',
                  border: '1px solid rgba(61, 90, 254, 0.22)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--accent)' }}>
                  📐 {currentLesson.formulaBox.title}
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 13.8,
                    fontWeight: 700,
                    color: 'var(--text-h)',
                    background: 'var(--accent-soft)',
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid rgba(61, 90, 254, 0.16)',
                    overflowX: 'auto',
                  }}
                >
                  {currentLesson.formulaBox.equation}
                </div>
                <div style={{ fontSize: 13.2, color: 'var(--text)', lineHeight: 1.6 }}>
                  {currentLesson.formulaBox.explanation}
                </div>
                <div style={{ fontSize: 11.8, color: 'var(--muted)', marginTop: 4 }}>
                  Kaynak: <strong>{currentLesson.bookRef}</strong>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
