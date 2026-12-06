// Sıfırdan Nota Okuma Akademisi (10 Aşamalı Kişisel Çalışma Programı)
// Özellikler: 10 Aşamalı Müfredat, Canlı Metronom, Yönlendirmeli Hata Koçu ("sağa/sola"),
// Kulak Eğitimi (Adım 9), 60 Saniyelik Deşifre Hız Testi (Adım 10) & Kalıcı İlerleme.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import { audioEngine } from '../audio/audioEngine';
import { MusicStaffSVG } from './MusicStaffSVG';
import {
  CheckCircle2,
  Clock,
  Ear,
  Eye,
  EyeOff,
  Flame,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Timer,
  Volume2,
} from 'lucide-react';

interface NoteReadingLabProps {
  selectedToneCode: string;
  userPlayedMidis: number[];
  progressMap: Record<string, number>;
  onUpdateStepProgress: (key: string, step: number) => void;
  onPreviewNote: (midi: number | null) => void;
  onSetSightTarget: (midi: number | null) => void;
}

interface ReadingLesson {
  id: string;
  stepNo: number;
  title: string;
  subtitle: string;
  badge: string;
  intro: string;
  rules: string[];
  drillTitle: string;
  midis: number[];
  kind: 'guided' | 'durations' | 'ear' | 'quiz';
}

const READING_COURSE: ReadingLesson[] = [
  {
    id: 'read-1-staff-clef',
    stepNo: 1,
    title: '1. Porte (Dizek) & Sol Anahtarı',
    subtitle: '5 çizgi, 4 aralık ve Sol (G4) referans çizgisi',
    badge: 'Temel',
    intro:
      'Müzik notaları 5 yatay çizgi ve 4 aralıktan oluşan "Porte (Dizek)" üzerine yazılır. En soldaki Sol Anahtarı (𝄞) kıvrımına alttan 2. çizgiden başlar ve o çizgiye adını verir: SOL (G4).',
    rules: [
      'Çizgiler ve aralıklar her zaman AŞAĞIDAN YUKARIYA doğru sayılır (1. çizgi en alttaki çizgidir).',
      'Nota yukarı çıktıkça ses incelir (klavyede SAĞA), aşağı indikçe kalınlaşır (klavyede SOLA).',
      '2. çizgi her zaman SOL (G4) notasıdır — tüm notaları buradan sayarak bulabilirsiniz.',
    ],
    drillTitle: '2. çizgideki Sol (G4) ve hemen komşuları Fa–Sol–La notalarını klavyede basın:',
    midis: [67, 67, 65, 67, 69, 67],
    kind: 'guided',
  },
  {
    id: 'read-2-lines',
    stepNo: 2,
    title: '2. Çizgideki Notalar (Mi – Sol – Si – Re – Fa)',
    subtitle: '5 yatay çizginin tam üzerine oturan notalar',
    badge: '5 Çizgi',
    intro:
      'Çizginin tam ortasından geçtiği notalara "çizgi notaları" denir. Sol anahtarında alttan üste: Mi – Sol – Si – Re – Fa.',
    rules: [
      '1. Çizgi: Mi4 (E4) · 2. Çizgi: Sol4 (G4) · 3. Çizgi: Si4 (B4) · 4. Çizgi: Re5 (D5) · 5. Çizgi: Fa5 (F5).',
      'Önce "Adlar Açık" iken bir tur çalın, sonra "Adlar Gizli" yapıp sadece çizgi sayarak çalın!',
    ],
    drillTitle: '5 çizgi notasını çıkıp tekrar inin (Mi–Sol–Si–Re–Fa–Re–Si–Sol–Mi):',
    midis: [64, 67, 71, 74, 77, 74, 71, 67, 64],
    kind: 'guided',
  },
  {
    id: 'read-3-spaces',
    stepNo: 3,
    title: '3. Aralıktaki Notalar (Fa – La – Do – Mi)',
    subtitle: 'Çizgiler arasındaki 4 boşluk (F–A–C–E kuralı)',
    badge: '4 Aralık',
    intro:
      'İki çizginin tam arasındaki boşluğa oturan notalara "aralık notaları" denir. İngilizce harf karşılıkları alttan üste F–A–C–E (Face / Yüz) kelimesini oluşturur.',
    rules: [
      '1. Aralık: Fa4 (F) · 2. Aralık: La4 (A) · 3. Aralık: Do5 (C) · 4. Aralık: Mi5 (E).',
      'Portede bir çizgi – bir aralık şeklinde merdiven gibi ilerlenir.',
    ],
    drillTitle: '4 aralık notasını (Fa–La–Do–Mi) sırayla çıkıp inin:',
    midis: [65, 69, 72, 76, 72, 69, 65],
    kind: 'guided',
  },
  {
    id: 'read-4-ledgers',
    stepNo: 4,
    title: '4. Ek Çizgiler & Orta Do (C4)',
    subtitle: 'Dizeğin altına ve üstüne taşan notaları okuma',
    badge: 'Ek Çizgi',
    intro:
      'Dizeğe sığmayan daha kalın veya daha ince notalar için kısa yatay çizgiler (ek çizgi) eklenir. En ünlü ek çizgili nota, 1. çizginin altında kendi çizgisiyle duran Orta Do (C4) notasıdır.',
    rules: [
      'Orta Do (C4): 1. çizginin altında 1 kısa ek çizgi üzerinde oturur.',
      'Re4 (D4): 1. çizginin hemen altına yapışık durur (ek çizgisi yoktur).',
      'Üst ek çizgide La5 (A5), iki üst ek çizgide İnce Do6 (C6) yer alır.',
    ],
    drillTitle: 'Orta Do, Re4, kalın La3 ve üst ek çizgi notalarını okuyup basın:',
    midis: [60, 62, 60, 57, 60, 81, 84],
    kind: 'guided',
  },
  {
    id: 'read-5-accidentals',
    stepNo: 5,
    title: '5. Diyez (♯), Bemol (♭) & Siyah Tuşlar',
    subtitle: 'Portede değiştirici işaretleri okuma',
    badge: 'Siyah Tuş',
    intro:
      'Bir notanın solunda ♯ (Diyez) işareti görürseniz o notayı yarım ses inceltip hemen sağındaki siyah tuşa basarsınız. ♭ (Bemol) ise yarım ses kalınlaştırır (solundaki siyah tuş).',
    rules: [
      'Fa♯ (F♯4) = Fa’nın hemen sağındaki siyah tuş · Do♯ (C♯4) = Do’nun hemen sağındaki siyah tuş.',
      'Sol♯ (G♯4) = Sol’ün hemen sağındaki siyah tuş (Für Elise ve Türk Marşı’nda sıkça geçer!).',
      'Aynı ölçü içinde bir kez diyez alan nota ölçü çizgisine kadar diyezli kalır.',
    ],
    drillTitle: 'Doğal ve diyezli (♯) notaları porteden okuyarak çalın:',
    midis: [60, 61, 62, 64, 66, 67, 68, 69, 67, 66, 64],
    kind: 'guided',
  },
  {
    id: 'read-6-intervals',
    stepNo: 6,
    title: '6. Hızlı Okuma Sırrı: Aralık (Mesafe) Okuma',
    subtitle: 'İkili (komşu), Üçlü (atlama), Beşli ve Oktav okuma',
    badge: 'Pro Teknik',
    intro:
      'İyi nota okuyanlar her notanın adını tek tek saymaz; bir önceki notayla arasındaki görsel mesafeye bakar! Çizgiden komşu aralığa = 2’li (yan tuş), çizgiden çizgiye = 3’lü (1 tuş atla).',
    rules: [
      '2’li Aralık (Çizgi → Bitişik Aralık): Klavyede hemen yan beyaz tuşa bas (C4 → D4).',
      '3’lü Aralık (Çizgi → Sonraki Çizgi): Klavyede 1 beyaz tuş atla (E4 → G4 veya C4 → E4).',
      '5’li Aralık (2 çizgi atla): Do → Sol (C4 → G4) — 4 beyaz tuş sağa.',
      'Oktav (8’li): Aynı notanın bir incesi (C4 → C5).',
    ],
    drillTitle: 'Do4’ten başlayarak 2’li, 3’lü, 5’li ve Oktav sıçramalarını okuyun:',
    midis: [60, 62, 60, 64, 60, 67, 60, 72, 67, 64, 60],
    kind: 'guided',
  },
  {
    id: 'read-7-durations',
    stepNo: 7,
    title: '7. Nota Süreleri, Noktalı Nota & Metronom',
    subtitle: 'Birlik, İkilik, Noktalı İkilik, Dörtlük, Sekizlik ve Sus',
    badge: 'Ritim',
    intro:
      'Portedeki yükseklik "hangi tuş" olduğunu, notanın şekli ise "ne kadar süre" basılacağını belirler. Yanına nokta konan nota kendi süresinin yarısı kadar daha uzar (Noktalı İkilik = 2 + 1 = 3 vuruş).',
    rules: [
      '4/4 Ölçü: Her ölçüde 4 dörtlük vuruş (1 – 2 – 3 – 4) vardır.',
      '3/4 Ölçü (Vals): Her ölçüde 3 vuruş (1 – 2 – 3) vardır.',
      'Aşağıdaki Metronomu 80 BPM’de açıp her vuruşta bir nota basarak ritim çalışın!',
    ],
    drillTitle: 'Metronom eşliğinde 4/4 ritim okuma etüdü:',
    midis: [60, 62, 64, 65, 67, 65, 64, 62, 60],
    kind: 'durations',
  },
  {
    id: 'read-8-sight-etude',
    stepNo: 8,
    title: '8. İlk Gerçek Porte Etüdü (Adlar Gizli Pratik)',
    subtitle: 'Nota isimlerine bakmadan gerçek melodi deşifresi',
    badge: 'Deşifre',
    intro:
      'Şimdiye kadar öğrendiğiniz çizgi, aralık ve mesafe okuma becerilerini birleştiriyoruz! "Adlar Gizli" ve "3D İpucu Kapalı" modunda sadece porteye bakarak bu melodiyi baştan sona çalmaya çalışın.',
    rules: [
      'İlk notayı (Mi4 = 1. çizgi) bulun, sonraki notaları yukarı/aşağı adım olarak takip edin.',
      'Yanlış tuşa basarsanız alttaki koç size kaç tuş sağa veya sola gitmeniz gerektiğini söyler.',
    ],
    drillTitle: 'Porteden doğrudan melodi deşifresi (15 nota):',
    midis: [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62],
    kind: 'guided',
  },
  {
    id: 'read-9-ear-training',
    stepNo: 9,
    title: '9. Kulak Eğitimi (Duyduğun Notayı Bul)',
    subtitle: 'Nota görmeden sadece dinleyerek doğru tuşu bulma',
    badge: 'Kulak',
    intro:
      'Gerçek müzisyenlik göz (porte) ile kulağın birleşmesidir! "Notayı Çal" dediğinizde sistem gizli bir nota çalar; önce Orta Do referansını dinleyip ardından duyduğunuz notayı Casio SA-11’den bulun.',
    rules: [
      'Önce "Referans Do (C4)" butonuna basıp kulağınızı Do’ya sabitleyin.',
      'Ardından "Gizli Notayı Çal" deyin; duyduğunuz ses Do’dan ince mi kalın mı dinleyerek tuşu bulun!',
      'Doğru bildiğinizde nota portede görünür ve seriniz artar.',
    ],
    drillTitle: 'Canlı kulak eğitimi pratiği:',
    midis: [60],
    kind: 'ear',
  },
  {
    id: 'read-10-quiz',
    stepNo: 10,
    title: '10. Deşifre Sınavı & 60 Saniye Hız Testi',
    subtitle: 'Günlük 1 dakikalık nota okuma ısınması & kişisel rekor',
    badge: 'Hız Testi',
    intro:
      'Her gün sadece 1 dakikalık bu hız testiyle nota okuma hızınızı katlayabilirsiniz! İsterseniz süresiz çalışın, isterseniz "60 sn Hız Testi" başlatıp kendi rekorunuzu kırın.',
    rules: [
      'Seviye 1’de 60 saniyede 20+ doğruya ulaştığınızda Seviye 2’ye geçin.',
      'En iyi 60 saniye skorunuz tarayıcınızda kalıcı olarak saklanır.',
    ],
    drillTitle: 'Canlı rastgele nota okuma & 60 sn hız testi:',
    midis: [60],
    kind: 'quiz',
  },
];

type QuizLevel = 'level1' | 'level2' | 'level3' | 'level4';

const QUIZ_POOLS: Record<QuizLevel, { label: string; desc: string; midis: number[] }> = {
  level1: {
    label: 'Seviye 1 · Orta Do–Sol (5 Tuş)',
    desc: 'C4, D4, E4, F4, G4 — Temel 5 parmak bölgesi',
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
  { symbol: '𝅝', name: 'Birlik Nota', beats: '4 Vuruş', desc: '1–2–3–4 sayımı boyunca uzar.', durationMs: 1600 },
  { symbol: '𝅗𝅥.', name: 'Noktalı İkilik', beats: '3 Vuruş', desc: 'Vals ölçüsünde 1–2–3 boyunca uzar.', durationMs: 1200 },
  { symbol: '𝅗𝅥', name: 'İkilik Nota', beats: '2 Vuruş', desc: '1–2 sayımı boyunca uzar.', durationMs: 800 },
  { symbol: '♩', name: 'Dörtlük Nota', beats: '1 Vuruş', desc: 'Temel metronom vuruşu kadardır.', durationMs: 400 },
  { symbol: '♪', name: 'Sekizlik Nota', beats: '½ Vuruş', desc: 'Bir vuruşta iki hızlı nota.', durationMs: 200 },
  { symbol: '𝄽', name: 'Dörtlük Sus', beats: '1 Vuruş Es', desc: '1 vuruş boyunca sessizlik.', durationMs: 0 },
];

function pickNextRandom(pool: number[], prev: number | null): number {
  const candidates = pool.length > 1 ? pool.filter((m) => m !== prev) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export const NoteReadingLab: React.FC<NoteReadingLabProps> = ({
  selectedToneCode,
  userPlayedMidis,
  progressMap,
  onUpdateStepProgress,
  onPreviewNote,
  onSetSightTarget,
}) => {
  const [selectedStepId, setSelectedStepId] = useState<string>(READING_COURSE[0].id);
  const [showNames, setShowNames] = useState<boolean>(true);
  const [show3DHint, setShow3DHint] = useState<boolean>(true);
  const [isDrilling, setIsDrilling] = useState<boolean>(false);
  const [coachHint, setCoachHint] = useState<string | null>(null);

  // Built-in Metronome state
  const [metroOn, setMetroOn] = useState(false);
  const [metroBpm, setMetroBpm] = useState(80);
  const [metroBeats, setMetroBeats] = useState<3 | 4>(4);
  const [currentBeat, setCurrentBeat] = useState(-1);

  // Quiz & Ear Training state
  const [level, setLevel] = useState<QuizLevel>('level1');
  const [quizActive, setQuizActive] = useState(false);
  const [sprintMode, setSprintMode] = useState(false);
  const [sprintLeftSec, setSprintLeftSec] = useState(60);
  const [sprintScore, setSprintScore] = useState(0);
  const [quizTargetMidi, setQuizTargetMidi] = useState<number>(60);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');

  const lastCheckedRef = useRef<number | null>(null);
  const demoTimersRef = useRef<number[]>([]);
  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );

  const currentLesson = useMemo(
    () => READING_COURSE.find((l) => l.id === selectedStepId) ?? READING_COURSE[0],
    [selectedStepId]
  );

  const drillStep = progressMap[currentLesson.id] ?? 0;
  const drillFinished =
    (currentLesson.kind === 'guided' || currentLesson.kind === 'durations') &&
    drillStep >= currentLesson.midis.length;
  const currentDrillTarget =
    isDrilling &&
    (currentLesson.kind === 'guided' || currentLesson.kind === 'durations') &&
    drillStep < currentLesson.midis.length
      ? currentLesson.midis[drillStep]
      : null;

  // Metronome interval
  useEffect(() => {
    if (!metroOn) {
      setCurrentBeat(-1);
      return;
    }
    let beat = 0;
    audioEngine.playMetronomeTick(true);
    setCurrentBeat(0);
    const ms = Math.round((60 / metroBpm) * 1000);
    const id = window.setInterval(() => {
      beat = (beat + 1) % metroBeats;
      setCurrentBeat(beat);
      audioEngine.playMetronomeTick(beat === 0);
    }, ms);
    return () => window.clearInterval(id);
  }, [metroOn, metroBpm, metroBeats]);

  // 60-second Sprint Timer (Step 10)
  useEffect(() => {
    if (!sprintMode || !quizActive) return;
    if (sprintLeftSec <= 0) {
      setQuizActive(false);
      setSprintMode(false);
      const prevBest = progressMap['read-sprint-best'] ?? 0;
      if (sprintScore > prevBest) {
        onUpdateStepProgress('read-sprint-best', sprintScore);
      }
      if (sprintScore >= 10) {
        onUpdateStepProgress('read-10-quiz', 1);
      }
      return;
    }
    const t = window.setTimeout(() => setSprintLeftSec((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [sprintMode, quizActive, sprintLeftSec, sprintScore]);

  // Cleanup demo timers on unmount
  useEffect(() => {
    return () => {
      demoTimersRef.current.forEach((id) => window.clearTimeout(id));
      onSetSightTarget(null);
    };
  }, []);

  // Sync blue 3D keyboard hint target
  useEffect(() => {
    if (currentLesson.kind === 'quiz') {
      onSetSightTarget(quizActive && show3DHint ? quizTargetMidi : null);
    } else if (currentLesson.kind === 'ear') {
      onSetSightTarget(null);
    } else {
      onSetSightTarget(currentDrillTarget !== null && show3DHint ? currentDrillTarget : null);
    }
    return () => onSetSightTarget(null);
  }, [currentLesson.kind, quizActive, show3DHint, quizTargetMidi, currentDrillTarget]);

  // Handle user playing keys during Guided Steps (1–8), Ear Training (9), or Quiz (10)
  useEffect(() => {
    if (userPlayedMidis.length === 0) {
      lastCheckedRef.current = null;
      return;
    }
    const played = userPlayedMidis[0];
    if (lastCheckedRef.current === played) return;

    if (currentLesson.kind === 'guided' || currentLesson.kind === 'durations') {
      if (!isDrilling || currentDrillTarget === null) return;
      lastCheckedRef.current = played;
      if (played === currentDrillTarget) {
        setCoachHint(null);
        onUpdateStepProgress(currentLesson.id, drillStep + 1);
      } else {
        const playedKey = SA11_KEYS.find((k) => k.midi === played);
        const targetKey = SA11_KEYS.find((k) => k.midi === currentDrillTarget);
        if (playedKey && targetKey) {
          const diff = currentDrillTarget - played;
          const dir = diff > 0 ? 'SAĞA (daha ince)' : 'SOLA (daha kalın)';
          setCoachHint(
            `Bastığın: ${playedKey.solfege} (${playedKey.note}) → Hedef: ${targetKey.solfege} (${targetKey.note}) — ${Math.abs(diff)} yarım ses ${dir} git`
          );
        }
      }
      return;
    }

    // Step 9 (Ear Training) & Step 10 (Quiz)
    if (!quizActive) return;
    lastCheckedRef.current = played;
    if (played === quizTargetMidi) {
      setQuizFeedback('ok');
      setCoachHint(null);
      setCorrectCount((c) => c + 1);
      if (sprintMode) setSprintScore((sc) => sc + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        if (currentLesson.kind === 'ear' && next >= 5) onUpdateStepProgress('read-9-ear-training', 1);
        if (currentLesson.kind === 'quiz' && next >= 5) onUpdateStepProgress('read-10-quiz', 1);
        return next;
      });
      const pool = QUIZ_POOLS[level].midis;
      window.setTimeout(() => {
        const nextNote = pickNextRandom(pool, quizTargetMidi);
        setQuizTargetMidi(nextNote);
        setQuizFeedback('idle');
        if (currentLesson.kind === 'ear') {
          audioEngine.playShortNote(nextNote, selectedTone, 520);
        }
      }, 420);
    } else {
      setQuizFeedback('wrong');
      setWrongCount((w) => w + 1);
      setStreak(0);
      const playedKey = SA11_KEYS.find((k) => k.midi === played);
      if (playedKey) {
        const dir = quizTargetMidi > played ? 'daha İNCE (sağa)' : 'daha KALIN (sola)';
        setCoachHint(`Bastığın: ${playedKey.solfege} (${playedKey.note}) — hedef nota ${dir}`);
      }
    }
  }, [userPlayedMidis, isDrilling, currentDrillTarget, currentLesson, drillStep, quizActive, quizTargetMidi, level, sprintMode, selectedTone]);

  const completedSteps = useMemo(
    () =>
      READING_COURSE.filter((l) =>
        l.kind === 'quiz' || l.kind === 'ear'
          ? (progressMap[l.id] ?? 0) >= 1
          : (progressMap[l.id] ?? 0) >= l.midis.length
      ).length,
    [progressMap]
  );

  const stopDemo = () => {
    demoTimersRef.current.forEach((id) => window.clearTimeout(id));
    demoTimersRef.current = [];
    onPreviewNote(null);
  };

  const playNoteWithVisual = (midi: number, durationMs = 420) => {
    audioEngine.playShortNote(midi, selectedTone, durationMs);
    onPreviewNote(midi);
    const id = window.setTimeout(() => onPreviewNote(null), durationMs);
    demoTimersRef.current.push(id);
  };

  const playLessonDemo = (midis: number[]) => {
    stopDemo();
    const stepMs = Math.round((60 / metroBpm) * 1000 * 0.65);
    midis.forEach((m, i) => {
      const id = window.setTimeout(() => playNoteWithVisual(m, Math.max(200, stepMs - 60)), i * stepMs);
      demoTimersRef.current.push(id);
    });
  };

  const selectStep = (step: ReadingLesson) => {
    stopDemo();
    setSelectedStepId(step.id);
    setIsDrilling(false);
    setQuizActive(false);
    setSprintMode(false);
    setQuizFeedback('idle');
    setCoachHint(null);
    if (step.id === 'read-8-sight-etude') {
      setShowNames(false);
      setShow3DHint(false);
    }
  };

  const curIdx = READING_COURSE.findIndex((l) => l.id === currentLesson.id);
  const nextLesson = curIdx >= 0 && curIdx + 1 < READING_COURSE.length ? READING_COURSE[curIdx + 1] : null;
  const accuracy = correctCount + wrongCount > 0 ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 100;
  const quizTargetKey = SA11_KEYS.find((k) => k.midi === quizTargetMidi);
  const bestSprintRecord = progressMap['read-sprint-best'] ?? 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Built-in Study Metronome Bar */}
      <div
        className="card"
        style={{
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${metroOn ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => setMetroOn((v) => !v)}
          >
            {metroOn ? <><Square size={12} /> Metronomu Durdur</> : <><Clock size={13} /> Metronom Aç</>}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--muted)' }}>Hız:</span>
            <input
              type="range"
              min={50}
              max={140}
              step={2}
              value={metroBpm}
              style={{ width: 95 }}
              onChange={(e) => setMetroBpm(Number(e.target.value))}
            />
            <span className="chip mono">{metroBpm} BPM</span>
          </div>

          <div style={{ display: 'flex', gap: 4 }}>
            <button
              className={`btn btn-sm ${metroBeats === 4 ? 'btn-primary' : ''}`}
              style={{ padding: '3px 8px' }}
              onClick={() => setMetroBeats(4)}
            >
              4/4
            </button>
            <button
              className={`btn btn-sm ${metroBeats === 3 ? 'btn-primary' : ''}`}
              style={{ padding: '3px 8px' }}
              onClick={() => setMetroBeats(3)}
            >
              3/4 Vals
            </button>
          </div>
        </div>

        {/* Visual Metronome Beat Dots */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 12, color: 'var(--muted)' }}>Vuruş:</span>
          {Array.from({ length: metroBeats }).map((_, i) => (
            <span
              key={i}
              style={{
                width: i === 0 ? 12 : 10,
                height: i === 0 ? 12 : 10,
                borderRadius: '50%',
                background:
                  currentBeat === i
                    ? i === 0
                      ? 'var(--danger)'
                      : 'var(--accent)'
                    : 'rgba(55,53,47,0.16)',
                transition: 'background 0.06s ease',
              }}
            />
          ))}
        </div>
      </div>

      <div className="grid-asymmetric">
        {/* Left Column: 10-Step Self-Study Reading Course Roadmap */}
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10, height: 'fit-content' }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title">Nota Okuma Kursu (10 Adım)</span>
            <span className="chip ok mono">{completedSteps}/{READING_COURSE.length}</span>
          </div>

          <div style={{ width: '100%', height: 7, borderRadius: 99, background: '#eae9e5', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.round((completedSteps / READING_COURSE.length) * 100)}%`,
                height: '100%',
                background: 'var(--ok)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 540, overflowY: 'auto', paddingRight: 2 }}>
            {READING_COURSE.map((step) => {
              const isSel = step.id === currentLesson.id;
              const p = progressMap[step.id] ?? 0;
              const isDone = step.kind === 'quiz' || step.kind === 'ear' ? p >= 1 : p >= step.midis.length;
              return (
                <div
                  key={step.id}
                  onClick={() => selectStep(step)}
                  style={{
                    padding: '9px 11px',
                    borderRadius: 8,
                    border: `1px solid ${isSel ? 'var(--accent)' : 'var(--border)'}`,
                    background: isSel ? 'var(--active-bg)' : '#fff',
                    cursor: 'pointer',
                    transition: 'all 0.14s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <span className="chip" style={{ fontSize: 10.5 }}>{step.badge}</span>
                    {isDone ? (
                      <span className="chip ok mono">✓ Tamam</span>
                    ) : p > 0 && step.kind !== 'quiz' && step.kind !== 'ear' ? (
                      <span className="chip accent mono">{p}/{step.midis.length}</span>
                    ) : null}
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--text-h)' }}>{step.title}</div>
                  <div style={{ fontSize: 11.6, color: 'var(--muted)' }}>{step.subtitle}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Step Content */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 5 }}>
              <span className="chip accent">Adım {currentLesson.stepNo} / {READING_COURSE.length}</span>
              <span className="chip">{currentLesson.badge}</span>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-h)' }}>{currentLesson.title}</h2>
            <p style={{ color: 'var(--muted)', marginTop: 4 }}>{currentLesson.intro}</p>
          </div>

          <div style={{ background: 'var(--side)', borderRadius: 10, padding: 14, border: '1px solid var(--border)' }}>
            <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 7, color: 'var(--text-h)' }}>
              Bu Adımda Öğreneceklerin
            </div>
            <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13.2 }}>
              {currentLesson.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          {/* Step 7 Extra: Interactive Note Durations Table */}
          {currentLesson.kind === 'durations' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: 8 }}>
              {NOTE_DURATIONS.map((item) => (
                <div
                  key={item.name}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    padding: '9px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: 'var(--panel)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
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
                        fontSize: 21,
                        color: 'var(--accent)',
                        flexShrink: 0,
                      }}
                    >
                      {item.symbol}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 12.8, color: 'var(--text-h)' }}>{item.name}</div>
                      <div className="mono" style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600 }}>{item.beats}</div>
                      <div style={{ fontSize: 11.2, color: 'var(--muted)' }}>{item.desc}</div>
                    </div>
                  </div>
                  {item.durationMs > 0 && (
                    <button className="btn btn-sm" onClick={() => playNoteWithVisual(60, item.durationMs)} title="Dinle">
                      <Play size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Guided Steps (1–8) */}
          {(currentLesson.kind === 'guided' || currentLesson.kind === 'durations') && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-h)' }}>Porte Üzerinde Uygulama</div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{currentLesson.drillTitle}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button className="btn btn-sm" onClick={() => setShowNames((v) => !v)}>
                    {showNames ? <Eye size={13} /> : <EyeOff size={13} />}
                    {showNames ? 'Adlar Açık' : 'Adlar Gizli'}
                  </button>
                  <button className="btn btn-sm" onClick={() => setShow3DHint((v) => !v)}>
                    {show3DHint ? '3D İpucu Açık' : '3D İpucu Kapalı'}
                  </button>
                  <button className="btn btn-sm" onClick={() => playLessonDemo(currentLesson.midis)}>
                    <Play size={13} /> Dinle
                  </button>
                  <button
                    className={`btn btn-sm ${isDrilling ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => {
                      setCoachHint(null);
                      if (drillFinished) onUpdateStepProgress(currentLesson.id, 0);
                      setIsDrilling((v) => !v);
                    }}
                  >
                    <Sparkles size={13} />
                    {isDrilling
                      ? 'Durdur'
                      : drillStep > 0 && !drillFinished
                      ? `Devam Et (${drillStep}/${currentLesson.midis.length})`
                      : 'Klavyede Uygula'}
                  </button>
                </div>
              </div>

              <MusicStaffSVG
                midiSequence={currentLesson.midis}
                currentIndex={isDrilling && !drillFinished ? drillStep : -1}
                completedCount={drillStep}
                livePlayedMidi={userPlayedMidis[0] ?? null}
                showNoteNames={showNames}
                onNoteClick={(midi) => playNoteWithVisual(midi)}
              />

              {coachHint && (
                <div
                  style={{
                    marginTop: 10,
                    padding: '8px 12px',
                    borderRadius: 8,
                    background: 'var(--danger-soft)',
                    color: 'var(--danger)',
                    fontSize: 12.8,
                    fontWeight: 600,
                  }}
                >
                  🎯 {coachHint}
                </div>
              )}

              <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)' }}>
                💡 Dizekteki herhangi bir notaya tıklayarak sesini duyabilir ve 3D Casio SA-11’deki yerini görebilirsiniz.
              </div>

              {drillFinished && (
                <div
                  style={{
                    marginTop: 12,
                    padding: '10px 14px',
                    borderRadius: 8,
                    background: 'var(--ok-soft)',
                    color: 'var(--ok)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 8,
                    fontWeight: 600,
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2 size={16} /> Tebrikler! Adım {currentLesson.stepNo} başarıyla tamamlandı.
                  </span>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-sm"
                      onClick={() => {
                        onUpdateStepProgress(currentLesson.id, 0);
                        setIsDrilling(true);
                      }}
                    >
                      <RotateCcw size={12} /> Tekrar Et
                    </button>
                    {nextLesson && (
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => {
                          selectStep(nextLesson);
                          if (nextLesson.kind === 'guided' || nextLesson.kind === 'durations') {
                            setIsDrilling(true);
                          } else {
                            setQuizActive(true);
                          }
                        }}
                      >
                        Sonraki Adım: {nextLesson.stepNo}. Adım →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 9: Ear Training (Kulak Eğitimi) */}
          {currentLesson.kind === 'ear' && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <select
                    className="select"
                    style={{ width: 245 }}
                    value={level}
                    onChange={(e) => {
                      const nextLv = e.target.value as QuizLevel;
                      setLevel(nextLv);
                      setQuizTargetMidi(pickNextRandom(QUIZ_POOLS[nextLv].midis, null));
                      setQuizFeedback('idle');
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
                        const first = pickNextRandom(QUIZ_POOLS[level].midis, null);
                        setQuizTargetMidi(first);
                        setQuizFeedback('idle');
                        setCoachHint(null);
                        audioEngine.playShortNote(first, selectedTone, 550);
                      }
                      setQuizActive(!quizActive);
                    }}
                  >
                    <Ear size={13} /> {quizActive ? 'Durdur' : 'Kulak Pratiğini Başlat'}
                  </button>

                  <button
                    className="btn btn-sm"
                    onClick={() => playNoteWithVisual(60, 480)}
                    title="Orta Do (C4) referans sesini çal"
                  >
                    Referans Do (C4)
                  </button>

                  <button
                    className="btn btn-sm btn-ok"
                    onClick={() => audioEngine.playShortNote(quizTargetMidi, selectedTone, 550)}
                  >
                    <Volume2 size={13} /> Gizli Notayı Çal
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="chip ok mono"><Flame size={13} /> Seri: {streak}</span>
                  <span className="chip mono">Doğruluk: %{accuracy}</span>
                </div>
              </div>

              {quizFeedback === 'ok' ? (
                <MusicStaffSVG
                  midiSequence={[quizTargetMidi]}
                  currentIndex={0}
                  completedCount={1}
                  showNoteNames={true}
                />
              ) : (
                <div
                  style={{
                    height: 120,
                    borderRadius: 10,
                    border: '1px dashed var(--border-strong)',
                    background: 'var(--panel)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    color: 'var(--muted)',
                  }}
                >
                  <Ear size={24} color="var(--accent)" />
                  <div style={{ fontWeight: 650, color: 'var(--text-h)' }}>
                    {quizActive ? 'Gizli notayı dinleyin ve klavyeden doğru tuşa basın!' : 'Başlamak için "Kulak Pratiğini Başlat" butonuna tıklayın'}
                  </div>
                </div>
              )}

              {coachHint && (
                <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 8, background: 'var(--danger-soft)', color: 'var(--danger)', fontSize: 12.8, fontWeight: 600 }}>
                  🎧 {coachHint}
                </div>
              )}
              {quizFeedback === 'ok' && (
                <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 8, background: 'var(--ok-soft)', color: 'var(--ok)', fontSize: 13, fontWeight: 700 }}>
                  ✓ Harika kulak! Doğru nota: {quizTargetKey?.solfege} ({quizTargetKey?.note})
                </div>
              )}
            </div>
          )}

          {/* Step 10: Live Sight-Reading Quiz + 60-Second Sprint */}
          {currentLesson.kind === 'quiz' && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
                  <select
                    className="select"
                    style={{ width: 245 }}
                    value={level}
                    onChange={(e) => {
                      const nextLv = e.target.value as QuizLevel;
                      setLevel(nextLv);
                      setQuizTargetMidi(pickNextRandom(QUIZ_POOLS[nextLv].midis, null));
                      setQuizFeedback('idle');
                    }}
                  >
                    {(Object.keys(QUIZ_POOLS) as QuizLevel[]).map((k) => (
                      <option key={k} value={k}>{QUIZ_POOLS[k].label}</option>
                    ))}
                  </select>

                  <button
                    className={`btn btn-sm ${quizActive && !sprintMode ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => {
                      setSprintMode(false);
                      if (!quizActive) {
                        setQuizTargetMidi(pickNextRandom(QUIZ_POOLS[level].midis, null));
                        setQuizFeedback('idle');
                        setCoachHint(null);
                      }
                      setQuizActive(!quizActive);
                    }}
                  >
                    {quizActive && !sprintMode ? 'Durdur' : 'Süresiz Pratik'}
                  </button>

                  <button
                    className={`btn btn-sm ${sprintMode ? 'btn-danger' : 'btn-ok'}`}
                    onClick={() => {
                      if (sprintMode) {
                        setSprintMode(false);
                        setQuizActive(false);
                      } else {
                        setSprintScore(0);
                        setSprintLeftSec(60);
                        setSprintMode(true);
                        setQuizActive(true);
                        setShow3DHint(false);
                        setQuizTargetMidi(pickNextRandom(QUIZ_POOLS[level].midis, null));
                        setQuizFeedback('idle');
                        setCoachHint(null);
                      }
                    }}
                  >
                    <Timer size={13} /> {sprintMode ? `${sprintLeftSec} sn (${sprintScore} Puan)` : '60 sn Hız Testi'}
                  </button>

                  <button
                    className={`btn btn-sm ${show3DHint ? 'btn-ok' : ''}`}
                    onClick={() => setShow3DHint((h) => !h)}
                  >
                    {show3DHint ? <Eye size={13} /> : <EyeOff size={13} />}
                    {show3DHint ? 'İpucu Açık' : 'İpucu Kapalı'}
                  </button>

                  <button
                    className="btn btn-sm"
                    onClick={() => {
                      setQuizTargetMidi(pickNextRandom(QUIZ_POOLS[level].midis, quizTargetMidi));
                      setQuizFeedback('idle');
                    }}
                  >
                    <RefreshCw size={13} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <span className="chip ok mono"><Flame size={13} /> Seri: {streak} (Rekor: {bestStreak})</span>
                  <span className="chip accent mono">60sn Rekor: {bestSprintRecord}</span>
                  <span className="chip mono">Doğruluk: %{accuracy}</span>
                </div>
              </div>

              <MusicStaffSVG
                midiSequence={[quizTargetMidi]}
                currentIndex={0}
                completedCount={quizFeedback === 'ok' ? 1 : 0}
                livePlayedMidi={userPlayedMidis[0] ?? null}
                showNoteNames={show3DHint || quizFeedback === 'ok'}
                onNoteClick={(m) => playNoteWithVisual(m)}
              />

              {coachHint && (
                <div style={{ marginTop: 10, padding: '8px 12px', borderRadius: 8, background: 'var(--danger-soft)', color: 'var(--danger)', fontSize: 12.8, fontWeight: 600 }}>
                  🎯 {coachHint}
                </div>
              )}

              <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{QUIZ_POOLS[level].desc}</span>
                {quizFeedback === 'ok' && (
                  <span className="chip ok" style={{ fontWeight: 700 }}>
                    <CheckCircle2 size={14} /> Doğru! {quizTargetKey?.note} ({quizTargetKey?.solfege})
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
