// Sıfırdan Nota Okuma & Dizek Atölyesi (Sight-Reading Trainer & Music Notation Guide)

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import { audioEngine } from '../audio/audioEngine';
import { MusicStaffSVG } from './MusicStaffSVG';
import { CheckCircle2, Eye, EyeOff, Flame, Play, RefreshCw, Sparkles, Volume2 } from 'lucide-react';

interface NoteReadingLabProps {
  selectedToneCode: string;
  userPlayedMidis: number[];
  onPreviewNote: (midi: number | null) => void;
  onSetSightTarget: (midi: number | null) => void;
}

type QuizLevel = 'level1' | 'level2' | 'level3' | 'level4';

const QUIZ_POOLS: Record<QuizLevel, { label: string; desc: string; midis: number[] }> = {
  level1: {
    label: 'Seviye 1 · Orta Do–Sol (5 Tuş)',
    desc: 'C4, D4, E4, F4, G4 — İlk kez nota okuyanlar için',
    midis: [60, 62, 64, 65, 67],
  },
  level2: {
    label: 'Seviye 2 · 1 Oktav Doğal (C4–C5)',
    desc: 'Do4 ile Do5 arasındaki tüm beyaz tuşlar',
    midis: [60, 62, 64, 65, 67, 69, 71, 72],
  },
  level3: {
    label: 'Seviye 3 · Tüm SA-11 Beyaz Tuşlar',
    desc: 'Ek çizgili kalın (F3–B3) ve ince (D5–C6) notalar dahil',
    midis: SA11_KEYS.filter((k) => !k.isBlack).map((k) => k.midi),
  },
  level4: {
    label: 'Seviye 4 · Diyezler Dahil (♯)',
    desc: 'Siyah tuşlar (C♯, D♯, F♯, G♯, A♯) dahil tam okuma',
    midis: SA11_KEYS.filter((k) => k.midi >= 60 && k.midi <= 77).map((k) => k.midi),
  },
};

const NOTE_DURATIONS = [
  {
    symbol: '𝅝',
    name: 'Birlik Nota',
    beats: '4 Vuruş',
    desc: 'Ölçü boyunca 4 tam sayım (1-2-3-4) basılı tutulur.',
    durationMs: 1600,
  },
  {
    symbol: '𝅗𝅥',
    name: 'İkilik Nota',
    beats: '2 Vuruş',
    desc: '2 tam sayım (1-2) boyunca uzar.',
    durationMs: 800,
  },
  {
    symbol: '♩',
    name: 'Dörtlük Nota',
    beats: '1 Vuruş',
    desc: 'Temel nabız (metronom tıkı) kadar sürer.',
    durationMs: 400,
  },
  {
    symbol: '♪',
    name: 'Sekizlik Nota',
    beats: '½ Vuruş',
    desc: 'Bir vuruşta iki hızlı nota çalınır.',
    durationMs: 200,
  },
  {
    symbol: '𝄽',
    name: 'Dörtlük Sus (Es)',
    beats: '1 Vuruş Sessiz',
    desc: 'Nota çalınmaz; 1 vuruş boyunca sessizlik verilir.',
    durationMs: 0,
  },
];

function pickNextRandom(pool: number[], prev: number | null): number {
  const candidates = pool.length > 1 ? pool.filter((m) => m !== prev) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export const NoteReadingLab: React.FC<NoteReadingLabProps> = ({
  selectedToneCode,
  userPlayedMidis,
  onPreviewNote,
  onSetSightTarget,
}) => {
  const [level, setLevel] = useState<QuizLevel>('level1');
  const [quizActive, setQuizActive] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [targetMidi, setTargetMidi] = useState<number>(60);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');
  const [guideStaffMode, setGuideStaffMode] = useState<'lines' | 'spaces' | 'ledgers'>('lines');

  const lastCheckedMidiRef = useRef<number | null>(null);
  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );

  // Highlight target on 3D keyboard ONLY when quiz is active AND hint is enabled
  useEffect(() => {
    if (quizActive && showHint) {
      onSetSightTarget(targetMidi);
    } else {
      onSetSightTarget(null);
    }
    return () => onSetSightTarget(null);
  }, [quizActive, showHint, targetMidi]);

  // Evaluate user's played key (real Casio SA-11 or 3D click) during Sight-Reading Quiz
  useEffect(() => {
    if (!quizActive) {
      lastCheckedMidiRef.current = null;
      return;
    }
    if (userPlayedMidis.length === 0) {
      lastCheckedMidiRef.current = null;
      return;
    }

    const played = userPlayedMidis[0];
    if (lastCheckedMidiRef.current === played) return;
    lastCheckedMidiRef.current = played;

    if (played === targetMidi) {
      setFeedback('ok');
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });
      const pool = QUIZ_POOLS[level].midis;
      window.setTimeout(() => {
        setTargetMidi((prev) => pickNextRandom(pool, prev));
        setFeedback('idle');
      }, 360);
    } else {
      setFeedback('wrong');
      setWrongCount((w) => w + 1);
      setStreak(0);
    }
  }, [userPlayedMidis, quizActive, targetMidi, level]);

  const guideData = useMemo(() => {
    if (guideStaffMode === 'lines') {
      return {
        title: '5 Çizgideki Notalar (Alttan Üste: Mi – Sol – Si – Re – Fa)',
        subtitle: 'Sol anahtarında 5 yatay çizginin tam üzerine oturan notalar. Akılda tutmak için: "Mi-Sol-Si-Re-Fa".',
        midis: [64, 67, 71, 74, 77], // E4, G4, B4, D5, F5
      };
    }
    if (guideStaffMode === 'spaces') {
      return {
        title: '4 Aralıktaki Notalar (Alttan Üste: Fa – La – Do – Mi)',
        subtitle: 'Çizgilerin arasındaki boşluklara oturan notalar. İngilizce harflerle "F-A-C-E" (Yüz) kelimesini oluşturur!',
        midis: [65, 69, 72, 76], // F4, A4, C5, E5
      };
    }
    return {
      title: 'Ek Çizgili Notalar (Orta Do ve Uç Notalar)',
      subtitle: 'Dizeğin dışına taşan kalın (F3, A3, Orta Do C4) ve ince (A5, C6) notalar kısa ek çizgilerle gösterilir.',
      midis: [53, 57, 60, 62, 81, 84], // F3, A3, C4, D4, A5, C6
    };
  }, [guideStaffMode]);

  const playGuideNote = (midi: number) => {
    audioEngine.playShortNote(midi, selectedTone, 420);
    onPreviewNote(midi);
    window.setTimeout(() => onPreviewNote(null), 420);
  };

  const targetKeyObj = SA11_KEYS.find((k) => k.midi === targetMidi);
  const accuracy = correctCount + wrongCount > 0
    ? Math.round((correctCount / (correctCount + wrongCount)) * 100)
    : 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Top Interactive Sight-Reading Quiz Card */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap' }}>
          <div>
            <div className="card-title">
              <Sparkles size={16} color="var(--accent)" /> Canlı Nota Okuma Pratiği (Dizekten Çal)
            </div>
            <div className="card-sub">
              Portede görünen notayı okuyun ve gerçek Casio SA-11 (veya 3D) klavyenizden doğru tuşa basın.
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="chip ok mono">
              <Flame size={13} /> Seri: {streak} (Rekor: {bestStreak})
            </span>
            <span className="chip mono">Doğruluk: %{accuracy}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 14 }}>
          <select
            className="select"
            style={{ width: 280 }}
            value={level}
            onChange={(e) => {
              const nextLv = e.target.value as QuizLevel;
              setLevel(nextLv);
              setTargetMidi(pickNextRandom(QUIZ_POOLS[nextLv].midis, null));
              setFeedback('idle');
            }}
          >
            {(Object.keys(QUIZ_POOLS) as QuizLevel[]).map((k) => (
              <option key={k} value={k}>{QUIZ_POOLS[k].label}</option>
            ))}
          </select>

          <button
            className={`btn btn-sm ${quizActive ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => {
              if (!quizActive) {
                setTargetMidi(pickNextRandom(QUIZ_POOLS[level].midis, null));
                setFeedback('idle');
              }
              setQuizActive(!quizActive);
            }}
          >
            {quizActive ? 'Pratiği Durdur' : 'Nota Okuma Pratiğini Başlat'}
          </button>

          <button
            className={`btn btn-sm ${showHint ? 'btn-ok' : ''}`}
            onClick={() => setShowHint((h) => !h)}
            title="İpucu açıkken notanın adı dizekte ve hedef tuş 3D klavyede mavi gösterilir"
          >
            {showHint ? <Eye size={13} /> : <EyeOff size={13} />}
            {showHint ? 'İpucu Açık' : 'İpucu Kapalı'}
          </button>

          <button
            className="btn btn-sm"
            onClick={() => {
              setTargetMidi(pickNextRandom(QUIZ_POOLS[level].midis, targetMidi));
              setFeedback('idle');
            }}
            title="Yeni rastgele nota getir"
          >
            <RefreshCw size={13} /> Yeni Nota
          </button>

          <button
            className="btn btn-sm"
            onClick={() => audioEngine.playShortNote(targetMidi, selectedTone, 450)}
            title="Hedef notanın sesini kulaktan dinle"
          >
            <Volume2 size={13} /> Sesi Dinle
          </button>
        </div>

        <MusicStaffSVG
          midiSequence={[targetMidi]}
          currentIndex={0}
          completedCount={feedback === 'ok' ? 1 : 0}
          livePlayedMidi={userPlayedMidis[0] ?? null}
          showNoteNames={showHint || feedback === 'ok'}
          onNoteClick={(m) => audioEngine.playShortNote(m, selectedTone, 420)}
        />

        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>
            {QUIZ_POOLS[level].desc}
          </span>
          {feedback === 'ok' && (
            <span className="chip ok" style={{ fontWeight: 700 }}>
              <CheckCircle2 size={14} /> Doğru! {targetKeyObj?.note} ({targetKeyObj?.solfege})
            </span>
          )}
          {feedback === 'wrong' && (
            <span className="chip danger" style={{ fontWeight: 700 }}>
              Yanlış tuş — tekrar deneyin {showHint && targetKeyObj ? `(Hedef: ${targetKeyObj.solfege} / ${targetKeyObj.note})` : ''}
            </span>
          )}
        </div>
      </div>

      {/* Bottom 2-column Interactive Reference: Staff Positions + Note Durations */}
      <div className="grid-2">
        {/* Left: Interactive Treble Clef Staff Guide */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title">Sıfırdan Porte (Dizek) & Sol Anahtarı</span>
            <span className="chip accent">Tıkla & Dinle</span>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${guideStaffMode === 'lines' ? 'btn-primary' : ''}`}
              onClick={() => setGuideStaffMode('lines')}
            >
              5 Çizgi (Mi-Sol-Si-Re-Fa)
            </button>
            <button
              className={`btn btn-sm ${guideStaffMode === 'spaces' ? 'btn-primary' : ''}`}
              onClick={() => setGuideStaffMode('spaces')}
            >
              4 Aralık (Fa-La-Do-Mi)
            </button>
            <button
              className={`btn btn-sm ${guideStaffMode === 'ledgers' ? 'btn-primary' : ''}`}
              onClick={() => setGuideStaffMode('ledgers')}
            >
              Ek Çizgiler (Orta Do)
            </button>
          </div>

          <div style={{ fontSize: 12.8, color: 'var(--muted)' }}>
            <strong style={{ color: 'var(--text-h)' }}>{guideData.title}</strong>
            <div>{guideData.subtitle}</div>
          </div>

          <MusicStaffSVG
            midiSequence={guideData.midis}
            showNoteNames={true}
            compact={true}
            onNoteClick={(midi) => playGuideNote(midi)}
          />

          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
            💡 Dizek üzerindeki herhangi bir notaya tıkladığınızda sesi çalar ve <strong>3D Casio SA-11</strong> üzerinde o tuş anında kırmızı yanar.
          </div>
        </div>

        {/* Right: Note Durations & Rhythm Values */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title">Nota Süreleri & Vuruş Değerleri</span>
            <span className="chip">Ritim Temeli</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
            {NOTE_DURATIONS.map((item) => (
              <div
                key={item.name}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--panel)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: '#fff',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 22,
                      color: 'var(--accent)',
                    }}
                  >
                    {item.symbol}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-h)' }}>
                      {item.name} <span className="chip mono" style={{ marginLeft: 4, fontSize: 10.5 }}>{item.beats}</span>
                    </div>
                    <div style={{ fontSize: 11.8, color: 'var(--muted)' }}>{item.desc}</div>
                  </div>
                </div>
                {item.durationMs > 0 && (
                  <button
                    className="btn btn-sm"
                    onClick={() => {
                      audioEngine.playShortNote(60, selectedTone, item.durationMs);
                      onPreviewNote(60);
                      window.setTimeout(() => onPreviewNote(null), item.durationMs);
                    }}
                    title={`${item.name} süresini dinle`}
                  >
                    <Play size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
