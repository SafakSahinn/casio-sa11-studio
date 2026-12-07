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

interface VisualDemoCard {
  big: string;
  title: string;
  sub: string;
  midi?: number;
  demoAction?: 'musical_tone' | 'noise' | 'silence' | 'pitch_hl' | 'dur_sl' | 'dyn_pf' | 'timbre_cmp';
}

interface ReadingLesson {
  id: string;
  phase:
    | 'Aşama 1 · Sesin Doğası & Ritim'
    | 'Aşama 2 · Klavyeyi Tanıma'
    | 'Aşama 3 · Porte & Nota Okuma'
    | 'Aşama 4 · Deşifre & Kulak';
  stepNo: number;
  title: string;
  subtitle: string;
  badge: string;
  sourceNote?: string;
  intro: string;
  rules: string[];
  drillTitle: string;
  midis: number[];
  durations?: Array<4 | 2 | 1 | 0.5>;
  kind: 'basics' | 'guided' | 'durations' | 'measure' | 'quiz';
  visualCards?: VisualDemoCard[];
}

const READING_COURSE: ReadingLesson[] = [
  // === AŞAMA 1: SESİN DOĞASI & RİTİM (KONVERSATUVAR + KODÁLY + ORFF + ABRSM) ===
  {
    id: 'read-0-0-sound-silence',
    phase: 'Aşama 1 · Sesin Doğası & Ritim',
    stepNo: 1,
    title: '1. Müzik Nedir? Ses, Gürültü & Sessizlik',
    subtitle: 'Müziğin hammaddesi: düzenli titreşim ve bilinçli sessizlik',
    badge: 'Akademik Giriş',
    sourceNote: 'Kaynak: Paynter "Sound & Silence" · Konservatuvar Temel Müzik Teorisi',
    intro:
      'Müzik, "düzenli titreşen sesler" ile "bilinçli sessizliklerin (es)" zaman içinde örgütlenmesidir. Masaya vurduğunuzda düzensiz titreşim (gürültü), bir piyano tuşuna bastığınızda ise saniyede sabit kez titreşen düzenli bir müzikal ses (frekans / Hz) oluşur.',
    rules: [
      'Müzikal Ses: Düzenli periyodik titreşimdir; kulağımız bunun kalınlığını/inceliğini (notasını) algılar.',
      'Gürültü: Düzensiz titreşimdir; belirli bir notası yoktur (rüzgar, alkış, tıslama gibi).',
      'Sessizlik (Es): Müzikte boşluk değil, cümlelere nefes aldıran en önemli anlatım aracıdır.',
    ],
    drillTitle: 'Önce yukarıdaki 3 deneyi dinleyin, ardından Orta Do tuşuna 3 kez basıp aralarında 1 saniye sessizlik bırakın:',
    midis: [60, 60, 60],
    kind: 'basics',
    visualCards: [
      { big: '🎵', title: 'Müzikal Ses (440 Hz)', sub: 'Düzenli titreşim — tıkla & dinle', demoAction: 'musical_tone' },
      { big: '🌫️', title: 'Gürültü (Beyaz Gürültü)', sub: 'Düzensiz titreşim — tıkla & dinle', demoAction: 'noise' },
      { big: '🤫', title: 'Sessizlik (Es)', sub: 'Notalar arasındaki nefes', demoAction: 'silence' },
    ],
  },
  {
    id: 'read-0-0b-four-properties',
    phase: 'Aşama 1 · Sesin Doğası & Ritim',
    stepNo: 2,
    title: '2. Sesin 4 Temel Özelliği (Konservatuvar 1. Ders)',
    subtitle: 'Yükseklik, Süre, Gürlük ve Tını kavramlarını kulakla deneyle',
    badge: '4 Temel Özellik',
    sourceNote: 'Kaynak: Konservatuvar Müzik Teorisi & ABRSM İşitme Temelleri',
    intro:
      'Dünyadaki her müzikal sesin 4 temel fiziksel özelliği vardır. Tüm müzik teorisi aslında bu 4 özelliğin isimlendirilmesi ve kağıda yazılmasıdır. Aşağıdaki 4 karta tıklayarak her birini kulağınızla canlı olarak ayırt edin!',
    rules: [
      '1) Yükseklik (Pitch / Hz): Sesin kalın (pes) ya da ince (tiz) olması — notalar bunu gösterir.',
      '2) Süre (Duration): Sesin kısa ya da uzun sürmesi — ritim ve tartım bundan doğar.',
      '3) Gürlük (Dynamics): Sesin hafif (piano, p) ya da kuvvetli (forte, f) çalınması.',
      '4) Tını (Timbre): Aynı notanın Piyano, Flüt, Org veya Keman’da farklı duyulmasını sağlayan ses rengi.',
    ],
    drillTitle: 'Kalın (F3), Orta (C4) ve İnce (C5) notalarına basarak yükseklik farkını klavyede hissedin:',
    midis: [53, 60, 72, 60],
    kind: 'basics',
    visualCards: [
      { big: '↕️', title: '1. Yükseklik (Pitch)', sub: 'Kalın → İnce karşılaştır', demoAction: 'pitch_hl' },
      { big: '⏱️', title: '2. Süre (Duration)', sub: 'Kısa → Uzun karşılaştır', demoAction: 'dur_sl' },
      { big: '🔊', title: '3. Gürlük (p / f)', sub: 'Hafif → Kuvvetli dinle', demoAction: 'dyn_pf' },
      { big: '🎨', title: '4. Tını (Timbre)', sub: 'Aynı Do: Piyano vs Flüt vs Org', demoAction: 'timbre_cmp' },
    ],
  },
  {
    id: 'read-0-0c-pulse-kodaly',
    phase: 'Aşama 1 · Sesin Doğası & Ritim',
    stepNo: 3,
    title: '3. Nabız (Pulse), Tempo & Kodály Ritim (Ta / Ti-Ti)',
    subtitle: 'Notadan önce ritim duygusu: Bona ve sabit kalp atışı',
    badge: 'Kodály & Bona',
    sourceNote: 'Kaynak: Zoltán Kodály Metodu & Orff Schulwerk',
    intro:
      'Akademik müzik eğitiminde notalardan önce "Nabız (sabit vuruş)" öğretilir. Tıpkı kalp atışı veya saat tik-tak’ı gibi hiç hızlanmayan düzenli vuruşa Nabız denir. Kodály metodunda 1 vuruşluk notaya "Ta", iki hızlı yarım vuruşa "Ti-Ti" denir.',
    rules: [
      'Nabız (Beat): Şarkının arka planındaki sabit ayak/el vuruşudur.',
      'Bona: Notaların sadece ritmini ve adını konuşarak okuma çalışmasıdır ("Ta – Ta – Ti-Ti – Ta").',
      'Üstteki Metronom’u 70 BPM açın ve her tıkta tek bir tuşa (C4) düzenli basarak nabzı yakalayın!',
    ],
    drillTitle: 'Tek tuş (Orta Do) üzerinde 4 sabit vuruş (Ta – Ta – Ta – Ta) çalın:',
    midis: [60, 60, 60, 60],
    durations: [1, 1, 1, 1],
    kind: 'basics',
    visualCards: [
      { big: 'Ta', title: '1 Vuruş (♩)', sub: 'Tek sabit adım', midi: 60 },
      { big: 'Ti-Ti', title: '½ + ½ Vuruş (♫)', sub: 'İki hızlı adım', midi: 60 },
      { big: 'Ta-a', title: '2 Vuruş (𝅗𝅥)', sub: 'Uzun tutulan ses', midi: 60 },
      { big: 'Şş', title: 'Sus (𝄽)', sub: '1 vuruş sessizlik', demoAction: 'silence' },
    ],
  },
  {
    id: 'read-0-0d-sol-mi',
    phase: 'Aşama 1 · Sesin Doğası & Ritim',
    stepNo: 4,
    title: '4. İlk Melodik Aralık: Sol – Mi (Guguk Kuşu)',
    subtitle: 'Kodály metodunun evrensel ilk 2 notası',
    badge: 'İlk Melodi',
    sourceNote: 'Kaynak: Kodály Göreceli Solfej (Relative Solfège)',
    intro:
      'Tüm dünyada müzik pedagojisinin ilk öğrettiği melodi aralığı 7 nota değil, sadece 2 notadır: SOL – Mİ! Çocuk oyunlarındaki tekerlemeler ve guguk kuşunun "Gu-guk!" sesi tam olarak Sol–Mi aralığıdır.',
    rules: [
      'Sol (G4) daha ince, Mi (E4) ondan 1 beyaz tuş aşağıda daha kalındır.',
      'Önce "Dinle" butonuna basıp kulağınızla Sol–Mi melodisini tanıyın, sonra klavyede tekrarlayın!',
    ],
    drillTitle: 'Kodály Sol–Mi guguk kuşu melodisini çalın (Sol–Mi–Sol–Mi–Sol–Sol–Mi):',
    midis: [67, 64, 67, 64, 67, 67, 64],
    kind: 'basics',
    visualCards: [
      { big: 'Sol', title: 'Üst Ses (G4)', sub: 'Guguk kuşunun ilk sesi', midi: 67 },
      { big: 'Mi', title: 'Alt Ses (E4)', sub: 'Guguk kuşunun ikinci sesi', midi: 64 },
    ],
  },

  // === AŞAMA 2: KLAVYEYİ TANIMA (ADIM 5–8) ===
  {
    id: 'read-0-1-low-high',
    phase: 'Aşama 2 · Klavyeyi Tanıma',
    stepNo: 5,
    title: '5. Klavyeyi Tanıyalım: Kalın (Sol) ve İnce (Sağ)',
    subtitle: '32 tuşluk Casio SA-11 üzerinde yön duygusu',
    badge: 'Klavye Haritası',
    intro:
      'Klavyede sola gittikçe sesler kalınlaşır (bas), sağa gittikçe incelir (tiz). Beyaz tuşlar ana seslerdir, siyah tuşlar ise onların arasındaki yarım seslerdir.',
    rules: [
      'Casio SA-11 üzerinde toplam 32 tuş (19 beyaz + 13 siyah) bulunur.',
      'En sol tuş Fa3 (174 Hz), en sağ tuş Do6 (1046 Hz) notasıdır.',
    ],
    drillTitle: 'En soldaki kalın sesten en sağdaki ince sese doğru 4 tuşa basın:',
    midis: [53, 60, 72, 84],
    kind: 'basics',
    visualCards: [
      { big: '⬅️', title: 'Sol = Kalın (Bas)', sub: 'En sol tuş: Fa3 (174 Hz)', midi: 53 },
      { big: '🎯', title: 'Orta Bölge', sub: 'Orta Do: C4 (261 Hz)', midi: 60 },
      { big: '✨', title: 'Melodi Bölgesi', sub: 'İnce Do: C5 (523 Hz)', midi: 72 },
      { big: '➡️', title: 'Sağ = İnce (Tiz)', sub: 'En sağ tuş: Do6 (1046 Hz)', midi: 84 },
    ],
  },
  {
    id: 'read-0-2-black-groups',
    phase: 'Aşama 2 · Klavyeyi Tanıma',
    stepNo: 6,
    title: '6. Siyah Tuşların Sırrı: Do ve Fa’yı Gözün Kapalı Bul!',
    subtitle: '2’li ve 3’lü siyah tuş gruplarıyla klavyede kaybolmama',
    badge: 'Altın Kural',
    intro:
      'Klavyedeki tüm beyaz tuşlar birbirinin aynısı görünür ama yerlerini bulmak çok kolaydır! Siyah tuşlar hep "2 siyah – boşluk – 3 siyah" şeklinde gruplanmıştır.',
    rules: [
      'ALTIN KURAL 1: 2’li siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş her zaman DO (C) notasıdır.',
      'ALTIN KURAL 2: 3’lü siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş her zaman FA (F) notasıdır.',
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
    phase: 'Aşama 2 · Klavyeyi Tanıma',
    stepNo: 7,
    title: '7. Müziğin 7 Notalık Alfabesi (Do–Re–Mi = C–D–E)',
    subtitle: 'Sadece 7 isim var — sonra hep başa döner!',
    badge: '7 Nota',
    intro:
      'Müzikte yalnızca 7 temel isim vardır: Do – Re – Mi – Fa – Sol – La – Si. Si’den sonra tekrar Do’ya döner. Uluslararası harf karşılıkları: Do=C, Re=D, Mi=E, Fa=F, Sol=G, La=A, Si=B.',
    rules: [
      'Sırayı ezberleyin: Do (C) → Re (D) → Mi (E) → Fa (F) → Sol (G) → La (A) → Si (B).',
      'Kartlara tıklayarak her notanın sesini duyun ve 3D klavyedeki yerini izleyin.',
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
    phase: 'Aşama 2 · Klavyeyi Tanıma',
    stepNo: 8,
    title: '8. El Duruşu & Parmak Numaraları (1–2–3–4–5)',
    subtitle: 'Sağ elinizi klavyeye nasıl yerleştirirsiniz?',
    badge: 'El Tekniği',
    intro:
      'Piyano çalarken tek parmakla basmak yerine 5 parmağımızı birden kullanırız. Parmaklarınız avucunuzda küçük bir top tutuyormuş gibi hafif kıvrık ve rahat olmalıdır.',
    rules: [
      '1 = Başparmak (Do) · 2 = İşaret (Re) · 3 = Orta (Mi) · 4 = Yüzük (Fa) · 5 = Serçe (Sol).',
      'Elinizi kaydırmadan 1’den 5’e çıkıp geri inin!',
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

  // === AŞAMA 3: PORTE (DİZEK) & NOTA OKUMA (ADIM 9–16) ===
  {
    id: 'read-1-staff-clef',
    phase: 'Aşama 3 · Porte & Nota Okuma',
    stepNo: 9,
    title: '9. Porte (Dizek) & Sol Anahtarı',
    subtitle: '5 çizgi, 4 aralık ve Sol (G4) referans çizgisi',
    badge: 'Porteye Giriş',
    intro:
      'Artık sesi, ritmi ve klavyeyi tanıyorsunuz! Şimdi bu notaların kağıda nasıl yazıldığını öğrenelim. Notalar 5 yatay çizgi ve 4 aralıktan oluşan "Porte (Dizek)" üzerine yazılır. Sol Anahtarı (𝄞) alttan 2. çizgiye adını verir: SOL (G4).',
    rules: [
      'Çizgiler ve aralıklar her zaman AŞAĞIDAN YUKARIYA sayılır.',
      'Nota yukarı çıktıkça ses incelir (sağa), aşağı indikçe kalınlaşır (sola).',
      '2. çizgi üzerindeki nota her zaman SOL (G4) notasıdır.',
    ],
    drillTitle: '2. çizgideki Sol (G4) ve komşuları Fa–Sol–La notalarını klavyede basın:',
    midis: [67, 67, 65, 67, 69, 67],
    kind: 'guided',
  },
  {
    id: 'read-2-lines',
    phase: 'Aşama 3 · Porte & Nota Okuma',
    stepNo: 10,
    title: '10. Çizgideki Notalar (Mi – Sol – Si – Re – Fa)',
    subtitle: '5 yatay çizginin tam üzerine oturan notaları tanıma',
    badge: '5 Çizgi',
    intro:
      'Çizginin tam ortasından geçtiği notalara "çizgi notaları" denir. Sol anahtarında alttan üste sırasıyla: Mi – Sol – Si – Re – Fa.',
    rules: [
      '1. Çizgi: Mi4 · 2. Çizgi: Sol4 · 3. Çizgi: Si4 · 4. Çizgi: Re5 · 5. Çizgi: Fa5.',
      'Önce "Adlar Açık", ardından "Adlar Gizli" yaparak sadece çizgilere bakıp çalın!',
    ],
    drillTitle: 'Alttan üste 5 çizgi notasını çıkıp tekrar inin:',
    midis: [64, 67, 71, 74, 77, 74, 71, 67, 64],
    kind: 'guided',
  },
  {
    id: 'read-3-spaces',
    phase: 'Aşama 3 · Porte & Nota Okuma',
    stepNo: 11,
    title: '11. Aralıktaki Notalar (Fa – La – Do – Mi)',
    subtitle: 'Çizgiler arasındaki 4 boşluk (F–A–C–E kuralı)',
    badge: '4 Aralık',
    intro:
      'İki çizginin arasındaki boşluğa oturan notalara "aralık notaları" denir. İngilizce harf karşılıkları alttan üste F–A–C–E (Face / Yüz) kelimesini oluşturur!',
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
    phase: 'Aşama 3 · Porte & Nota Okuma',
    stepNo: 12,
    title: '12. Çizgi + Aralık Merdiveni (Do4 → Do5)',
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
    phase: 'Aşama 3 · Porte & Nota Okuma',
    stepNo: 13,
    title: '13. Ek Çizgiler & Orta Do (C4)',
    subtitle: 'Dizeğin altına ve üstüne taşan notaları okuma',
    badge: 'Ek Çizgiler',
    intro:
      '5 çizgiye sığmayan kalın veya ince notalar için kısa ek çizgiler kullanılır. En ünlü ek çizgili nota, 1. çizginin altında kendi çizgisiyle duran Orta Do (C4) notasıdır.',
    rules: [
      'Orta Do (C4): 1. çizginin altında 1 kısa ek çizgi üzerinde oturur.',
      'Kalın La3 (A3): 2 alt ek çizgide · Kalın Fa3 (F3): 3 alt ek çizgide · Üst ek çizgide La5 ve Do6.',
    ],
    drillTitle: 'Orta Do, Re4, kalın La3–Fa3 ve üst ek çizgi notalarını okuyup basın:',
    midis: [60, 62, 60, 57, 53, 60, 81, 84],
    kind: 'guided',
  },
  {
    id: 'read-6-accidentals',
    phase: 'Aşama 3 · Porte & Nota Okuma',
    stepNo: 14,
    title: '14. Diyez (♯) & Siyah Tuş Okuma',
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
    phase: 'Aşama 3 · Porte & Nota Okuma',
    stepNo: 15,
    title: '15. Aralık (Interval) Okuma — Adım mı, Sıçrama mı?',
    subtitle: 'Profesyoneller gibi şekil ve mesafe görerek hızlı okuma',
    badge: 'Hızlı Okuma',
    intro:
      'Hızlı nota okuyan müzisyenler her notanın adını tek tek hecelemez; bir önceki notaya göre mesafeyi (aralığı) görür: çizgiden komşu çizgiye geçmek her zaman 1 tuş atlamak (3’lü) demektir!',
    rules: [
      '2’li (Adım): Çizgi → komşu aralık (yan tuş) · 3’lü (Sıçrama): Çizgi → sonraki çizgi (1 tuş atla).',
      '5’li (Tam Beşli): Do → Sol (arada 3 beyaz tuş) · 8’li (Oktav): Do4 → Do5.',
    ],
    drillTitle: 'Do4’ten 2’li, 3’lü, 4’lü, 5’li ve Oktav sıçramalarını porteden okuyun:',
    midis: [60, 62, 60, 64, 60, 65, 60, 67, 60, 72],
    kind: 'guided',
  },
  {
    id: 'read-8-durations',
    phase: 'Aşama 3 · Porte & Nota Okuma',
    stepNo: 16,
    title: '16. Nota Süreleri, Vuruş & Canlı Metronom',
    subtitle: 'İçi boş/dolu nota başları, saplar, çengeller ve tempo',
    badge: 'Ritim & Süre',
    intro:
      'Portedeki yükseklik hangi tuşa basacağınızı, notanın şekli ise ne kadar süre tutacağınızı söyler. Portede gerçek Birlik (içi boş), İkilik (içi boş saplı), Dörtlük (dolu) ve Sekizlik (çengelli) şekillerini görün!',
    rules: [
      'Birlik (𝅝) = 4 vuruş · İkilik (𝅗𝅥) = 2 vuruş · Dörtlük (♩) = 1 vuruş · Sekizlik (♪) = ½ vuruş.',
      'Üstteki Canlı Metronom’u 70–80 BPM açarak vuruşlarla uyumlu çalma alışkanlığı kazanın.',
    ],
    drillTitle: 'Farklı nota şekillerini (Birlik → İkilik → Dörtlük → Sekizlik) portede okuyup çalın:',
    midis: [60, 64, 67, 65, 64, 62, 60, 60],
    durations: [4, 2, 2, 1, 1, 0.5, 0.5, 4],
    kind: 'durations',
  },

  // === AŞAMA 4: DEŞİFRE & KULAK SINAVI (ADIM 17–18) ===
  {
    id: 'read-9-measure',
    phase: 'Aşama 4 · Deşifre & Kulak',
    stepNo: 17,
    title: '17. 4-Notalık Ölçü Deşifresi (Gerçek Eser Pratiği)',
    subtitle: 'Her seferinde yeni 4 notalık müzik ölçüsü üretir — sonsuz pratik!',
    badge: 'Ölçü Deşifresi',
    intro:
      'Tek tek nota okumaktan gerçek parça okumaya geçiş adımı! Sistem size her seferinde 4 notalık yeni bir ölçü üretir; 4 notayı da doğru çaldığınızda otomatik olarak bir sonraki ölçü gelir.',
    rules: [
      'Gözünüz 1. notayı çalarken 2. notaya baksın (ileri okuma / look-ahead tekniği).',
      'Arka arkaya 3 ölçü tamamladığınızda bu adım tamamlanmış sayılır!',
    ],
    drillTitle: '4 notalık canlı ölçüyü soldan sağa kesintisiz çalın:',
    midis: [60, 62, 64, 67],
    kind: 'measure',
  },
  {
    id: 'read-10-quiz',
    phase: 'Aşama 4 · Deşifre & Kulak',
    stepNo: 18,
    title: '18. Deşifre & Kulak Eğitimi Sınavı',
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

  // Interactive Acoustic Lab Demos for Phase 1 (Sound vs Noise, Pitch, Duration, Dynamics, Timbre)
  const runDemoAction = (action: NonNullable<VisualDemoCard['demoAction']>) => {
    const ctx = audioEngine.ensureContext();
    const now = ctx.currentTime;
    if (action === 'musical_tone') {
      playNoteWithVisual(69, 750); // Pure A4 = 440 Hz
    } else if (action === 'noise') {
      const len = Math.floor(ctx.sampleRate * 0.55);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.25;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.01, now + 0.55);
      src.connect(g);
      g.connect(ctx.destination);
      src.start(now);
    } else if (action === 'pitch_hl') {
      playNoteWithVisual(53, 450);
      window.setTimeout(() => playNoteWithVisual(77, 450), 550);
    } else if (action === 'dur_sl') {
      playNoteWithVisual(60, 140);
      window.setTimeout(() => playNoteWithVisual(60, 1100), 340);
    } else if (action === 'dyn_pf') {
      audioEngine.noteOn(60, selectedTone, 0.14);
      window.setTimeout(() => audioEngine.noteOff(60), 420);
      window.setTimeout(() => {
        audioEngine.noteOn(60, selectedTone, 0.85);
        window.setTimeout(() => audioEngine.noteOff(60), 480);
      }, 550);
    } else if (action === 'timbre_cmp') {
      // Exact same C4 note on Piano (00), Flute (23), Pipe Organ (06)
      const piano = SA11_TONES[0];
      const flute = SA11_TONES[23];
      const organ = SA11_TONES[6];
      audioEngine.playShortNote(60, piano, 420);
      window.setTimeout(() => audioEngine.playShortNote(60, flute, 420), 520);
      window.setTimeout(() => audioEngine.playShortNote(60, organ, 480), 1040);
    }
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
            {READING_COURSE.map((step, idx) => {
              const isSel = step.id === currentLesson.id;
              const p = progressMap[step.id] ?? 0;
              const isDone =
                step.kind === 'quiz' || step.kind === 'measure' ? p >= 1 : p >= step.midis.length;
              const showPhase = idx === 0 || READING_COURSE[idx - 1].phase !== step.phase;
              return (
                <React.Fragment key={step.id}>
                  {showPhase && (
                    <div
                      style={{
                        fontSize: 10.8,
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        letterSpacing: 0.45,
                        color: 'var(--accent)',
                        padding: idx === 0 ? '2px 4px' : '10px 4px 2px',
                      }}
                    >
                      {step.phase}
                    </div>
                  )}
                  <div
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
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Right Column: Active Step Content, Live Staff & Practice */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 5 }}>
              <span className="chip accent">Adım {currentLesson.stepNo} / {READING_COURSE.length}</span>
              <span className="chip ok">{currentLesson.phase}</span>
              <span className="chip">{currentLesson.badge}</span>
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-h)' }}>{currentLesson.title}</h2>
            <p style={{ color: 'var(--muted)', marginTop: 4 }}>{currentLesson.intro}</p>
            {currentLesson.sourceNote && (
              <div style={{ fontSize: 11.5, color: 'var(--accent)', marginTop: 5, fontWeight: 600 }}>
                📚 {currentLesson.sourceNote}
              </div>
            )}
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

          {/* Steps 1–8 Extra: Friendly Zero-Knowledge Interactive Visual & Acoustic Cards */}
          {currentLesson.visualCards && currentLesson.visualCards.length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8 }}>
              {currentLesson.visualCards.map((vc, i) => (
                <button
                  key={i}
                  onClick={() => {
                    if (vc.demoAction) runDemoAction(vc.demoAction);
                    else if (vc.midi) playNoteWithVisual(vc.midi, 480);
                  }}
                  style={{
                    textAlign: 'center',
                    padding: '11px 9px',
                    borderRadius: 10,
                    border: '1px solid var(--border)',
                    background: 'var(--panel)',
                    cursor: vc.demoAction || vc.midi ? 'pointer' : 'default',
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
