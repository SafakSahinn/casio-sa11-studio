import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Ear,
  Eye,
  EyeOff,
  Flame,
  Play,
  RefreshCw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import { SA11_KEYS, SA11Key, SA11Tone } from '../../data/sa11Data';
import { audioEngine } from '../../audio/audioEngine';
import { MusicStaffSVG } from '../MusicStaffSVG';
import {
  DICTATION_POOLS,
  DictationLevel,
  EAR_CHORD_TIERS,
  EAR_CHORDS,
  EAR_INTERVAL_TIERS,
  EAR_INTERVALS,
  EarChordTier,
  EarIntervalTier,
  generateMeasure,
  generateMelodicDictation,
  pickNextRandom,
  QUIZ_POOLS,
  QuizLevel,
} from './noteReadingConfig';

export type ExamMode = 'sight' | 'ear' | 'interval' | 'chord' | 'dictation';

interface ExamAndEarLabSectionProps {
  lessonKind: string;
  selectedTone: SA11Tone;
  userPlayedMidis: number[];
  showNames: boolean;
  setShowNames: React.Dispatch<React.SetStateAction<boolean>>;
  show3DHint: boolean;
  setShow3DHint: React.Dispatch<React.SetStateAction<boolean>>;
  isDemoPlaying: boolean;
  wrongKeyHint: string | null;
  earDirHint: string | null;
  setEarDirHint: React.Dispatch<React.SetStateAction<string | null>>;
  onEnsureKeyboardVisible?: () => void;
  clearMeasureAndQuizTimers: () => void;
  playNoteWithVisual: (midi: number, durationMs?: number) => void;
  playLessonDemo: (sequence: Array<number | null>, durations?: Array<4 | 3 | 2 | 1.5 | 1 | 0.5>) => void;

  // Step 17 Measure Sight-Reading
  measureLevel: QuizLevel;
  setMeasureLevel: React.Dispatch<React.SetStateAction<QuizLevel>>;
  measureNotes: number[];
  setMeasureNotes: React.Dispatch<React.SetStateAction<number[]>>;
  measureIdx: number;
  setMeasureIdx: React.Dispatch<React.SetStateAction<number>>;
  measureActive: boolean;
  setMeasureActive: React.Dispatch<React.SetStateAction<boolean>>;
  measuresDone: number;

  // Step 18 Exam & Ear Lab
  examMode: ExamMode;
  setExamMode: React.Dispatch<React.SetStateAction<ExamMode>>;
  level: QuizLevel;
  setLevel: React.Dispatch<React.SetStateAction<QuizLevel>>;
  intervalTier: EarIntervalTier;
  setIntervalTier: React.Dispatch<React.SetStateAction<EarIntervalTier>>;
  intervalDescending: boolean;
  setIntervalDescending: React.Dispatch<React.SetStateAction<boolean>>;
  chordTier: EarChordTier;
  setChordTier: React.Dispatch<React.SetStateAction<EarChordTier>>;
  dictationLevel: DictationLevel;
  setDictationLevel: React.Dispatch<React.SetStateAction<DictationLevel>>;
  dictationSeq: number[];
  setDictationSeq: React.Dispatch<React.SetStateAction<number[]>>;
  dictationIdx: number;
  setDictationIdx: React.Dispatch<React.SetStateAction<number>>;
  quizActive: boolean;
  setQuizActive: React.Dispatch<React.SetStateAction<boolean>>;
  quizTargetMidi: number;
  setQuizTargetMidi: React.Dispatch<React.SetStateAction<number>>;
  quizTargetKey?: SA11Key;
  intervalQuestion: { root: number; item: (typeof EAR_INTERVALS)[number] };
  setIntervalQuestion: React.Dispatch<
    React.SetStateAction<{ root: number; item: (typeof EAR_INTERVALS)[number] }>
  >;
  chordQuestion: { root: number; item: (typeof EAR_CHORDS)[number] };
  setChordQuestion: React.Dispatch<React.SetStateAction<{ root: number; item: (typeof EAR_CHORDS)[number] }>>;
  earPickedId: string | null;
  setEarPickedId: React.Dispatch<React.SetStateAction<string | null>>;
  streak: number;
  bestStreak: number;
  accuracy: number;
  quizFeedback: 'idle' | 'ok' | 'wrong';
  setQuizFeedback: React.Dispatch<React.SetStateAction<'idle' | 'ok' | 'wrong'>>;
  nextIntervalQuestion: (
    prevId?: string,
    tierOverride?: EarIntervalTier
  ) => { root: number; item: (typeof EAR_INTERVALS)[number] };
  nextChordQuestion: (
    prevId?: string,
    tierOverride?: EarChordTier
  ) => { root: number; item: (typeof EAR_CHORDS)[number] };
  playIntervalQuestionAudio: (
    q: { root: number; item: (typeof EAR_INTERVALS)[number] },
    descendingOverride?: boolean
  ) => void;
  playChordQuestionAudio: (q: { root: number; item: (typeof EAR_CHORDS)[number] }) => void;
  playDictationAudio: (seq: number[]) => void;
  submitEarChoice: (pickedId: string) => void;
  examModesDone?: string[];
}

export const ExamAndEarLabSection: React.FC<ExamAndEarLabSectionProps> = ({
  lessonKind,
  selectedTone,
  userPlayedMidis,
  showNames,
  setShowNames,
  show3DHint,
  setShow3DHint,
  isDemoPlaying,
  wrongKeyHint,
  earDirHint,
  setEarDirHint,
  onEnsureKeyboardVisible,
  clearMeasureAndQuizTimers,
  playNoteWithVisual,
  playLessonDemo,
  measureLevel,
  setMeasureLevel,
  measureNotes,
  setMeasureNotes,
  measureIdx,
  setMeasureIdx,
  measureActive,
  setMeasureActive,
  measuresDone,
  examMode,
  setExamMode,
  level,
  setLevel,
  intervalTier,
  setIntervalTier,
  intervalDescending,
  setIntervalDescending,
  chordTier,
  setChordTier,
  dictationLevel,
  setDictationLevel,
  dictationSeq,
  setDictationSeq,
  dictationIdx,
  setDictationIdx,
  quizActive,
  setQuizActive,
  quizTargetMidi,
  setQuizTargetMidi,
  quizTargetKey,
  intervalQuestion,
  setIntervalQuestion,
  chordQuestion,
  setChordQuestion,
  earPickedId,
  setEarPickedId,
  streak,
  bestStreak,
  accuracy,
  quizFeedback,
  setQuizFeedback,
  nextIntervalQuestion,
  nextChordQuestion,
  playIntervalQuestionAudio,
  playChordQuestionAudio,
  playDictationAudio,
  submitEarChoice,
  examModesDone = [],
}) => {
  if (lessonKind === 'measure') {
    return (
      <div className="practice-box">
        <div className="flex-between-wrap mb-14">
          <div className="flex-wrap-gap-sm">
            <select
              className="select select-w-265"
              aria-label="Ölçü deşifre seviyesi"
              value={measureLevel}
              onChange={(e) => {
                clearMeasureAndQuizTimers();
                const lv = e.target.value as QuizLevel;
                setMeasureLevel(lv);
                setMeasureNotes(generateMeasure(QUIZ_POOLS[lv].midis));
                setMeasureIdx(0);
              }}
            >
              {(Object.keys(QUIZ_POOLS) as QuizLevel[]).map((k) => (
                <option key={k} value={k}>
                  {QUIZ_POOLS[k].label}
                </option>
              ))}
            </select>
            <button
              className={`btn btn-sm ${measureActive ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => {
                clearMeasureAndQuizTimers();
                if (!measureActive && onEnsureKeyboardVisible) onEnsureKeyboardVisible();
                setMeasureActive((v) => !v);
              }}
            >
              <Sparkles size={13} /> {measureActive ? 'Durdur' : 'Ölçü Deşifresini Başlat'}
            </button>
            <button className="btn btn-sm" onClick={() => setShowNames((v) => !v)}>
              {showNames ? <Eye size={13} /> : <EyeOff size={13} />}
              {showNames ? 'Adlar Açık' : 'Adlar Gizli'}
            </button>

            <button
              className="btn btn-sm"
              onClick={() => {
                clearMeasureAndQuizTimers();
                setMeasureNotes(generateMeasure(QUIZ_POOLS[measureLevel].midis));
                setMeasureIdx(0);
              }}
            >
              <RefreshCw size={13} /> Yeni Ölçü
            </button>
            <button
              className={`btn btn-sm ${isDemoPlaying ? 'btn-danger' : ''}`}
              onClick={() => playLessonDemo(measureNotes)}
            >
              {isDemoPlaying ? (
                <>
                  <Square size={12} /> Durdur
                </>
              ) : (
                <>
                  <Play size={13} /> Dinle
                </>
              )}
            </button>
          </div>
          <span className="chip ok mono">Tamamlanan Ölçü: {measuresDone}</span>
        </div>

        <MusicStaffSVG
          midiSequence={measureNotes}
          clef={QUIZ_POOLS[measureLevel].clef ?? 'treble'}
          accidentalStyle={QUIZ_POOLS[measureLevel].accidentalStyle}
          keySignature={QUIZ_POOLS[measureLevel].keySignature}
          currentIndex={measureActive ? measureIdx : -1}
          completedCount={measureIdx}
          livePlayedMidi={userPlayedMidis[0] ?? null}
          showNoteNames={showNames}
          onNoteClick={(m) => playNoteWithVisual(m)}
        />
        {wrongKeyHint && measureActive && (
          <div className="wrong-key-banner">
            <AlertTriangle size={15} />
            <span>{wrongKeyHint}</span>
          </div>
        )}
      </div>
    );
  }

  if (lessonKind !== 'quiz') {
    return null;
  }

  return (
    <div className="practice-box">
      <div className="flex-wrap-gap-sm mb-12">
        <button
          className={`btn btn-sm ${examMode === 'sight' ? 'btn-primary' : ''}`}
          onClick={() => {
            clearMeasureAndQuizTimers();
            setExamMode('sight');
            setEarPickedId(null);
            setQuizFeedback('idle');
          }}
        >
          <Eye size={13} /> Gözle Deşifre
        </button>
        <button
          className={`btn btn-sm ${examMode === 'ear' ? 'btn-primary' : ''}`}
          onClick={() => {
            clearMeasureAndQuizTimers();
            setExamMode('ear');
            setEarPickedId(null);
            setQuizFeedback('idle');
          }}
        >
          <Ear size={13} /> Tek Nota Kulak
        </button>
        <button
          className={`btn btn-sm ${examMode === 'interval' ? 'btn-primary' : ''}`}
          onClick={() => {
            clearMeasureAndQuizTimers();
            setExamMode('interval');
            setEarPickedId(null);
            setQuizFeedback('idle');
            const q = nextIntervalQuestion();
            setIntervalQuestion(q);
            if (quizActive) playIntervalQuestionAudio(q);
          }}
        >
          <Ear size={13} /> Aralık Kulak (m2–P8)
        </button>
        <button
          type="button"
          className={`btn btn-sm ${examMode === 'chord' ? 'btn-primary' : ''}`}
          onClick={() => {
            clearMeasureAndQuizTimers();
            setExamMode('chord');
            setEarPickedId(null);
            setQuizFeedback('idle');
            const q = nextChordQuestion();
            setChordQuestion(q);
            if (quizActive) playChordQuestionAudio(q);
          }}
        >
          <Ear size={13} /> Akor Rengi (Adım 22+)
        </button>
        <button
          type="button"
          className={`btn btn-sm ${examMode === 'dictation' ? 'btn-primary' : ''}`}
          onClick={() => {
            clearMeasureAndQuizTimers();
            setExamMode('dictation');
            setEarPickedId(null);
            setEarDirHint(null);
            setQuizFeedback('idle');
            const seq = generateMelodicDictation(dictationLevel);
            setDictationSeq(seq);
            setDictationIdx(0);
            if (quizActive) playDictationAudio(seq);
          }}
        >
          <Ear size={13} /> Melodik Dikte (Duy &amp; Çal)
        </button>
      </div>

      <div className="flex-between-wrap mb-14">
        <div className="flex-wrap-gap-sm">
          {(examMode === 'sight' || examMode === 'ear') && (
            <select
              className="select select-w-265"
              aria-label="Sınav zorluk seviyesi"
              value={level}
              onChange={(e) => {
                clearMeasureAndQuizTimers();
                const nextLv = e.target.value as QuizLevel;
                setLevel(nextLv);
                setQuizTargetMidi(pickNextRandom(QUIZ_POOLS[nextLv].midis, null));
                setQuizFeedback('idle');
              }}
            >
              {(Object.keys(QUIZ_POOLS) as QuizLevel[]).map((k) => (
                <option key={k} value={k}>
                  {QUIZ_POOLS[k].label}
                </option>
              ))}
            </select>
          )}

          {examMode === 'interval' && (
            <select
              className="select select-w-255"
              aria-label="Aralık kulak sınavı seviyesi"
              value={intervalTier}
              onChange={(e) => {
                clearMeasureAndQuizTimers();
                const nextTier = e.target.value as EarIntervalTier;
                setIntervalTier(nextTier);
                setEarPickedId(null);
                setQuizFeedback('idle');
                const q = nextIntervalQuestion(undefined, nextTier);
                setIntervalQuestion(q);
                if (quizActive) playIntervalQuestionAudio(q);
              }}
            >
              {(Object.keys(EAR_INTERVAL_TIERS) as EarIntervalTier[]).map((k) => (
                <option key={k} value={k}>
                  {EAR_INTERVAL_TIERS[k].label}
                </option>
              ))}
            </select>
          )}

          {examMode === 'chord' && (
            <select
              className="select select-w-265"
              aria-label="Akor kulak sınavı seviyesi"
              value={chordTier}
              onChange={(e) => {
                clearMeasureAndQuizTimers();
                const nextTier = e.target.value as EarChordTier;
                setChordTier(nextTier);
                setEarPickedId(null);
                setQuizFeedback('idle');
                const q = nextChordQuestion(undefined, nextTier);
                setChordQuestion(q);
                if (quizActive) playChordQuestionAudio(q);
              }}
            >
              {(Object.keys(EAR_CHORD_TIERS) as EarChordTier[]).map((k) => (
                <option key={k} value={k}>
                  {EAR_CHORD_TIERS[k].label}
                </option>
              ))}
            </select>
          )}

          {examMode === 'dictation' && (
            <select
              className="select select-w-265"
              aria-label="Melodik dikte seviyesi"
              value={dictationLevel}
              onChange={(e) => {
                clearMeasureAndQuizTimers();
                const nextLv = e.target.value as DictationLevel;
                setDictationLevel(nextLv);
                const seq = generateMelodicDictation(nextLv);
                setDictationSeq(seq);
                setDictationIdx(0);
                setQuizFeedback('idle');
                if (quizActive) playDictationAudio(seq);
              }}
            >
              {(Object.keys(DICTATION_POOLS) as DictationLevel[]).map((k) => (
                <option key={k} value={k}>
                  {DICTATION_POOLS[k].label}
                </option>
              ))}
            </select>
          )}

          <button
            className={`btn btn-sm ${quizActive ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => {
              clearMeasureAndQuizTimers();
              if (!quizActive) {
                if (
                  (examMode === 'sight' ||
                    examMode === 'ear' ||
                    examMode === 'chord' ||
                    examMode === 'dictation') &&
                  onEnsureKeyboardVisible
                ) {
                  onEnsureKeyboardVisible();
                }
                setEarPickedId(null);
                setEarDirHint(null);
                setQuizFeedback('idle');
                if (examMode === 'interval') {
                  const q = nextIntervalQuestion();
                  setIntervalQuestion(q);
                  playIntervalQuestionAudio(q);
                } else if (examMode === 'chord') {
                  const q = nextChordQuestion();
                  setChordQuestion(q);
                  playChordQuestionAudio(q);
                } else if (examMode === 'dictation') {
                  const seq = generateMelodicDictation(dictationLevel);
                  setDictationSeq(seq);
                  setDictationIdx(0);
                  playDictationAudio(seq);
                } else {
                  const nextM = pickNextRandom(QUIZ_POOLS[level].midis, null);
                  setQuizTargetMidi(nextM);
                }
              }
              setQuizActive(!quizActive);
            }}
          >
            {quizActive ? 'Sınavı Durdur' : 'Sınavı Başlat'}
          </button>

          {examMode === 'sight' && (
            <button
              className={`btn btn-sm ${show3DHint ? 'btn-ok' : ''}`}
              onClick={() => setShow3DHint((h) => !h)}
            >
              {show3DHint ? <Eye size={13} /> : <EyeOff size={13} />}
              {show3DHint ? 'İpucu Açık' : 'İpucu Kapalı'}
            </button>
          )}

          {examMode === 'interval' && (
            <div className="segmented-control">
              <button
                className={`seg-btn ${!intervalDescending ? 'active' : ''}`}
                onClick={() => {
                  setIntervalDescending(false);
                  if (quizActive) playIntervalQuestionAudio(intervalQuestion, false);
                }}
              >
                ↗ Çıkıcı
              </button>
              <button
                className={`seg-btn ${intervalDescending ? 'active' : ''}`}
                onClick={() => {
                  setIntervalDescending(true);
                  if (quizActive) playIntervalQuestionAudio(intervalQuestion, true);
                }}
              >
                ↘ İnici
              </button>
            </div>
          )}

          <button
            className="btn btn-sm"
            onClick={() => {
              clearMeasureAndQuizTimers();
              setEarPickedId(null);
              setQuizFeedback('idle');
              if (examMode === 'interval') {
                const q = nextIntervalQuestion(intervalQuestion.item.id);
                setIntervalQuestion(q);
                playIntervalQuestionAudio(q);
              } else if (examMode === 'chord') {
                const q = nextChordQuestion(chordQuestion.item.id);
                setChordQuestion(q);
                playChordQuestionAudio(q);
              } else if (examMode === 'dictation') {
                const seq = generateMelodicDictation(dictationLevel);
                setDictationSeq(seq);
                setDictationIdx(0);
                playDictationAudio(seq);
              } else {
                const nextM = pickNextRandom(QUIZ_POOLS[level].midis, quizTargetMidi);
                setQuizTargetMidi(nextM);
                if (!quizActive && examMode === 'ear') {
                  audioEngine.playShortNote(nextM, selectedTone, 550);
                }
              }
            }}
          >
            <RefreshCw size={13} /> Yeni Soru
          </button>

          <button
            className="btn btn-sm btn-ok"
            onClick={() => {
              if (examMode === 'interval') playIntervalQuestionAudio(intervalQuestion);
              else if (examMode === 'chord') playChordQuestionAudio(chordQuestion);
              else if (examMode === 'dictation') playDictationAudio(dictationSeq);
              else audioEngine.playShortNote(quizTargetMidi, selectedTone, 550);
            }}
          >
            <Volume2 size={13} /> Sesi Tekrar Çal
          </button>
        </div>

        <div className="flex-wrap-gap-xs">
          <span className="chip ok mono">
            <Flame size={13} /> Seri: {streak} (Rekor: {bestStreak})
          </span>
          <span className="chip mono">Doğruluk: %{accuracy}</span>
          <span className="chip accent mono" title="5 doğru seri yakaladığın sınav modları">
            Modlar: {examModesDone.length}/5
          </span>
        </div>
      </div>

      {examMode === 'interval' ? (
        <div className="flex-col-gap-12">
          <div className="exam-hint-box">
            {quizActive ? (
              <>
                🎧 İki nota art arda çalınır — aradaki aralığı kulaktan seç! (
                {intervalDescending ? 'İlk duyulan üst nota: ' : 'Referans kök: '}
                <strong>
                  {
                    SA11_KEYS.find(
                      (k) =>
                        k.midi ===
                        (intervalDescending
                          ? Math.min(84, intervalQuestion.root + intervalQuestion.item.semitones)
                          : intervalQuestion.root)
                    )?.solfege
                  }
                </strong>
                )
              </>
            ) : (
              <>
                🎧 Aralık Kulak sınavını başlatmak için yukarıdaki <strong>Sınavı Başlat</strong> düğmesine
                tıklayın.
              </>
            )}
          </div>
          <div className="ear-choices-grid">
            {EAR_INTERVALS.filter((iv) => EAR_INTERVAL_TIERS[intervalTier].ids.includes(iv.id)).map((iv) => {
              const isCorrectAns = quizFeedback === 'ok' && iv.id === intervalQuestion.item.id;
              const isWrongPick = quizFeedback === 'wrong' && earPickedId === iv.id;
              return (
                <button
                  key={iv.id}
                  disabled={!quizActive}
                  onClick={() => submitEarChoice(iv.id)}
                  className={`ear-choice-btn${isCorrectAns ? ' is-correct' : ''}${isWrongPick ? ' is-wrong' : ''}`}
                >
                  <div className="ear-choice-label">{iv.label}</div>
                  <div className="ear-choice-hint">{iv.hint}</div>
                </button>
              );
            })}
          </div>
        </div>
      ) : examMode === 'chord' ? (
        <div className="flex-col-gap-12">
          <div className="exam-hint-box">
            {quizActive ? (
              <>
                🎹 Çalınan akorun rengini kulaktan seç veya Casio SA-11’de aynı akoru basarak yanıtla! (Kök:{' '}
                <strong>{SA11_KEYS.find((k) => k.midi === chordQuestion.root)?.solfege}</strong>)
              </>
            ) : (
              <>
                🎹 Akor Rengi sınavını başlatmak için yukarıdaki <strong>Sınavı Başlat</strong> düğmesine
                tıklayın.
              </>
            )}
          </div>
          <div className="ear-choices-grid">
            {EAR_CHORDS.filter((ch) => EAR_CHORD_TIERS[chordTier].ids.includes(ch.id)).map((ch) => {
              const isCorrectAns = quizFeedback === 'ok' && ch.id === chordQuestion.item.id;
              const isWrongPick = quizFeedback === 'wrong' && earPickedId === ch.id;
              return (
                <button
                  key={ch.id}
                  disabled={!quizActive}
                  onClick={() => submitEarChoice(ch.id)}
                  className={`ear-choice-btn${isCorrectAns ? ' is-correct' : ''}${isWrongPick ? ' is-wrong' : ''}`}
                >
                  <div className="ear-choice-label">{ch.label}</div>
                  <div className="ear-choice-hint">{ch.hint}</div>
                </button>
              );
            })}
          </div>
        </div>
      ) : examMode === 'dictation' ? (
        <div className="flex-col-gap-12">
          <div className="exam-hint-box">
            {quizActive ? (
              <>
                🎶 {dictationSeq.length} notalık kısa ezgiyi dinle ve klavyeden sırayla geri çal! (İlk nota
                ipucu: <strong>{SA11_KEYS.find((k) => k.midi === dictationSeq[0])?.solfege}</strong>)
              </>
            ) : (
              <>
                🎶 Melodik Dikte (Duy &amp; Çal) için yukarıdaki <strong>Sınavı Başlat</strong> düğmesine
                tıklayın.
              </>
            )}
          </div>
          <div className="dictation-slots-row">
            {dictationSeq.map((m, idx) => {
              const revealed = idx < dictationIdx || quizFeedback === 'ok';
              const isCurrent = quizActive && idx === dictationIdx && quizFeedback !== 'ok';
              const kObj = SA11_KEYS.find((k) => k.midi === m);
              return (
                <div
                  key={`${m}-${idx}`}
                  className={`dictation-slot${revealed ? ' is-revealed' : isCurrent ? ' is-current' : ''}`}
                >
                  <div className="text-xs">Nota {idx + 1}</div>
                  <div className="mono dictation-slot-val">
                    {revealed ? `${kObj?.solfege ?? ''}` : isCurrent ? '?' : '•'}
                  </div>
                </div>
              );
            })}
          </div>
          {quizFeedback === 'ok' && (
            <MusicStaffSVG
              midiSequence={dictationSeq}
              clef="treble"
              currentIndex={-1}
              completedCount={dictationSeq.length}
              showNoteNames
              onNoteClick={(m) => playNoteWithVisual(m)}
            />
          )}
        </div>
      ) : examMode === 'ear' && quizFeedback !== 'ok' ? (
        <div className="ear-listening-placeholder">
          <Ear size={30} color="var(--accent)" />
          <div className="ear-listening-title">Kulak Eğitimi Aktif — Sesi Dinleyin ve Doğru Tuşa Basın</div>
          <div className="text-muted-sm">Doğru tuşu bulduğunuzda nota portede açılacaktır.</div>
        </div>
      ) : (
        <MusicStaffSVG
          midiSequence={[quizTargetMidi]}
          clef={QUIZ_POOLS[level].clef ?? 'treble'}
          accidentalStyle={QUIZ_POOLS[level].accidentalStyle}
          keySignature={QUIZ_POOLS[level].keySignature}
          currentIndex={0}
          completedCount={quizFeedback === 'ok' ? 1 : 0}
          livePlayedMidi={userPlayedMidis[0] ?? null}
          showNoteNames={show3DHint || quizFeedback === 'ok'}
          onNoteClick={(m) => playNoteWithVisual(m)}
        />
      )}

      <div className="flex-between-wrap mt-10">
        <span className="text-muted-sm">
          {examMode === 'interval'
            ? `${EAR_INTERVAL_TIERS[intervalTier].label}`
            : examMode === 'chord'
              ? `${EAR_CHORD_TIERS[chordTier].label}`
              : examMode === 'dictation'
                ? `${DICTATION_POOLS[dictationLevel].label} — Ezgiyi dinleyip kulaktan geri çal!`
                : QUIZ_POOLS[level].desc}
        </span>
        {quizFeedback === 'ok' && (
          <span className="chip ok fw-700">
            <CheckCircle2 size={14} />{' '}
            {examMode === 'interval'
              ? `Doğru! ${intervalQuestion.item.label}`
              : examMode === 'chord'
                ? `Doğru! ${chordQuestion.item.label}`
                : examMode === 'dictation'
                  ? 'Harika! Ezginin tamamını kulaktan doğru çaldın!'
                  : `Doğru! ${quizTargetKey?.note} (${quizTargetKey?.solfege})`}
          </span>
        )}
        {quizFeedback === 'wrong' && (
          <span className="chip danger fw-700">
            {earDirHint ??
              `Yanlış cevap — sesi tekrar dinleyip deneyin ${
                examMode === 'sight' && show3DHint && quizTargetKey ? `(Hedef: ${quizTargetKey.solfege})` : ''
              }`}
          </span>
        )}
      </div>
    </div>
  );
};
