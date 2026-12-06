// Sıfırdan Nota Okuma Akademisi (10 Aşamalı Kılavuzlu Kurs + Canlı Metronom + 4-Notalık Ölçü Deşifresi + Kulak Eğitimi)

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SA11_KEYS, SA11_TONES } from '../data/sa11Data';
import { audioEngine } from '../audio/audioEngine';
import { MusicStaffSVG } from './MusicStaffSVG';
import {
  CheckCircle2,
  Ear,
  Eye,
  EyeOff,
  Flame,
  Gauge,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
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
  durations?: Array<4 | 2 | 1 | 0.5>;
  kind: 'basics' | 'guided' | 'durations' | 'measure' | 'quiz';
  visualCards?: Array<{ big: string; title: string; sub: string; midi?: number }>;
}

const READING_COURSE: ReadingLesson[] = [
  // === BÖLÜM 0: HİÇ MÜZİK BİLGİSİ OLMAYANLAR İÇİN TEMEL GİRİŞ (ADIM 1–4) ===
  {
    id: 'read-0-1-low-high',
    stepNo: 1,
    title: '1. Klavyeyi Tanıyalım: Kalın ve İnce Sesler',
    subtitle: 'Hiç müzik bilmeden ilk adım — sol kalın, sağ ince',
    badge: 'Sıfırdan Başla',
    intro:
      'Müzik aslında sadece seslerin kalınlıktan inceliğe doğru sıralanmasıdır. Klavyenize baktığınızda sol tarafa gittikçe sesler kalınlaşır (kalın erkek sesi gibi), sağ tarafa gittikçe incelir (kuş sesi gibi).',
    rules: [
      'Beyaz tuşlar müziğin 7 ana sesidir; siyah tuşlar ise onların arasındaki ara seslerdir.',
      'Casio SA-11 üzerinde toplam 32 tuş (19 beyaz + 13 siyah) bulunur.',
      'Şimdi hiç acele etmeden soldan sağa doğru 4 tuşa basıp seslerin nasıl inceldiğini kulaklarınızla duyun!',
    ],
    drillTitle: 'En soldaki kalın sesten en sağdaki ince sese doğru 4 tuşa basın:',
    midis: [53, 60, 72, 84],
    kind: 'basics',
    visualCards: [
      { big: '⬅️', title: 'Sol Taraf = Kalın (Bas)', sub: 'En sol tuş: Fa3 (174 Hz)', midi: 53 },
      { big: '🎯', title: 'Orta Bölge = Konuşma Sesi', sub: 'Orta Do: C4 (261 Hz)', midi: 60 },
      { big: '✨', title: 'Orta-Üst = Melodi Bölgesi', sub: 'İnce Do: C5 (523 Hz)', midi: 72 },
      { big: '➡️', title: 'Sağ Taraf = İnce (Tiz)', sub: 'En sağ tuş: Do6 (1046 Hz)', midi: 84 },
    ],
  },
  {
    id: 'read-0-2-black-groups',
    stepNo: 2,
    title: '2. Siyah Tuşların Sırrı: Do ve Fa’yı Gözün Kapalı Bul!',
    subtitle: '2’li ve 3’lü siyah tuş gruplarıyla klavyede kaybolmama',
    badge: 'Altın Kural',
    intro:
      'Klavyedeki tüm beyaz tuşlar birbirinin aynısı görünür ama yerlerini bulmak çok kolaydır! Yukarıdaki siyah tuşlara bakın: hep "2 siyah – boşluk – 3 siyah" şeklinde gruplanmıştır.',
    rules: [
      'ALTIN KURAL 1: 2’li siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş her zaman DO (C) notasıdır.',
      'ALTIN KURAL 2: 3’lü siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş her zaman FA (F) notasıdır.',
      'Bu iki kuralı bildiğinizde hangi piyanoya oturursanız oturun saniyesinde tüm notaları bulursunuz!',
    ],
    drillTitle: 'Klavyenizdeki 3 tane DO (2’li siyahın solu) ve 3 tane FA (3’lü siyahın solu) tuşunu bulun:',
    midis: [60, 72, 84, 53, 65, 77],
    kind: 'basics',
    visualCards: [
      { big: '▪▪', title: '2’li Siyahın Solu = DO', sub: 'Soldan 5. beyaz tuş (Orta Do)', midi: 60 },
      { big: '▪▪▪', title: '3’lü Siyahın Solu = FA', sub: 'SA-11’in en solundaki ilk tuş!', midi: 53 },
    ],
  },
  {
    id: 'read-0-3-seven-notes',
    stepNo: 3,
    title: '3. Müziğin 7 Notalık Alfabesi (Do–Re–Mi = C–D–E)',
    subtitle: 'Sadece 7 isim var — sonra hep başa döner!',
    badge: '7 Nota',
    intro:
      'Müzikte sonsuz tane nota adı yoktur; yalnızca 7 tane temel isim vardır: Do – Re – Mi – Fa – Sol – La – Si. Si’den sonra tekrar Do’ya döner. Uluslararası gösterimde bu 7 nota harflerle de yazılır (Do=C, Re=D, Mi=E...).',
    rules: [
      'Sırayı ezberleyin: Do (C) → Re (D) → Mi (E) → Fa (F) → Sol (G) → La (A) → Si (B).',
      'Aşağıdaki kartlara tıklayarak her notanın sesini duyun ve 3D klavyedeki yerini izleyin.',
      'Ardından "Klavyede Uygula" diyerek 7 notayı sırayla çalın!',
    ],
    drillTitle: 'Orta Do’dan başlayarak 7 temel notayı sırayla çalın (Do → Si → İnce Do):',
    midis: [60, 62, 64, 65, 67, 69, 71, 72],
    kind: 'basics',
    visualCards: [
      { big: 'Do', title: 'Harf: C', sub: '2’li siyahın solu', midi: 60 },
      { big: 'Re', title: 'Harf: D', sub: '2’li siyahın ortası', midi: 62 },
      { big: 'Mi', title: 'Harf: E', sub: '2’li siyahın sağı', midi: 64 },
      { big: 'Fa', title: 'Harf: F', sub: '3’lü siyahın solu', midi: 65 },
      { big: 'Sol', title: 'Harf: G', sub: '3’lü siyahın 1. arası', midi: 67 },
      { big: 'La', title: 'Harf: A', sub: '3’lü siyahın 2. arası', midi: 69 },
      { big: 'Si', title: 'Harf: B', sub: '3’lü siyahın sağı', midi: 71 },
    ],
  },
  {
    id: 'read-0-4-fingers',
    stepNo: 4,
    title: '4. El Duruşu & Parmak Numaraları (1–2–3–4–5)',
    subtitle: 'Sağ elinizi klavyeye nasıl yerleştirirsiniz?',
    badge: 'El Tekniği',
    intro:
      'Piyano çalarken tek parmakla basmak yerine 5 parmağımızı birden kullanırız. Parmaklarınız avucunuzda küçük bir top tutuyormuş gibi hafif kıvrık ve rahat olmalıdır.',
    rules: [
      '1 = Başparmak (Do) · 2 = İşaret (Re) · 3 = Orta (Mi) · 4 = Yüzük (Fa) · 5 = Serçe (Sol).',
      'Sağ elinizi Do–Re–Mi–Fa–Sol tuşlarının üzerine koyun; bileğiniz düz ve rahat olsun.',
      'Şimdi elinizi hiç kaydırmadan 1’den 5’e çıkıp geri inin — ilk piyano egzersiziniz!',
    ],
    drillTitle: '5 parmak yürüyüşü (1–2–3–4–5–4–3–2–1):',
    midis: [60, 62, 64, 65, 67, 65, 64, 62, 60],
    kind: 'basics',
    visualCards: [
      { big: '1', title: 'Başparmak', sub: 'Do (C4)', midi: 60 },
      { big: '2', title: 'İşaret Parmağı', sub: 'Re (D4)', midi: 62 },
      { big: '3', title: 'Orta Parmak', sub: 'Mi (E4)', midi: 64 },
      { big: '4', title: 'Yüzük Parmağı', sub: 'Fa (F4)', midi: 65 },
      { big: '5', title: 'Serçe Parmak', sub: 'Sol (G4)', midi: 67 },
    ],
  },

  // === BÖLÜM 1: PORTE (DİZEK) & NOTA OKUMAYA GİRİŞ (ADIM 5–14) ===
  {
    id: 'read-1-staff-clef',
    stepNo: 5,
    title: '5. Porte (Dizek) & Sol Anahtarı',
    subtitle: '5 çizgi, 4 aralık ve Sol (G4) referans çizgisi',
    badge: 'Porteye Giriş',
    intro:
      'Artık klavyeyi ve 7 notayı tanıyorsunuz! Şimdi bu notaların kağıda (dizeğe) nasıl yazıldığını öğrenelim. Müzik notaları 5 yatay çizgi ve 4 aralıktan oluşan "Porte (Dizek)" üzerine yazılır. En soldaki Sol Anahtarı (𝄞) kıvrımına alttan 2. çizgiden başlar ve o çizgiye adını verir: SOL (G4).',
    rules: [
      'Çizgiler ve aralıklar her zaman AŞAĞIDAN YUKARIYA doğru sayılır (1. çizgi en alttaki çizgidir).',
      'Nota yukarı çıktıkça ses incelir (klavyede sağa), aşağı indikçe kalınlaşır (klavyede sola).',
      '2. çizgi üzerindeki nota her zaman SOL (G4) notasıdır — diğer tüm notaları buradan sayarak bulabilirsiniz.',
    ],
    drillTitle: '2. çizgideki Sol (G4) ve komşuları Fa–Sol–La notalarını klavyede basın:',
    midis: [67, 67, 65, 67, 69, 67],
    kind: 'guided',
  },
  {
    id: 'read-2-lines',
    stepNo: 6,
    title: '6. Çizgideki Notalar (Mi – Sol – Si – Re – Fa)',
    subtitle: '5 yatay çizginin tam üzerine oturan notaları tanıma',
    badge: '5 Çizgi',
    intro:
      'Çizginin tam ortasından geçtiği notalara "çizgi notaları" denir. Sol anahtarında alttan üste sırasıyla: Mi – Sol – Si – Re – Fa.',
    rules: [
      '1. Çizgi: Mi4 (E4) · 2. Çizgi: Sol4 (G4) · 3. Çizgi: Si4 (B4).',
      '4. Çizgi: Re5 (D5) · 5. Çizgi: Fa5 (F5).',
      'Önce "Adlar Açık" iken bir tur çalın, ardından "Adlar Gizli" yapıp sadece çizgilere bakarak çalın!',
    ],
    drillTitle: 'Alttan üste 5 çizgi notasını çıkıp tekrar inin:',
    midis: [64, 67, 71, 74, 77, 74, 71, 67, 64],
    kind: 'guided',
  },
  {
    id: 'read-3-spaces',
    stepNo: 7,
    title: '7. Aralıktaki Notalar (Fa – La – Do – Mi)',
    subtitle: 'Çizgiler arasındaki 4 boşluk (F–A–C–E kuralı)',
    badge: '4 Aralık',
    intro:
      'İki çizginin tam arasındaki boşluğa oturan notalara "aralık notaları" denir. İngilizce harf karşılıkları alttan üste F–A–C–E (Face / Yüz) kelimesini oluşturur — ezberlemesi çok kolaydır!',
    rules: [
      '1. Aralık: Fa4 (F) · 2. Aralık: La4 (A) · 3. Aralık: Do5 (C) · 4. Aralık: Mi5 (E).',
      'Çizgi ve aralık notaları merdiven gibi bir çizgi–bir aralık sırasıyla ilerler.',
    ],
    drillTitle: '4 aralık notasını (Fa–La–Do–Mi) sırayla çıkıp inin:',
    midis: [65, 69, 72, 76, 72, 69, 65],
    kind: 'guided',
  },
  {
    id: 'read-4-scale-step',
    stepNo: 8,
    title: '8. Çizgi + Aralık Merdiveni (Do4 → Do5)',
    subtitle: 'Tüm doğal notaları kesintisiz dizekte takip etme',
    badge: 'Merdiven',
    intro:
      'Şimdi çizgi ve aralık notalarını birleştiriyoruz! Portede nota bir basamak yukarı çıktığında (çizgi → aralık veya aralık → çizgi) klavyede hemen sağdaki beyaz tuşa basarsınız.',
    rules: [
      'Çizgi → Aralık → Çizgi → Aralık = Klavyede yan yana beyaz tuşlar!',
      'Bu adımı "Adlar Gizli" modunda takılmadan çalabildiğinizde 1 oktavı akıcı okuyorsunuz demektir.',
    ],
    drillTitle: 'Do4’ten Do5’e çıkıp geri inin:',
    midis: [60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62, 60],
    kind: 'guided',
  },
  {
    id: 'read-5-ledgers',
    stepNo: 9,
    title: '9. Ek Çizgiler & Orta Do (C4)',
    subtitle: 'Dizeğin altına ve üstüne taşan notaları okuma',
    badge: 'Ek Çizgiler',
    intro:
      'Dizekteki 5 çizgiye sığmayan daha kalın veya daha ince notalar için kısa yatay çizgiler (ek çizgi) eklenir. En ünlü ek çizgili nota, 1. çizginin altında kendi çizgisiyle duran Orta Do (C4) notasıdır.',
    rules: [
      'Orta Do (C4): 1. çizginin altında 1 kısa ek çizgi üzerinde oturur.',
      'Kalın La3 (A3): 2 alt ek çizgide · Kalın Fa3 (F3): SA-11’in en sol tuşu (3 alt ek çizgi).',
      'Üst ek çizgide La5 (A5) ve iki üst ek çizgide İnce Do6 (C6) bulunur.',
    ],
    drillTitle: 'Orta Do, Re4, kalın La3–Fa3 ve üst ek çizgi notalarını okuyup basın:',
    midis: [60, 62, 60, 57, 53, 60, 81, 84],
    kind: 'guided',
  },
  {
    id: 'read-6-accidentals',
    stepNo: 10,
    title: '10. Diyez (♯) & Siyah Tuş Okuma',
    subtitle: 'Portede ♯ işareti görünce sağdaki siyah tuşa basma',
    badge: 'Siyah Tuşlar',
    intro:
      'Bir notanın solunda Diyez (♯) işareti gördüğünüzde, o notanın normal beyaz tuşuna değil, hemen sağındaki yarım ses ince siyah tuşa basarsınız.',
    rules: [
      'Do♯ (C♯): Do’nun hemen sağındaki siyah tuş · Fa♯ (F♯): Fa’nın hemen sağındaki siyah tuş.',
      'Klasik şarkılarda (Für Elise, Türk Marşı, Harry Potter) en sık D♯, F♯, G♯ ve C♯ kullanılır.',
    ],
    drillTitle: 'Doğal nota ve hemen ardından diyezini okuyarak basın:',
    midis: [60, 61, 62, 63, 65, 66, 67, 68, 69, 70],
    kind: 'guided',
  },
  {
    id: 'read-7-intervals',
    stepNo: 11,
    title: '11. Aralık (Interval) Okuma — Adım mı, Sıçrama mı?',
    subtitle: 'Profesyoneller gibi şekil ve mesafe görerek hızlı okuma',
    badge: 'Hızlı Okuma',
    intro:
      'Hızlı nota okuyan müzisyenler her notanın adını tek tek hecelemez; bir önceki notaya göre mesafeyi (aralığı) görür: çizgiden komşu çizgiye geçmek her zaman 1 tuş atlamak (3’lü) demektir!',
    rules: [
      '2’li (Adım): Çizgi → komşu aralık (klavyede yan tuş, örn. Do → Re).',
      '3’lü (Sıçrama): Çizgi → sonraki çizgi (klavyede 1 beyaz tuş atla, örn. Do → Mi).',
      '5’li (Tam Beşli): Do → Sol (arada 3 beyaz tuş) · 8’li (Oktav): Do4 → Do5.',
    ],
    drillTitle: 'Do4’ten 2’li, 3’lü, 4’lü, 5’li ve Oktav sıçramalarını porteden okuyun:',
    midis: [60, 62, 60, 64, 60, 65, 60, 67, 60, 72],
    kind: 'guided',
  },
  {
    id: 'read-8-durations',
    stepNo: 12,
    title: '12. Nota Süreleri, Vuruş & Canlı Metronom',
    subtitle: 'İçi boş/dolu nota başları, saplar, çengeller ve tempo',
    badge: 'Ritim & Süre',
    intro:
      'Portedeki yükseklik hangi tuşa basacağınızı, notanın şekli ise ne kadar süre tutacağınızı söyler. Aşağıdaki portede gerçek Birlik (içi boş), İkilik (içi boş saplı), Dörtlük (dolu) ve Sekizlik (çengelli) şekillerini görebilirsiniz!',
    rules: [
      'Birlik (𝅝) = 4 vuruş · İkilik (𝅗𝅥) = 2 vuruş · Dörtlük (♩) = 1 vuruş · Sekizlik (♪) = ½ vuruş.',
      'Üstteki Canlı Metronom’u 70–80 BPM açarak vuruşlarla uyumlu çalma alışkanlığı kazanın.',
    ],
    drillTitle: 'Farklı nota şekillerini (Birlik → İkilik → Dörtlük → Sekizlik) portede okuyup çalın:',
    midis: [60, 64, 67, 65, 64, 62, 60, 60],
    durations: [4, 2, 2, 1, 1, 0.5, 0.5, 4],
    kind: 'durations',
  },
  {
    id: 'read-9-measure',
    stepNo: 13,
    title: '13. 4-Notalık Ölçü Deşifresi (Gerçek Eser Pratiği)',
    subtitle: 'Her seferinde yeni 4 notalık müzik ölçüsü üretir — sonsuz pratik!',
    badge: 'Ölçü Deşifresi',
    intro:
      'Tek tek nota okumaktan gerçek parça okumaya geçiş adımı! Sistem size her seferinde 4 notalık yeni bir ölçü üretir; 4 notayı da doğru çaldığınızda otomatik olarak bir sonraki ölçü gelir.',
    rules: [
      'Gözünüz 1. notayı çalarken 2. notaya baksın (ileri okuma / look-ahead tekniği).',
      'İpucu kapalıyken arka arkaya 3 ölçü tamamladığınızda bu adım tamamlanmış sayılır!',
    ],
    drillTitle: '4 notalık canlı ölçüyü soldan sağa kesintisiz çalın:',
    midis: [60, 62, 64, 67],
    kind: 'measure',
  },
  {
    id: 'read-10-quiz',
    stepNo: 14,
    title: '14. Deşifre & Kulak Eğitimi Sınavı',
    subtitle: 'Gözle hızlı nota okuma + kulaktan duyarak nota bulma',
    badge: 'Final Sınavı',
    intro:
      'Hem görsel nota okuma hızınızı hem de müzik kulağınızı burada test edin! "Gözle Deşifre" modunda porteden okuyun, "Kulak Eğitimi" modunda ise sadece sesi duyarak doğru tuşu bulun.',
    rules: [
      'Gözle Deşifre: 4 seviye — 5 tuştan başlayıp diyezli tüm aralığa kadar.',
      'Kulak Eğitimi: Nota portede gizlenir, sadece sesi çalar; doğru tuşu bulduğunuzda portede açılır!',
    ],
    drillTitle: 'Canlı sınav:',
    midis: [60],
    kind: 'quiz',
  },
];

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
  { symbol: '𝅝', name: 'Birlik Nota', beats: '4 Vuruş', desc: 'İçi boş, sapsız (1–2–3–4).', durationMs: 1600 },
  { symbol: '𝅗𝅥', name: 'İkilik Nota', beats: '2 Vuruş', desc: 'İçi boş, saplı (1–2).', durationMs: 800 },
  { symbol: '♩', name: 'Dörtlük Nota', beats: '1 Vuruş', desc: 'İçi dolu, saplı (1 vuruş).', durationMs: 400 },
  { symbol: '♪', name: 'Sekizlik Nota', beats: '½ Vuruş', desc: 'İçi dolu, çengelli (hızlı).', durationMs: 200 },
  { symbol: '𝄽', name: 'Dörtlük Sus', beats: '1 Vuruş Es', desc: '1 vuruş sessiz bekleme.', durationMs: 0 },
];

function pickNextRandom(pool: number[], prev: number | null): number {
  const candidates = pool.length > 1 ? pool.filter((m) => m !== prev) : pool;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function generateMeasure(pool: number[]): number[] {
  const arr: number[] = [];
  let prev: number | null = null;
  for (let i = 0; i < 4; i++) {
    const n = pickNextRandom(pool, prev);
    arr.push(n);
    prev = n;
  }
  return arr;
}

function playMetronomeClick(accent: boolean) {
  const ctx = audioEngine.ensureContext();
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(accent ? 1200 : 820, now);
  g.gain.setValueAtTime(accent ? 0.24 : 0.14, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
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

  // Live Metronome state
  const [metroOn, setMetroOn] = useState(false);
  const [metroBpm, setMetroBpm] = useState(76);
  const [metroBeat, setMetroBeat] = useState(0);

  // Step 9: 4-Note Measure Sight-Reading state
  const [measureLevel, setMeasureLevel] = useState<QuizLevel>('level1');
  const [measureNotes, setMeasureNotes] = useState<number[]>(() => generateMeasure(QUIZ_POOLS.level1.midis));
  const [measureIdx, setMeasureIdx] = useState(0);
  const [measureActive, setMeasureActive] = useState(false);
  const [measuresDone, setMeasuresDone] = useState(0);

  // Step 10: Exam & Ear Training state
  const [examMode, setExamMode] = useState<'sight' | 'ear'>('sight');
  const [level, setLevel] = useState<QuizLevel>('level1');
  const [quizActive, setQuizActive] = useState(false);
  const [quizTargetMidi, setQuizTargetMidi] = useState<number>(60);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState<'idle' | 'ok' | 'wrong'>('idle');

  const lastCheckedRef = useRef<number | null>(null);
  const selectedTone = useMemo(
    () => SA11_TONES.find((t) => t.code === selectedToneCode) ?? SA11_TONES[0],
    [selectedToneCode]
  );

  const currentLesson = useMemo(
    () => READING_COURSE.find((l) => l.id === selectedStepId) ?? READING_COURSE[0],
    [selectedStepId]
  );

  // Live Metronome loop
  useEffect(() => {
    if (!metroOn) {
      setMetroBeat(0);
      return;
    }
    let beat = 0;
    playMetronomeClick(true);
    setMetroBeat(1);
    const ms = Math.round((60 / metroBpm) * 1000);
    const id = window.setInterval(() => {
      beat = (beat + 1) % 4;
      playMetronomeClick(beat === 0);
      setMetroBeat(beat + 1);
    }, ms);
    return () => window.clearInterval(id);
  }, [metroOn, metroBpm]);

  const isStepDrillKind =
    currentLesson.kind === 'basics' || currentLesson.kind === 'guided' || currentLesson.kind === 'durations';
  const drillStep = progressMap[currentLesson.id] ?? 0;
  const drillFinished = isStepDrillKind && drillStep >= currentLesson.midis.length;
  const currentDrillTarget =
    isDrilling && isStepDrillKind && drillStep < currentLesson.midis.length
      ? currentLesson.midis[drillStep]
      : null;

  // Sync blue 3D keyboard hint target
  useEffect(() => {
    if (currentLesson.kind === 'quiz') {
      // Never show 3D hint in Ear Training mode unless user explicitly wants hint
      onSetSightTarget(quizActive && show3DHint && examMode === 'sight' ? quizTargetMidi : null);
    } else if (currentLesson.kind === 'measure') {
      const mTarget = measureActive && measureIdx < measureNotes.length ? measureNotes[measureIdx] : null;
      onSetSightTarget(mTarget !== null && show3DHint ? mTarget : null);
    } else {
      onSetSightTarget(currentDrillTarget !== null && show3DHint ? currentDrillTarget : null);
    }
    return () => onSetSightTarget(null);
  }, [currentLesson.kind, quizActive, show3DHint, examMode, quizTargetMidi, measureActive, measureIdx, measureNotes, currentDrillTarget]);

  // Auto-play note sound when a new Ear Training target arrives
  useEffect(() => {
    if (currentLesson.kind === 'quiz' && quizActive && examMode === 'ear') {
      audioEngine.playShortNote(quizTargetMidi, selectedTone, 550);
    }
  }, [quizTargetMidi, quizActive, examMode, currentLesson.kind]);

  // Evaluate user's played keys across Guided (1–8), Measure (9), and Quiz/Ear (10)
  useEffect(() => {
    if (userPlayedMidis.length === 0) {
      lastCheckedRef.current = null;
      return;
    }
    const played = userPlayedMidis[0];
    if (lastCheckedRef.current === played) return;

    // Steps 1–12: Basics & Guided drills
    if (isStepDrillKind) {
      if (!isDrilling || currentDrillTarget === null) return;
      if (played === currentDrillTarget) {
        lastCheckedRef.current = played;
        onUpdateStepProgress(currentLesson.id, drillStep + 1);
      }
      return;
    }

    // Step 9: 4-Note Measure Sight-Reading
    if (currentLesson.kind === 'measure') {
      if (!measureActive || measureIdx >= measureNotes.length) return;
      if (played === measureNotes[measureIdx]) {
        lastCheckedRef.current = played;
        const nextIdx = measureIdx + 1;
        setMeasureIdx(nextIdx);
        if (nextIdx >= measureNotes.length) {
          const nextDone = measuresDone + 1;
          setMeasuresDone(nextDone);
          if (nextDone >= 3) onUpdateStepProgress('read-9-measure', 1);
          window.setTimeout(() => {
            setMeasureNotes(generateMeasure(QUIZ_POOLS[measureLevel].midis));
            setMeasureIdx(0);
          }, 380);
        }
      }
      return;
    }

    // Step 10: Quiz & Ear Training
    if (!quizActive) return;
    lastCheckedRef.current = played;
    if (played === quizTargetMidi) {
      setQuizFeedback('ok');
      setCorrectCount((c) => c + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((b) => Math.max(b, next));
        if (next >= 5) onUpdateStepProgress('read-10-quiz', 1);
        return next;
      });
      const pool = QUIZ_POOLS[level].midis;
      window.setTimeout(() => {
        setQuizTargetMidi((prev) => pickNextRandom(pool, prev));
        setQuizFeedback('idle');
      }, 420);
    } else {
      setQuizFeedback('wrong');
      setWrongCount((w) => w + 1);
      setStreak(0);
    }
  }, [
    userPlayedMidis,
    isDrilling,
    currentDrillTarget,
    currentLesson,
    drillStep,
    measureActive,
    measureIdx,
    measureNotes,
    measureLevel,
    measuresDone,
    quizActive,
    quizTargetMidi,
    level,
  ]);

  const completedSteps = useMemo(
    () =>
      READING_COURSE.filter((l) =>
        l.kind === 'quiz' || l.kind === 'measure'
          ? (progressMap[l.id] ?? 0) >= 1
          : (progressMap[l.id] ?? 0) >= l.midis.length
      ).length,
    [progressMap]
  );

  const playNoteWithVisual = (midi: number, durationMs = 420) => {
    audioEngine.playShortNote(midi, selectedTone, durationMs);
    onPreviewNote(midi);
    window.setTimeout(() => onPreviewNote(null), durationMs);
  };

  const playLessonDemo = (midis: number[], durs?: Array<4 | 2 | 1 | 0.5>) => {
    let accMs = 0;
    const beatMs = Math.round((60 / metroBpm) * 1000);
    midis.forEach((m, i) => {
      const noteDur = Math.round((durs?.[i] ?? 1) * beatMs * 0.85);
      const startAt = accMs;
      window.setTimeout(() => playNoteWithVisual(m, Math.max(150, noteDur)), startAt);
      accMs += Math.round((durs?.[i] ?? 1) * beatMs);
    });
  };

  const curIdx = READING_COURSE.findIndex((l) => l.id === currentLesson.id);
  const nextLesson = curIdx >= 0 && curIdx + 1 < READING_COURSE.length ? READING_COURSE[curIdx + 1] : null;
  const accuracy = correctCount + wrongCount > 0 ? Math.round((correctCount / (correctCount + wrongCount)) * 100) : 100;
  const quizTargetKey = SA11_KEYS.find((k) => k.midi === quizTargetMidi);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Compact Personal Practice Metronome Bar */}
      <div
        className="card"
        style={{
          padding: '10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${metroOn ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => setMetroOn((v) => !v)}
          >
            {metroOn ? <><Square size={12} /> Metronom Durdur</> : <><Gauge size={13} /> Metronom Başlat</>}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="range"
              min={50}
              max={140}
              step={2}
              value={metroBpm}
              onChange={(e) => setMetroBpm(Number(e.target.value))}
              style={{ width: 110 }}
            />
            <span className="chip mono">{metroBpm} BPM</span>
          </div>

          <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
            {[1, 2, 3, 4].map((b) => (
              <span
                key={b}
                className="mono"
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  border: '1px solid var(--border)',
                  background:
                    metroBeat === b ? (b === 1 ? 'var(--danger)' : 'var(--accent)') : 'var(--side)',
                  color: metroBeat === b ? '#fff' : 'var(--muted)',
                  transition: 'all 0.08s ease',
                }}
              >
                {b}
              </span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span className="chip ok mono">
            Kurs: {completedSteps}/{READING_COURSE.length} Adım (%{Math.round((completedSteps / READING_COURSE.length) * 100)})
          </span>
        </div>
      </div>

      <div className="grid-asymmetric">
        {/* Left Column: 10-Step Guided Reading Course Roadmap */}
        <div className="card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10, height: 'fit-content' }}>
          <div className="card-header" style={{ marginBottom: 0 }}>
            <span className="card-title">Sıfırdan Akademi ({READING_COURSE.length} Adım)</span>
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
              const isDone =
                step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
              return (
                <div
                  key={step.id}
                  onClick={() => {
                    setSelectedStepId(step.id);
                    setIsDrilling(false);
                    setMeasureActive(false);
                    setQuizActive(false);
                    setQuizFeedback('idle');
                  }}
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
                    ) : p > 0 && step.kind !== 'quiz' && step.kind !== 'measure' ? (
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

        {/* Right Column: Active Step Content, Live Staff & Practice */}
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
              Bu Adımda Bilmeniz Gerekenler
            </div>
            <ul style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 13.2 }}>
              {currentLesson.rules.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          {/* Steps 1–4 Extra: Friendly Zero-Knowledge Visual Cheat-Sheet Cards */}
          {currentLesson.visualCards && currentLesson.visualCards.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(132px, 1fr))', gap: 8 }}>
              {currentLesson.visualCards.map((vc, i) => (
                <button
                  key={i}
                  onClick={() => vc.midi && playNoteWithVisual(vc.midi, 480)}
                  style={{
                    textAlign: 'center',
                    padding: '10px 8px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--panel)',
                    cursor: vc.midi ? 'pointer' : 'default',
                    transition: 'all 0.14s ease',
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--accent)', lineHeight: 1.2 }}>{vc.big}</div>
                  <div style={{ fontWeight: 700, fontSize: 12.5, color: 'var(--text-h)', marginTop: 4 }}>{vc.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>{vc.sub}</div>
                </button>
              ))}
            </div>
          )}

          {/* Step 12 Extra: Interactive Note Durations Table */}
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
                        fontSize: 22,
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
                    <button
                      className="btn btn-sm"
                      onClick={() => playNoteWithVisual(60, item.durationMs)}
                      title={`${item.name} süresini dinle`}
                    >
                      <Play size={12} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* STEPS 1–12: Basics & Guided Interactive Practice */}
          {isStepDrillKind && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text-h)' }}>
                    {currentLesson.kind === 'basics' ? 'İlk Klavye Uygulaması' : 'Porte Üzerinde Uygulama'}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{currentLesson.drillTitle}</div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {currentLesson.kind !== 'basics' && (
                    <button className="btn btn-sm" onClick={() => setShowNames((v) => !v)}>
                      {showNames ? <Eye size={13} /> : <EyeOff size={13} />}
                      {showNames ? 'Adlar Açık' : 'Adlar Gizli'}
                    </button>
                  )}
                  <button className="btn btn-sm" onClick={() => setShow3DHint((v) => !v)}>
                    {show3DHint ? '3D İpucu Açık' : '3D İpucu Kapalı'}
                  </button>
                  <button className="btn btn-sm" onClick={() => playLessonDemo(currentLesson.midis, currentLesson.durations)}>
                    <Play size={13} /> Dinle
                  </button>
                  <button
                    className={`btn btn-sm ${isDrilling ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => {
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

              {currentLesson.kind === 'basics' ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {currentLesson.midis.map((midi, idx) => {
                    const k = SA11_KEYS.find((x) => x.midi === midi);
                    const isDone = idx < drillStep;
                    const isCurrent = isDrilling && idx === drillStep;
                    return (
                      <div
                        key={`${midi}-${idx}`}
                        onClick={() => playNoteWithVisual(midi)}
                        style={{
                          minWidth: 74,
                          padding: '10px 12px',
                          borderRadius: 10,
                          textAlign: 'center',
                          cursor: 'pointer',
                          border: `2px solid ${isDone ? 'var(--ok)' : isCurrent ? 'var(--accent)' : 'var(--border)'}`,
                          background: isDone ? 'var(--ok-soft)' : isCurrent ? 'var(--accent-soft)' : 'var(--panel)',
                        }}
                      >
                        <div style={{ fontWeight: 800, fontSize: 16, color: isCurrent ? 'var(--accent)' : isDone ? 'var(--ok)' : 'var(--text-h)' }}>
                          {k?.solfege.replace(/\d/, '')}
                        </div>
                        <div className="mono" style={{ fontSize: 11.5, color: 'var(--muted)' }}>{k?.note}</div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <MusicStaffSVG
                  midiSequence={currentLesson.midis}
                  durations={currentLesson.durations}
                  currentIndex={isDrilling && !drillFinished ? drillStep : -1}
                  completedCount={drillStep}
                  livePlayedMidi={userPlayedMidis[0] ?? null}
                  showNoteNames={showNames}
                  onNoteClick={(midi) => playNoteWithVisual(midi)}
                />
              )}

              <div style={{ marginTop: 10, fontSize: 12, color: 'var(--muted)' }}>
                💡 İpucu: Önce <strong>Adlar Açık</strong> bir kez bitirin, sonra <strong>Adlar Gizli + 3D İpucu Kapalı</strong> yaparak gerçekten porteden okuyup okuyamadığınızı test edin!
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
                          setSelectedStepId(nextLesson.id);
                          setIsDrilling(
                            nextLesson.kind === 'basics' ||
                              nextLesson.kind === 'guided' ||
                              nextLesson.kind === 'durations'
                          );
                          setMeasureActive(nextLesson.kind === 'measure');
                          setQuizActive(nextLesson.kind === 'quiz');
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

          {/* STEP 9: 4-Note Measure Sight-Reading Generator */}
          {currentLesson.kind === 'measure' && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <select
                    className="select"
                    style={{ width: 255 }}
                    value={measureLevel}
                    onChange={(e) => {
                      const lv = e.target.value as QuizLevel;
                      setMeasureLevel(lv);
                      setMeasureNotes(generateMeasure(QUIZ_POOLS[lv].midis));
                      setMeasureIdx(0);
                    }}
                  >
                    {(Object.keys(QUIZ_POOLS) as QuizLevel[]).map((k) => (
                      <option key={k} value={k}>{QUIZ_POOLS[k].label}</option>
                    ))}
                  </select>
                  <button
                    className={`btn btn-sm ${measureActive ? 'btn-danger' : 'btn-primary'}`}
                    onClick={() => setMeasureActive((v) => !v)}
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
                      setMeasureNotes(generateMeasure(QUIZ_POOLS[measureLevel].midis));
                      setMeasureIdx(0);
                    }}
                  >
                    <RefreshCw size={13} /> Yeni Ölçü
                  </button>
                  <button className="btn btn-sm" onClick={() => playLessonDemo(measureNotes)}>
                    <Play size={13} /> Dinle
                  </button>
                </div>
                <span className="chip ok mono">Tamamlanan Ölçü: {measuresDone}</span>
              </div>

              <MusicStaffSVG
                midiSequence={measureNotes}
                currentIndex={measureActive ? measureIdx : -1}
                completedCount={measureIdx}
                livePlayedMidi={userPlayedMidis[0] ?? null}
                showNoteNames={showNames}
                onNoteClick={(m) => playNoteWithVisual(m)}
              />

              <div style={{ marginTop: 10, fontSize: 12.2, color: 'var(--muted)' }}>
                4 notayı da doğru bastığınızda sistem anında yeni bir 4-notalık ölçü üretir. (3 ölçü tamamladığınızda bu adım tamamlanır.)
              </div>
            </div>
          )}

          {/* STEP 10: Sight-Reading Exam + Ear Training */}
          {currentLesson.kind === 'quiz' && (
            <div style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 16, background: '#fff' }}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
                <button
                  className={`btn btn-sm ${examMode === 'sight' ? 'btn-primary' : ''}`}
                  onClick={() => {
                    setExamMode('sight');
                    setQuizFeedback('idle');
                  }}
                >
                  <Eye size={13} /> Gözle Deşifre (Porteden Oku)
                </button>
                <button
                  className={`btn btn-sm ${examMode === 'ear' ? 'btn-primary' : ''}`}
                  onClick={() => {
                    setExamMode('ear');
                    setQuizFeedback('idle');
                    if (quizActive) audioEngine.playShortNote(quizTargetMidi, selectedTone, 550);
                  }}
                >
                  <Ear size={13} /> Kulak Eğitimi (Duy & Bul)
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <select
                    className="select"
                    style={{ width: 255 }}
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
                        const nextM = pickNextRandom(QUIZ_POOLS[level].midis, null);
                        setQuizTargetMidi(nextM);
                        setQuizFeedback('idle');
                        if (examMode === 'ear') audioEngine.playShortNote(nextM, selectedTone, 550);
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

                  <button
                    className="btn btn-sm"
                    onClick={() => {
                      const nextM = pickNextRandom(QUIZ_POOLS[level].midis, quizTargetMidi);
                      setQuizTargetMidi(nextM);
                      setQuizFeedback('idle');
                      if (examMode === 'ear') audioEngine.playShortNote(nextM, selectedTone, 550);
                    }}
                  >
                    <RefreshCw size={13} /> Yeni Nota
                  </button>

                  <button className="btn btn-sm btn-ok" onClick={() => audioEngine.playShortNote(quizTargetMidi, selectedTone, 550)}>
                    <Volume2 size={13} /> Sesi Tekrar Çal
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <span className="chip ok mono"><Flame size={13} /> Seri: {streak} (Rekor: {bestStreak})</span>
                  <span className="chip mono">Doğruluk: %{accuracy}</span>
                </div>
              </div>

              {examMode === 'ear' && quizFeedback !== 'ok' ? (
                <div
                  style={{
                    height: 146,
                    borderRadius: 10,
                    border: '1px dashed var(--border-strong)',
                    background: 'var(--side)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    color: 'var(--text)',
                  }}
                >
                  <Ear size={28} color="var(--accent)" />
                  <div style={{ fontWeight: 700, fontSize: 14.5 }}>Kulak Eğitimi Aktif — Sesi Dinleyin ve Doğru Tuşa Basın</div>
                  <div style={{ fontSize: 12.2, color: 'var(--muted)' }}>
                    Doğru tuşu bulduğunuzda nota portede açılacaktır.
                  </div>
                </div>
              ) : (
                <MusicStaffSVG
                  midiSequence={[quizTargetMidi]}
                  currentIndex={0}
                  completedCount={quizFeedback === 'ok' ? 1 : 0}
                  livePlayedMidi={userPlayedMidis[0] ?? null}
                  showNoteNames={show3DHint || quizFeedback === 'ok'}
                  onNoteClick={(m) => playNoteWithVisual(m)}
                />
              )}

              <div style={{ marginTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{QUIZ_POOLS[level].desc}</span>
                {quizFeedback === 'ok' && (
                  <span className="chip ok" style={{ fontWeight: 700 }}>
                    <CheckCircle2 size={14} /> Doğru! {quizTargetKey?.note} ({quizTargetKey?.solfege})
                  </span>
                )}
                {quizFeedback === 'wrong' && (
                  <span className="chip danger" style={{ fontWeight: 700 }}>
                    Yanlış tuş — tekrar deneyin {examMode === 'sight' && show3DHint && quizTargetKey ? `(Hedef: ${quizTargetKey.solfege})` : ''}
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
