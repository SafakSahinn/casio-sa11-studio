// Graduate-Engineer-Grade 44-Step Academic Music Theory, Acoustics, Harmony & Technique Curriculum
// Grounded in: Andre Mount (Fundamentals, Function, and Form — SUNY Open Textbooks),
// Thomas M. Fiore (Music and Mathematics — Univ. of Michigan), Ferdinand Beyer (Op. 101),
// Charles-Louis Hanon (Virtuoso Pianist, Part I), Kodály Method & Conservatory Theory.

export interface AcademicBook {
  id: string;
  title: string;
  author: string;
  license: string;
  focus: string;
  description: string;
  filename: string; // Full PDF served from VITE_BOOKS_BASE_URL or ./books/<filename>
  fullSizeLabel: string;
  fastFilename?: string; // Fast-loading Part I excerpt served from VITE_BOOKS_BASE_URL or ./books/<fastFilename>
  fastSizeLabel?: string;
  fastLabel?: string;
  badge: string;
}

declare global {
  // Injected at build time by vite.config.ts (defaults to './books')
  var __SA11_BOOKS_BASE_URL__: string | undefined;
}

export function resolveBookUrl(filename: string): string {
  const base = (
    typeof globalThis.__SA11_BOOKS_BASE_URL__ === 'string' &&
    globalThis.__SA11_BOOKS_BASE_URL__.trim().length > 0
      ? globalThis.__SA11_BOOKS_BASE_URL__.trim()
      : './books'
  ).replace(/\/+$/, '');
  return `${base}/${filename}`;
}

export const ACADEMIC_BOOKS: AcademicBook[] = [
  {
    id: 'mount-fundamentals',
    title: 'Fundamentals, Function, and Form (820 Sayfa)',
    author: 'Prof. Andre Mount (SUNY Potsdam / Milne Open Textbooks)',
    license: 'Creative Commons CC-BY-SA (Açık Akademik Ders Kitabı)',
    focus: 'Sıfırdan Konservatuvar Müzik Teorisi, Armoni & Form Analizi',
    description:
      '820 sayfalık tam kapsamlı üniversite müzik teorisi ders kitabı: ritim, ölçü, porte, anahtarlar, majör-minör gamlar, beşliler çemberi, aralıklar, üçlü/yedili akorlar, fonksiyonel armoni, kadanslar ve sonat formuna kadar eksiksiz akademik kaynak.',
    filename: 'Andre_Mount_Fundamentals_Function_and_Form.pdf',
    fullSizeLabel: '21.2 MB · 820s',
    fastFilename: 'Andre_Mount_Part1_Fundamentals_Fast.pdf',
    fastSizeLabel: '2.9 MB · İlk 148s',
    fastLabel: 'Bölüm 1–13 (Temel Teori, Gamlar, Aralıklar & Akorlar)',
    badge: 'Üniversite Teori · 820s',
  },
  {
    id: 'fiore-math-music',
    title: 'Music and Mathematics (36 Sayfa)',
    author: 'Prof. Thomas M. Fiore (University of Michigan)',
    license: 'Açık Akademik Ders Notu (.edu)',
    focus: 'Modüler Aritmetik (Z₁₂), Grup Teorisi & Armoni Matematiği',
    description:
      'Bir yüksek mühendis için harika bir matematiksel köprü: 12-TET perde sınıflarının Z₁₂ (mod 12) cebiri, transpozisyon/inversiyon grupları (Tₙ, Iₙ), aralık vektörleri ve Neo-Riemannian (PLR) akor dönüşümleri.',
    filename: 'Thomas_Fiore_Music_and_Mathematics.pdf',
    fullSizeLabel: '0.24 MB · 36s',
    badge: 'Matematik & Z₁₂ · 36s',
  },
  {
    id: 'beyer-op101',
    title: 'Vorschule im Klavierspiel, Op. 101 (88 Sayfa)',
    author: 'Ferdinand Beyer',
    license: 'Kamu Malı (Public Domain / Wikimedia & IMSLP)',
    focus: 'Konservatuvar Başlangıç Piyano & Nota Okuma Etütleri',
    description:
      'Türkiye ve dünyadaki konservatuvarlarda 170 yılı aşkın süredir kullanılan en temel başlangıç piyano metodu. Tek el egzersizlerinden başlayarak iki el koordinasyonu ve akıcı deşifre kazandıran 106 kademeli etüt.',
    filename: 'Ferdinand_Beyer_Op101_Piano_Method.pdf',
    fullSizeLabel: '9.8 MB · 88s',
    fastFilename: 'Ferdinand_Beyer_Op101_Part1_Fast.pdf',
    fastSizeLabel: '2.9 MB · İlk 28s',
    fastLabel: 'Başlangıç Etütleri (İlk 28 Sayfa)',
    badge: 'Konservatuvar Piyano · 88s',
  },
  {
    id: 'hanon-virtuoso',
    title: 'The Virtuoso Pianist — Part I, Etüt 1–20 (21 Sayfa)',
    author: 'Charles-Louis Hanon (Mutopia Project Vektörel Baskı)',
    license: 'Kamu Malı (Public Domain / Mutopia Project)',
    focus: 'Parmak Bağımsızlığı, Güç, Hız & Motor Koordinasyon',
    description:
      'Piyanistlerin günlük ısınma klasiği: 4. ve 5. parmak dahil tüm parmakları eşitleyen, yüksek çözünürlüklü LilyPond vektörel notasyonla hazırlanmış ilk 20 temel çeviklik ve ritmik kararlılık etüdü.',
    filename: 'Hanon_Virtuoso_Pianist_Part1_Mutopia.pdf',
    fullSizeLabel: '0.53 MB · 21s',
    badge: 'Teknik & Isınma · 21s',
  },
];

export interface VisualDemoCard {
  big: string;
  title: string;
  sub: string;
  midi?: number;
  demoAction?: 'musical_tone' | 'noise' | 'silence' | 'pitch_hl' | 'dur_sl' | 'dyn_pf' | 'timbre_cmp';
}

export interface FormulaBox {
  title: string;
  equation: string;
  explanation: string;
}

export interface ChordDrillItem {
  symbol: string;
  name: string;
  midis: number[];
  hint: string;
  accidentalStyle?: 'sharp' | 'flat' | 'mixed';
}

export interface RhythmPattern {
  name: string;
  timeSig: string;
  bpm: number;
  /** Beat offsets in quarter-note units starting at 0 (e.g. [0, 1, 2, 3] for 4/4 quarters) */
  beatOffsets: number[];
  /** Optional rest beat offsets where tapping should trigger a gentle rest warning */
  restOffsets?: number[];
  /** Optional accented half-beat slots (e.g. [0, 2, 4] for 7/8 = 2+2+3 in eighth-note steps) */
  accentHalfBeats?: number[];
  /** Total loop length in quarter-note beats */
  totalBeats: number;
  labels: string[];
}

export interface GrandStaffDemo {
  caption: string;
  trebleMidis: number[];
  bassMidis: number[];
  trebleFingerings?: Array<number | null>;
  bassFingerings?: Array<number | null>;
}

export interface ReadingLesson {
  id: string;
  phase:
    | 'Aşama 1 · Klavyeye İlk Dokunuş & Notalar'
    | 'Aşama 2 · Parmaklar, Ritim & İlk Melodi'
    | 'Aşama 3 · Porte, Solfej & Armoni Matematiği'
    | 'Aşama 4 · Deşifre & Kulak Sınavı'
    | 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni'
    | 'Aşama 6 · İleri Ritim, Akor Çevrimleri, Modlar & Yedili Armoni'
    | 'Aşama 7 · İleri Armoni, Modülasyon, Matematik & Klavye Tekniği'
    | 'Aşama 8 · Müzik Formları, Caz/Pop Armoni, Kontrpuan & Makam Köprüsü';
  stepNo: number;
  title: string;
  subtitle: string;
  badge: string;
  bookRef: string;
  intro: string;
  deepTheory: string[];
  formulaBox?: FormulaBox;
  rules: string[];
  drillTitle: string;
  midis: number[];
  durations?: Array<4 | 3 | 2 | 1.5 | 1 | 0.5>;
  fingerings?: Array<number | null>;
  clef?: 'treble' | 'bass';
  accidentalStyle?: 'sharp' | 'flat' | 'mixed';
  noteSpellings?: Array<'sharp' | 'flat' | null>;
  keySignature?: 'C' | 'G' | 'D' | 'A' | 'F' | 'Bb' | 'Eb';
  timeSignature?: string;
  restsDemo?: {
    caption: string;
    sequence: Array<number | null>;
    durations: Array<4 | 3 | 2 | 1.5 | 1 | 0.5>;
    timeSignature: string;
  };
  chordDrills?: ChordDrillItem[];
  rhythmPattern?: RhythmPattern;
  rhythmPatterns?: RhythmPattern[];
  grandStaffDemo?: GrandStaffDemo;
  kind: 'basics' | 'guided' | 'durations' | 'measure' | 'quiz';
  visualCards?: VisualDemoCard[];
}

export const ACADEMIC_CURRICULUM: ReadingLesson[] = [
  // === AŞAMA 1: KLAVYEYE İLK DOKUNUŞ & NOTALAR ===
  {
    id: 'read-0-0-sound-silence',
    phase: 'Aşama 1 · Klavyeye İlk Dokunuş & Notalar',
    stepNo: 1,
    title: '1. Müzikal Ses, Gürültü & Sessizlik',
    subtitle: 'Müziğin üç temel yapı taşı: berrak ses, düzensiz gürültü ve bilinçli sessizlik',
    badge: 'İlk Adım',
    bookRef: 'Andre Mount — Ch. 1 (Pitch & Acoustics) · Thomas M. Fiore — Harmonics Intro',
    intro:
      'Müzik üç basit yapı taşından oluşur: kulağa net ve berrak gelen müzikal ses, düzensiz gürültü ve melodiyi nefes aldıran bilinçli sessizlik (es). İlk adımda bu üçünü kulağımızla ayırt edip klavyeden ilk berrak sesimizi çıkarıyoruz.',
    deepTheory: [
      'Gürültü (örneğin beyaz gürültü), tüm frekans bandına rastgele ve düzensiz dağılmış enerjiden oluşur; otokorelasyonu τ = 0 dışında sıfıra yakındır. Bu yüzden insan kulağı gürültüde belirli bir nota (perde) algılamaz.',
      'Müzikal ses ise periyodiktir ve Fourier Teoremi gereği temel frekans f₀ ile onun tam sayı katlarından (2f₀, 3f₀, 4f₀...) oluşan ayrık bir harmonik spektruma sahiptir. SA-11 klavyesindeki bir tuşa bastığınızda hoparlörden çıkan sinyal tam olarak bu ayrık harmonik toplamıdır.',
      'Sessizlik (müzikte "Es / Sus"), sinyal genliğinin sıfır olduğu bilinçli zaman aralıklarıdır. Bilgi teorisinde nasıl 0 ve 1 birlikte anlam taşıyorsa, müzikte de ses ve sessizlik birlikte müzikal cümleyi (phrasing) oluşturur.',
    ],
    formulaBox: {
      title: 'Periyodik Müzikal Sinyal (Fourier Serisi)',
      equation: 'y(t) = Σ [ A_k · sin(2π · k · f₀ · t + φ_k) ],   k = 1, 2, 3, ...',
      explanation:
        'f₀ temel frekans (algılanan nota), k·f₀ üst harmonikler, A_k her harmoniğin genliğidir. A4 notası için f₀ = 440 Hz, harmonikler 880 Hz, 1320 Hz, 1760 Hz... olarak dizilir.',
    },
    rules: [
      'Müzikal Ses = Kulağın net bir nota olarak duyduğu düzenli, berrak ses.',
      'Gürültü = Şelale veya rüzgar gibi belirli bir notası olmayan düzensiz ses.',
      'Sessizlik (Es) = Notalar arasında melodiye nefes aldıran bilinçli duraklama.',
    ],
    drillTitle:
      'Önce 3 ses deneyini dinleyin, ardından maviyle işaretlenen tuşa aralarında 1 sn sessizlik bırakarak 3 kez basın:',
    midis: [60, 60, 60],
    kind: 'basics',
    visualCards: [
      { big: '🎵', title: 'Müzikal Ses', sub: 'Net ve berrak nota sesi', demoAction: 'musical_tone' },
      { big: '🌫️', title: 'Gürültü', sub: 'Belirli notası olmayan rüzgar/hışırtı', demoAction: 'noise' },
      { big: '🤫', title: 'Sessizlik (Es)', sub: 'Melodiye nefes aldıran duraklama', demoAction: 'silence' },
    ],
  },
  {
    id: 'read-0-1-low-high',
    phase: 'Aşama 1 · Klavyeye İlk Dokunuş & Notalar',
    stepNo: 2,
    title: '2. Klavyede Yön: Kalın (Sol) & İnce (Sağ) Sesler',
    subtitle: 'Soldan sağa gittikçe sesler incelir, sağdan sola kalınlaşır',
    badge: 'Klavye Yönü',
    bookRef: 'Andre Mount — Ch. 1 (12-TET Keyboard) · Thomas M. Fiore — Mod 12 Pitch Space',
    intro:
      'Piyano ve Casio SA-11 klavyesi soldan sağa doğru bir merdiven gibidir: sol taraftaki tuşlar kalın (bas), sağ taraftaki tuşlar ise ince (tiz) ses verir. Bir notadan 12 tuş sağa gittiğinizde aynı notanın daha ince kardeşine (1 oktav üste) ulaşırsınız.',
    deepTheory: [
      'Modern piyano ve Casio SA-11, "12-Ton Eşit Temperaman (12-TET)" sistemiyle akort edilir. Herhangi bir tuştan bir sağındaki tuşa (ister beyaz ister siyah, 1 yarım ses) geçtiğinizde frekans sabit 2^(1/12) ≈ 1.059463 (%5.95) çarpanıyla artar. 12 adım sonra (2^(1/12))^12 = 2 elde edilir — yani tam 1 oktav!',
      'Neden 12? Çünkü 2^(7/12) ≈ 1.4983 değeri, akustik açıdan en uyumlu aralık olan Tam Beşli’nin (3/2 = 1.5000) yalnızca binde 1’i kadar (−1.96 cent) uzağındadır. 12 sayısı, tüm tonlarda (transpozisyonda) aynı akort kalitesini koruyan en küçük pratik tam sayı bölümüdür.',
      'Casio SA-11’in 32 tuşu MIDI 53 (F3 = 174.61 Hz) ile MIDI 84 (C6 = 1046.50 Hz) arasını kapsar — yani 2.58 oktavlık bir frekans penceresidir.',
    ],
    formulaBox: {
      title: '12-TET MIDI → Frekans & Cent Formülü',
      equation: 'f(n) = 440 · 2^((n − 69) / 12) Hz   |   Δc = 1200 · log₂(f₂ / f₁)',
      explanation:
        'A4 (n=69) = 440 Hz referanstır. 1 yarım ses = 100 cent, 1 oktav = 1200 cent. Orta Do (n=60) = 440·2^(-9/12) = 261.63 Hz.',
    },
    rules: [
      'Klavyede SAĞA gittikçe ses incelir (tizleşir), SOLA gittikçe kalınlaşır (pesleşir).',
      'Her 12 tuşta bir aynı nota adı daha ince bir katta (oktav) tekrar eder.',
    ],
    drillTitle: 'En soldan en sağa doğru kalın → orta → ince → en ince 4 tuşa sırayla basın:',
    midis: [53, 60, 72, 84],
    kind: 'basics',
    visualCards: [
      { big: '⬅️', title: 'En Sol (Kalın)', sub: 'SA-11 en kalın tuş (Fa3)', midi: 53 },
      { big: '🎯', title: 'Orta Bölge', sub: 'Merkez tuş (Orta Do)', midi: 60 },
      { big: '⬆️', title: 'İnce Bölge', sub: '1 oktav üst (İnce Do)', midi: 72 },
      { big: '➡️', title: 'En Sağ (En İnce)', sub: 'SA-11 en ince tuş (Do6)', midi: 84 },
    ],
  },
  {
    id: 'read-0-2-black-groups',
    phase: 'Aşama 1 · Klavyeye İlk Dokunuş & Notalar',
    stepNo: 3,
    title: '3. Siyah Tuş Gruplarıyla DO ve FA Bulma',
    subtitle: '2’li ve 3’lü siyah tuş gruplarıyla klavyede kaybolmadan yerini bul',
    badge: 'DO & FA Çapası',
    bookRef: 'Ferdinand Beyer — Op. 101 Giriş · Andre Mount — Ch. 1 (Keyboard Layout)',
    intro:
      'Klavyedeki siyah tuşlar rastgele dizilmemiştir: hep "2 siyah – boşluk – 3 siyah" şeklinde gruplanırlar. Bu düzen sayesinde gözünüzü kapatıp dokunarak bile her DO ve FA tuşunu saniyeler içinde bulabilirsiniz.',
    deepTheory: [
      '12 yarım sesin 7’si beyaz (diyatonik Do Majör gamı), 5’i siyah (pentatonik kromatik aralar) olarak ayrıldığı için bu asimetri oluşur. Mi–Fa (E–F) ve Si–Do (B–C) aralarında siyah tuş olmamasının sebebi, Majör gamın [2, 2, 1, 2, 2, 2, 1] yarım seslik aralık vektöründe 3.–4. ve 7.–8. dereceler arasındaki mesafenin zaten 1 yarım ses olmasıdır.',
      'Bu geometri sayesinde 2’li siyah grubun sol komşusu her oktavda DO (C), 3’lü siyah grubun sol komşusu ise her oktavda FA (F) olarak sabit bir uzamsal çapa (landmark) görevi görür.',
    ],
    rules: ['2’li siyah tuş grubunun hemen solu = DO (C).', '3’lü siyah tuş grubunun hemen solu = FA (F).'],
    drillTitle: 'Klavyedeki tüm DO (C4, C5, C6) ve FA (F3, F4, F5) tuşlarını sırayla bulun:',
    midis: [60, 72, 84, 53, 65, 77],
    kind: 'basics',
    visualCards: [
      { big: '▪▪', title: '2’li Siyahın Solu = DO', sub: 'C4, C5, C6 çapaları', midi: 60 },
      { big: '▪▪▪', title: '3’lü Siyahın Solu = FA', sub: 'F3, F4, F5 çapaları', midi: 53 },
    ],
  },
  {
    id: 'read-0-3-seven-notes',
    phase: 'Aşama 1 · Klavyeye İlk Dokunuş & Notalar',
    stepNo: 4,
    title: '4. 7 Nota Adı: Do–Re–Mi–Fa–Sol–La–Si (C–B)',
    subtitle: 'Beyaz tuşların adları ve uluslararası harf karşılıkları',
    badge: '7 Nota',
    bookRef: 'Andre Mount — Ch. 1 (Pitch & Octaves)',
    intro:
      'Müzikte yalnızca 7 temel nota adı vardır: Do, Re, Mi, Fa, Sol, La, Si — ve sonra tekrar Do’ya döner! Uluslararası kaynaklarda ve klavye ekranlarında bu notalar C–D–E–F–G–A–B harfleriyle gösterilir.',
    deepTheory: [
      'Avrupa/Türk konservatuvar geleneği 11. yüzyılda Guido d’Arezzo’nun oluşturduğu "Do–Re–Mi–Fa–Sol–La–Si" hecelerini; İngiliz/Alman ve mühendislik/MIDI literatürü ise "C–D–E–F–G–A–B" harflerini + oktav numarasını (Bilimsel Perde Notasyonu, örn. C4, A4) kullanır.',
      'Bilimsel Perde Notasyonunda (SPN) oktav numarası her C (Do) notasında 1 artar: B3 → C4 → D4 ... → B4 → C5. Bu yüzden "C4" tekil bir frekansı (261.63 Hz) ifade eder; sadece "Do" demek hangi oktav olduğunu belirtmez.',
    ],
    rules: [
      'Eşleşme: Do=C, Re=D, Mi=E, Fa=F, Sol=G, La=A, Si=B.',
      'Oktav numarası her zaman DO (C) notasında bir artar (Si3 → Do4).',
    ],
    drillTitle: 'Orta Do’dan (C4) İnce Do’ya (C5) 7 beyaz tuşu sırayla çalın:',
    midis: [60, 62, 64, 65, 67, 69, 71, 72],
    kind: 'basics',
    visualCards: [
      { big: 'Do / C', title: 'Orta Do (C4)', sub: '2’li siyahın solu', midi: 60 },
      { big: 'Re / D', title: 'Re (D4)', sub: '2’li siyahın arası', midi: 62 },
      { big: 'Mi / E', title: 'Mi (E4)', sub: '2’li siyahın sağı', midi: 64 },
      { big: 'Fa / F', title: 'Fa (F4)', sub: '3’lü siyahın solu', midi: 65 },
      { big: 'Sol / G', title: 'Sol (G4)', sub: 'Fa’nın sağ komşusu', midi: 67 },
      { big: 'La / A', title: 'La (A4)', sub: 'Akort referansı (440 Hz)', midi: 69 },
      { big: 'Si / B', title: 'Si (B4)', sub: '3’lü siyahın sağı', midi: 71 },
    ],
  },

  // === AŞAMA 2: PARMAKLAR, SESİN ÖZELLİKLERİ, RİTİM & İLK MELODİ ===
  {
    id: 'read-0-4-fingers',
    phase: 'Aşama 2 · Parmaklar, Ritim & İlk Melodi',
    stepNo: 5,
    title: '5. Rahat El Duruşu & 5 Parmak Pozisyonu (1–5)',
    subtitle: 'Başparmak = 1, Serçe = 5: ilk 5 beyaz tuşta rahat çalma',
    badge: '5 Parmak',
    bookRef: 'Ferdinand Beyer — Op. 101 · Charles-Louis Hanon — Preface',
    intro:
      'Piyano notalarında tuşların üstünde görülen 1–5 rakamları parmak numaralarıdır. Avucunuzun içinde küçük bir top tutuyormuş gibi doğal bir kavisle 5 parmağınızı Do–Re–Mi–Fa–Sol üzerine yerleştirin.',
    deepTheory: [
      'Her iki elde de Başparmak = 1, İşaret = 2, Orta = 3, Yüzük = 4, Serçe = 5 olarak numaralanır (yani eller birbirinin ayna simetrisidir).',
      'Anatomik olarak 4. parmak (yüzük) ile 3. ve 5. parmaklar tendon bağlantısı (juncturae tendinum) paylaştığı için 4. parmak doğuştan daha az bağımsızdır. Hanon etütleri özellikle 4. ve 5. parmağın bağımsız hareketini geliştirmek için tasarlanmıştır.',
      'Bilek ne çökmüş ne de aşırı kalkık olmalıdır; parmak uçları doğal kavisle tuşa dik temas etmelidir.',
    ],
    rules: [
      'C Pozisyonu: Sağ el 1=Do, 2=Re, 3=Mi, 4=Fa, 5=Sol.',
      'Her tuşa aynı netlik ve eşit zaman aralığıyla, bileği kasmadan basın.',
      'Sol El Ön Hazırlık: Sağ el rahatlayınca sol elini kalın bölgeye (5=Fa3, 4=Sol3, 3=La3, 2=Si3, 1=Do4) yerleştirip sağ–sol nöbetleşe (alternating) dene; Adım 19 Fa Anahtarına erken alışmış olursun.',
    ],
    drillTitle: '5 parmakla Do–Re–Mi–Fa–Sol çıkıp inin (1–2–3–4–5–4–3–2–1):',
    midis: [60, 62, 64, 65, 67, 65, 64, 62, 60],
    fingerings: [1, 2, 3, 4, 5, 4, 3, 2, 1],
    kind: 'basics',
    visualCards: [
      { big: '1', title: 'Başparmak', sub: 'Do (C4)', midi: 60 },
      { big: '2', title: 'İşaret Parmağı', sub: 'Re (D4)', midi: 62 },
      { big: '3', title: 'Orta Parmak', sub: 'Mi (E4)', midi: 64 },
      { big: '4', title: 'Yüzük Parmağı', sub: 'Fa (F4)', midi: 65 },
      { big: '5', title: 'Serçe Parmak', sub: 'Sol (G4)', midi: 67 },
    ],
  },
  {
    id: 'read-0-0b-four-properties',
    phase: 'Aşama 2 · Parmaklar, Ritim & İlk Melodi',
    stepNo: 6,
    title: '6. Sesin 4 Özelliği: İncelik, Süre, Gürlük & Tını',
    subtitle: 'Her müzikal sesi birbirinden ayıran dört temel nitelik',
    badge: '4 Özellik',
    bookRef: 'Andre Mount — Ch. 1–2 (Elements of Music) · Ferdinand Beyer — Op. 101',
    intro:
      'Duyduğumuz her müzikal ses 4 basit özellikle tanımlanır: incelik-kalınlık (yükseklik), kısalık-uzunluk (süre), hafiflik-kuvvet (gürlük) ve enstrümanın kendine özgü ses rengi (tını).',
    deepTheory: [
      '1) Yükseklik (Pitch): Sinyalin temel frekansı f₀ (Hz) ile belirlenir. İnsan kulağı frekansı doğrusal değil LOGARİTMİK algılar: 200 Hz → 400 Hz sıçraması ile 400 Hz → 800 Hz sıçraması kulağa aynı aralık (1 oktav) gibi gelir.',
      '2) Süre (Duration): Sesin zaman ekseninde ne kadar sürdüğüdür (saniye veya vuruş cinsinden). Notaların içi boş/dolu şekilleri ve sap/çengelleri bu zaman parametresini kodlar.',
      '3) Gürlük (Dynamics): Ses basınç genliğiyle ilgilidir ve logaritmik desibel (dB) ölçeğiyle ifade edilir. Müzikte "p" (piano = hafif), "mf" (mezzo-forte = orta), "f" (forte = kuvvetli) sembolleriyle yazılır.',
      '4) Tını (Timbre): Aynı f₀ frekansındaki iki enstrümanı (örneğin 261.6 Hz C4 çalan Piyano ile Flüt) ayırt etmemizi sağlayan iki unsur vardır: (a) Harmonik genlik dağılımı (A₁, A₂, A₃...) ve (b) Zaman zarfı (ADSR: Attack–Decay–Sustain–Release). Flüt neredeyse saf sinüs (A₁ baskın), piyano ise keskin çekiç atağı + zengin üst harmoniklidir.',
    ],
    formulaBox: {
      title: 'Gürlük (dB) ve Logaritmik Algı',
      equation: 'L_dB = 20 · log₁₀(A / A₀)   |   Oktav: f₂ / f₁ = 2',
      explanation:
        'Weber–Fechner yasası gereği hem işitme şiddeti (dB) hem de perde algısı (oktav = log₂(f₂/f₁)) logaritmiktir.',
    },
    rules: [
      'Yükseklik = Sesin kalın veya ince olması · Süre = Kısa veya uzun çalınması.',
      'Gürlük = Hafif (p) veya kuvvetli (f) çalınması · Tını = Piyano, flüt, keman gibi enstrüman rengi.',
    ],
    drillTitle: 'Kalın Fa3, Orta Do (C4) ve İnce Do (C5) tuşlarına basarak ses yüksekliği farkını duyun:',
    midis: [53, 60, 72, 60],
    kind: 'basics',
    visualCards: [
      { big: '↕️', title: '1. Yükseklik', sub: 'Kalın Fa3 → İnce Fa5', demoAction: 'pitch_hl' },
      { big: '⏱️', title: '2. Süre', sub: 'Kısa vuruş → Uzun tutuş', demoAction: 'dur_sl' },
      { big: '🔊', title: '3. Gürlük', sub: 'Hafif (p) → Kuvvetli (f)', demoAction: 'dyn_pf' },
      {
        big: '🎨',
        title: '4. Tını (Ses Rengi)',
        sub: 'Aynı Do: Piyano vs Flüt vs Org',
        demoAction: 'timbre_cmp',
      },
    ],
  },
  {
    id: 'read-0-0c-pulse-kodaly',
    phase: 'Aşama 2 · Parmaklar, Ritim & İlk Melodi',
    stepNo: 7,
    title: '7. Ritim, Nabız & Tempo (Ta / Ti-Ti)',
    subtitle: 'Müziğin kalp atışı: eşit vuruşlarla ritim hissi kazanma',
    badge: 'Ritim & Bona',
    bookRef: 'Andre Mount — Ch. 2 (Rhythm & Pulse) · Kodály Metodu',
    intro:
      'Müzikte zaman, yürürken attığımız eşit adımlar gibi düzenli bir nabızla akar. Bu eşit vuruşlara Nabız (Pulse), şarkının hızına Tempo (BPM), vuruşların 4’erli gruplanmasına ise Ölçü denir.',
    deepTheory: [
      'Bir şarkının temposu 120 BPM ise her vuruşun süresi tam T_beat = 60 / 120 = 0.50 saniyedir. Bu vuruşlar genellikle 2’şerli, 3’erli veya 4’erli gruplara (Ölçü / Bar) bölünür; örneğin 4/4 ölçü, her ölçüde 4 tane dörtlük vuruş olduğunu ve 1. vuruşun güçlü vurgulandığını belirtir.',
      'Konservatuvar eğitiminde ritmi ve perdeyi aynı anda öğrenmek bilişsel yükü artırır. Bu yüzden önce "Bona" (ses yüksekliğini düşünmeden sadece ritim ve nota adıyla okuma) ve Kodály heceleri (Ta = 1 vuruş, Ti-Ti = yarım+yarım, Ta-a = 2 vuruş, Şş = sus) çalışılır.',
      'Ritim alt-bölümleri ikili ağaç (binary subdivision) yapısındadır: 1 Birlik = 2 İkilik = 4 Dörtlük = 8 Sekizlik = 16 Onaltılık.',
    ],
    formulaBox: {
      title: 'Tempo – Periyot İlişkisi & İkili Alt-Bölüm',
      equation: 'T_beat = 60 / BPM (sn)   |   T_nota = T_beat · (4 / payda)',
      explanation:
        '80 BPM’de bir dörtlük nota 0.75 sn, bir sekizlik nota 0.375 sn, bir ikilik nota 1.50 sn sürer.',
    },
    rules: [
      'Önce üstteki Metronom’u 76 BPM açın ve vuruşla senkronize olun.',
      'Kodály heceleri: Ta = 1 vuruş · Ti-Ti = iki hızlı yarım vuruş · Ta-a = 2 vuruş · Şş = sessiz.',
    ],
    drillTitle: 'Orta Do (C4) üzerinde metronomla birlikte 4 eşit vuruş (Ta–Ta–Ta–Ta) basın:',
    midis: [60, 60, 60, 60],
    durations: [1, 1, 1, 1],
    timeSignature: '4/4',
    rhythmPattern: {
      name: '4/4 Temel Nabız (Ta – Ta – Ta – Ta)',
      timeSig: '4/4',
      bpm: 76,
      beatOffsets: [0, 1, 2, 3],
      totalBeats: 4,
      labels: ['1 (Ta)', '2 (Ta)', '3 (Ta)', '4 (Ta)'],
    },
    kind: 'basics',
    visualCards: [
      { big: 'Ta', title: 'Dörtlük (1 vuruş)', sub: 'Tek normal adım', midi: 60 },
      { big: 'Ti-Ti', title: '2×Sekizlik (½+½)', sub: 'İki hızlı adım', midi: 60 },
      { big: 'Ta-a', title: 'İkilik (2 vuruş)', sub: 'Uzun tutulan ses', midi: 60 },
      { big: 'Şş', title: 'Dörtlük Sus', sub: '1 vuruş sessiz', demoAction: 'silence' },
    ],
  },
  {
    id: 'read-0-0d-sol-mi',
    phase: 'Aşama 2 · Parmaklar, Ritim & İlk Melodi',
    stepNo: 8,
    title: '8. İlk Melodin: Sol–Mi Aralığı & İlk Şarkıya Geçiş',
    subtitle: 'İnsan kulağının en doğal 2 notasıyla melodi çalma ve Neşeye Övgü’ye hazırlık',
    badge: 'İlk Melodi',
    bookRef: 'Kodály Relative Solfège · Andre Mount — Ch. 8 (Intervals & Consonance)',
    intro:
      'Artık notaların yerini ve 5 parmağını biliyorsun! Şimdi insan kulağının doğuştan en kolay tanıdığı iki ses olan "Sol – Mi" (5. ve 3. parmak) ile ilk küçük melodini çalacak, ardından dilersen tek tıkla ilk gerçek şarkına (Neşeye Övgü) geçebileceksin.',
    deepTheory: [
      'Sol4 (392.00 Hz) ile Mi4 (329.63 Hz) arasındaki frekans oranı 392 / 329.63 ≈ 1.1892 = 2^(3/12) olup doğal 6:5 = 1.20 oranına çok yakındır. Küçük tam sayı oranlarına yakın frekans çiftleri iç kulaktaki baziler zarda minimum vuruntu (beating / Helmholtz pürüzlülüğü) ürettiği için kulağa uyumlu (konsonant) gelir.',
      'Guguk kuşu çağrısı ve dünyanın hemen her kültüründeki çocuk tekerlemeleri bu doğal Sol–Mi aralığı üzerine kuruludur.',
    ],
    formulaBox: {
      title: 'Sol4 → Mi4 Frekans Oranı (Küçük Üçlü)',
      equation: 'f(G4) / f(E4) = 392.00 / 329.63 = 2^(3/12) ≈ 1.1892  (≈ 6/5)',
      explanation: '3 yarım seslik mesafe (300 cent) — kulağın ilk melodik referans aralığı.',
    },
    rules: [
      '5. parmak Sol (G4), 3. parmak Mi (E4) tuşuna gelir (arada Fa tuşunu atlıyoruz).',
      'Önce "Dinle" ile melodiyi kulağına yerleştir, ardından çalıp ilk gerçek şarkına geç!',
    ],
    drillTitle: 'Kodály Sol–Mi melodisini çalın (Sol–Mi–Sol–Mi–Sol–Sol–Mi):',
    midis: [67, 64, 67, 64, 67, 67, 64],
    fingerings: [5, 3, 5, 3, 5, 5, 3],
    kind: 'basics',
    visualCards: [
      { big: 'Sol', title: 'Sol (G4) · 5. Parmak', sub: 'Üst ses', midi: 67 },
      { big: 'Mi', title: 'Mi (E4) · 3. Parmak', sub: 'Alt ses (1 beyaz tuş atla)', midi: 64 },
    ],
  },

  // === AŞAMA 3: PORTE, SOLFEJ & ARMONİ MATEMATİĞİ ===
  {
    id: 'read-1-staff-clef',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 9,
    title: '9. Porte (Dizek) & Sol Anahtarı: Notaların Haritası',
    subtitle: '5 çizgi, 4 boşluk ve alttan 2. çizgideki Sol (G4) referansı',
    badge: 'Porte & Sol Anahtarı',
    bookRef: 'Andre Mount — Ch. 1 (The Staff & Treble Clef)',
    intro:
      'Porte (dizek), müziği kağıda döktüğümüz 5 çizgili haritadır: soldan sağa doğru okudukça zaman ilerler, notalar yukarı çıktıkça ses incelir ve aşağı indikçe kalınlaşır.',
    deepTheory: [
      '5 paralel çizgi ve aralarındaki 4 boşluk toplam 9 dikey koordinat sağlar. Bu eksenin başlangıç referansını (origin) tanımlayan işarete "Anahtar (Clef)" denir.',
      'Sol Anahtarı (Treble Clef / G-Clef, 𝄞) tarihsel olarak stilize bir "G" harfidir ve kıvrım merkezi alttan 2. çizgiyi (y = 2) işaret ederek o çizgiyi G4 (Sol4 = 392 Hz) olarak sabitler. Bu tek referans noktası, dizekteki tüm diğer çizgi ve aralıkların frekansını benzersiz biçimde tanımlar.',
    ],
    rules: [
      'Soldan sağa = Zaman ilerler · Aşağıdan yukarıya = Ses incelir.',
      'Sol Anahtarının kıvrıldığı 2. çizgi her zaman Sol (G4) notasıdır.',
    ],
    drillTitle: 'Referans çizgisi Sol (G4) ve komşuları Fa4–Sol4–La4 üzerinde porte pratiği:',
    midis: [67, 67, 65, 67, 69, 67],
    kind: 'guided',
  },
  {
    id: 'read-2-lines',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 10,
    title: '10. Portedeki 5 Çizgi Notası (Mi – Sol – Si – Re – Fa)',
    subtitle: 'Alttan üste 5 çizginin notalarını görsel hafızaya alma',
    badge: '5 Çizgi',
    bookRef: 'Andre Mount — Ch. 1 · Ferdinand Beyer — Op. 101',
    intro:
      'Portedeki 5 çizgi, alttan üste doğru birer nota atlayarak yükselir: 1. çizgi Mi, 2. çizgi Sol, 3. çizgi Si, 4. çizgi Re, 5. çizgi Fa. Bu 5 notayı ezberlediğinde notaların yarısını şimdiden okuyabilirsin!',
    deepTheory: [
      'Dikkat ederseniz bir çizgiden hemen üstündeki çizgiye çıkmak her zaman diyatonik olarak +2 basamak (3’lü aralık) demektir. Bu örüntü sayesinde tek tek saymak yerine 5 çizgiyi bir bütün blok olarak (Mi–Sol–Si–Re–Fa) görsel hafızaya kazıyabilirsiniz.',
      '3. çizgi (Si4) dizeğin geometrik orta eksenidir; tipografi kuralı gereği 3. çizginin altındaki notaların sapları yukarı, 3. çizgi ve üstündekilerin sapları aşağı çizilir.',
    ],
    rules: [
      '1. Çizgi: Mi4 · 2. Çizgi: Sol4 · 3. Çizgi: Si4 · 4. Çizgi: Re5 · 5. Çizgi: Fa5.',
      'Önce "Adlar Açık", ardından "Adlar Gizli" yaparak görsel hafızayı test edin.',
    ],
    drillTitle: '5 çizgi notasını alttan üste çıkıp tekrar inin:',
    midis: [64, 67, 71, 74, 77, 74, 71, 67, 64],
    fingerings: [1, 2, 3, 4, 5, 4, 3, 2, 1],
    kind: 'guided',
  },
  {
    id: 'read-3-spaces',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 11,
    title: '11. Portedeki 4 Boşluk Notası (Fa – La – Do – Mi / F–A–C–E)',
    subtitle: 'Çizgilerin arasındaki 4 boşluk ve akılda kalıcı F-A-C-E kısayolu',
    badge: '4 Boşluk',
    bookRef: 'Andre Mount — Ch. 1 (Treble Staff Spaces)',
    intro:
      '5 çizginin arasındaki 4 boşluk alttan üste Fa – La – Do – Mi notalarını taşır. Harf karşılıkları olan F–A–C–E ("yüz") kelimesi bu 4 boşluğu ömür boyu unutmamanı sağlar!',
    deepTheory: [
      'Çizgi notaları (E–G–B–D–F) ile aralık notaları (F–A–C–E) birbirinin içine geçerek kesintisiz diyatonik ekseni (E–F–G–A–B–C–D–E–F) oluşturur. F–A–C–E aynı zamanda bir "Fa Majör 7 (Fmaj7)" akorunun 4 sesidir.',
      'Hızlı deşifrede 1. aralık = Fa, 2. aralık = La (440 Hz), 3. aralık = İnce Do (C5), 4. aralık = Mi5 olarak anında tanınmalıdır.',
    ],
    rules: ['1. Boşluk: Fa4 (F) · 2. Boşluk: La4 (A) · 3. Boşluk: Do5 (C) · 4. Boşluk: Mi5 (E).'],
    drillTitle: '4 boşluk notasını (Fa–La–Do–Mi) çıkıp inin:',
    midis: [65, 69, 72, 76, 72, 69, 65],
    fingerings: [1, 2, 3, 5, 3, 2, 1],
    kind: 'guided',
  },
  {
    id: 'read-4-scale-step',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 12,
    title: '12. Do Majör Diyatonik Merdiveni (T–T–Y–T–T–T–Y)',
    subtitle: 'Majör gamın matematiksel yapısı ve 1 oktav akıcı okuma',
    badge: 'Majör Gam',
    bookRef: 'Andre Mount — Ch. 6 (Major Scales) · Thomas M. Fiore — Z₁₂ Scale Steps',
    intro:
      'Herhangi bir kök notadan başlayarak yarım ses cinsinden [2, 2, 1, 2, 2, 2, 1] (Tam–Tam–Yarım–Tam–Tam–Tam–Yarım) adımlarını izlediğinizde Majör Gam (İyonya Modu) elde edilir. Do (C) kökünden başlandığında tüm adımlar tam olarak beyaz tuşlara denk gelir.',
    deepTheory: [
      'Gamın 7 derecesi fonksiyonel armonide özel adlar taşır: I. Eksen (Tonic — Do), IV. Alt-Çeken (Subdominant — Fa), V. Çeken (Dominant — Sol) ve VII. Yeden (Leading Tone — Si, yarım sesle Do’ya çekilir).',
      'Portede ardışık çizgi–aralık–çizgi hareketi her zaman diyatonik olarak +1 derece ilerlemek demektir.',
    ],
    formulaBox: {
      title: 'Majör & Doğal Minör Gam Vektörleri (Yarım Ses)',
      equation: 'Majör: [2, 2, 1, 2, 2, 2, 1] (Σ=12)   |   Minör: [2, 1, 2, 2, 1, 2, 2] (Σ=12)',
      explanation: 'İki vektörün de toplamı 12 yarım sestir (1 tam oktav).',
    },
    rules: [
      'İki Aşamalı Başparmak Geçişi: Önce sadece ilk 4 notayı (Do[1]–Re[2]–Mi[3] → başparmak alttan Fa[1]) 3 kez yavaşça tekrar et, bileğin zıplamasın.',
      'Geçiş rahatlayınca tam oktavı çıkarken 1–2–3–1–2–3–4–5, inerken 5–4–3–2–1–3–2–1 parmaklarıyla çal.',
    ],
    drillTitle: 'Do4 → Do5 → Do4 tam oktav merdivenini porteden okuyup çalın:',
    midis: [60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62, 60],
    durations: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    fingerings: [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1],
    timeSignature: '4/4',
    rhythmPattern: {
      name: '4/4 Sabit Gam Nabzı (Eşit Dörtlükler — Başparmak Geçişinde Hızlanma!)',
      timeSig: '4/4',
      bpm: 76,
      beatOffsets: [0, 1, 2, 3],
      totalBeats: 4,
      labels: ['Do (1)', 'Re (2)', 'Mi (3)', 'Fa (1-alt!)'],
    },
    kind: 'guided',
  },
  {
    id: 'read-5-ledgers',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 13,
    title: '13. Ek Çizgiler (Ledger Lines) & Geniş Aralık Okuma',
    subtitle: 'Dizek sınırları dışındaki kalın (F3–C4) ve ince (G5–C6) bölge',
    badge: 'Ek Çizgiler',
    bookRef: 'Andre Mount — Ch. 1 (Ledger Lines)',
    intro:
      '5 çizgilik porte yalnızca E4–F5 (1.1 oktav) bandını kapsar. Casio SA-11’in tam 2.5 oktavlık (F3–C6) aralığını göstermek için dizeğin altına ve üstüne gerektiği kadar kısa ek çizgi eklenir.',
    deepTheory: [
      'Aşağıya doğru ek çizgiler: 1. alt ek çizgi = C4 (Orta Do), 2. alt ek çizgi = A3 (La3), 3. alt ek çizgi = F3 (SA-11’in en sol tuşu!).',
      'Yukarıya doğru ek çizgiler: 1. üst ek çizgi = A5 (La5), 2. üst ek çizgi = C6 (SA-11’in en sağ tuşu!).',
      'Bu 5 ek çizgi çapasını (F3, A3, C4, A5, C6) ezberlediğinizde Casio SA-11’in tüm 32 tuşunu portede anında tanırsınız.',
    ],
    rules: ['Alt ek çizgiler: C4 (1), A3 (2), F3 (3) · Üst ek çizgiler: A5 (1), C6 (2).'],
    drillTitle: 'Orta Do, Re4, kalın La3–Fa3 ve üst ek çizgiler La5–Do6 pratiği:',
    midis: [60, 62, 60, 57, 53, 60, 81, 84],
    fingerings: [1, 2, 1, 2, 5, 1, 4, 5],
    kind: 'guided',
  },
  {
    id: 'read-6-accidentals',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 14,
    title: '14. Değiştirici İşaretler (♯, ♭, ♮) & Anarmonik Eşdeğerlik',
    subtitle: 'Kromatik değişim, ölçü içi geçerlilik kuralı ve siyah tuşlar',
    badge: 'Kromatik Sistem',
    bookRef: 'Andre Mount — Ch. 1 (Accidentals) · Thomas M. Fiore — Semitone Arithmetic',
    intro:
      'Porte yalnızca 7 diyatonik dereceyi temsil eder; aradaki 5 kromatik yarım sesi (siyah tuşları) göstermek için notanın soluna değiştirici işaretler (accidentals) yazılır.',
    deepTheory: [
      'Diyez (♯): Notayı +1 yarım ses (+100 cent) inceltir. Bemol (♭): Notayı −1 yarım ses (−100 cent) kalınlaştırır. Natürel / Bekar (♮): Önceki diyez veya bemol etkisini iptal eder.',
      'Anarmonik Eşdeğerlik: 12-TET eşit temperamanda C♯4 ile D♭4 fiziksel olarak aynı tuş ve aynı frekanstır (277.18 Hz); ancak armonik bağlama (gama) göre farklı yazılırlar.',
      'Ölçü Kuralı: Bir ölçü içinde bir notaya konulan ♯/♭ işareti, aksi ♮ ile belirtilmedikçe o ölçü bitene kadar aynı oktavdaki o nota için geçerli kalır.',
    ],
    rules: ['♯ = +1 yarım ses (sağa) · ♭ = −1 yarım ses (sola) · ♮ = iptal.'],
    drillTitle:
      'Doğal nota, diyez (♯) ve bemol (♭) işaretlerini aynı kromatik dizide okuyup çalın (C–C♯–D–E♭–E–F–F♯–G–A♭–A–B♭–B):',
    midis: [60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71],
    accidentalStyle: 'flat',
    noteSpellings: [null, 'sharp', null, 'flat', null, null, 'sharp', null, 'flat', null, 'flat', null],
    kind: 'guided',
  },
  {
    id: 'read-7-intervals',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 15,
    title: '15. Aralıklar (Intervals) & Akustik Konsonans Matematiği',
    subtitle: '2’li, 3’lü, 4’lü, 5’li ve Oktav: Oranlar ve Hızlı Göreceli Okuma',
    badge: 'Aralık & Armoni',
    bookRef: 'Andre Mount — Ch. 8 (Intervals) · Thomas M. Fiore — Interval Ratios',
    intro:
      'İki nota arasındaki mesafeye Aralık (Interval) denir. Hem akustik uyum (konsonans) hem de hızlı deşifre (göreceli okuma) tamamen aralık bilgisine dayanır.',
    deepTheory: [
      'Akustik Konsonans Hiyerarşisi (Helmholtz): İki sesin frekans oranı ne kadar küçük tam sayılardan oluşuyorsa üst harmonikleri o kadar çok örtüşür ve kulağa uyumlu gelir: Oktav (2:1) > Tam Beşli (3:2) > Tam Dörtlü (4:3) > Büyük Üçlü (5:4) > Küçük Üçlü (6:5).',
      'Hızlı Okuma Kuralı: Çizgi → komşu aralık = 2’li (yan beyaz tuş). Çizgi → komşu çizgi (veya aralık → komşu aralık) = 3’lü (1 beyaz tuş atla). Çizgi → 2 üst çizgi = 5’li (3 beyaz tuş atla).',
    ],
    formulaBox: {
      title: 'Temel Aralıkların Yarım Ses & Frekans Oranları',
      equation: 'M3 (4 ys): 5/4=1.25  |  P4 (5 ys): 4/3=1.33  |  P5 (7 ys): 3/2=1.50  |  P8 (12 ys): 2/1',
      explanation:
        '12-TET değerleri (2^(k/12)) bu doğal tam sayı oranlarına çok yakın kalarak tüm tonlarda akor kurmamızı sağlar.',
    },
    rules: [
      'Notayı tek tek hecelemek yerine bir önceki notaya göre "adım mı, 3’lü mü, 5’li mi?" diye okuyun.',
      'Büyük vs Küçük Farkı: Do→Mi (4 yarım ses, Büyük 3’lü) parlak/neşeli; Do→Mi♭ (3 yarım ses, Küçük 3’lü) hüzünlü tınlar.',
    ],
    drillTitle:
      'Do4 kökünden Büyük/Küçük 2’li, Büyük/Küçük 3’lü, 4’lü, 5’li ve Oktav aralıklarını karşılaştırın:',
    midis: [60, 62, 60, 61, 60, 64, 60, 63, 60, 65, 60, 67, 60, 72],
    fingerings: [1, 2, 1, 2, 1, 3, 1, 3, 1, 4, 1, 5, 1, 5],
    accidentalStyle: 'flat',
    kind: 'guided',
  },
  {
    id: 'read-8-durations',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 16,
    title: '16. Nota Süreleri, Noktalı Notalar & Metronom Disiplini',
    subtitle: 'İkili süre ağacı, nokta (+%50 süre) ve gerçek nota başları',
    badge: 'Ritim Teorisi',
    bookRef: 'Andre Mount — Ch. 2 (Rhythmic Duration & Dots)',
    intro:
      'Portede notanın şekli ikili (2^k) süre oranlarını kodlar. Bir notanın sağına konulan nokta (örn. Noktalı İkilik 𝅗𝅥.) ise o notanın süresini kendi değerinin yarısı kadar (%50) uzatır: T_noktalı = 1.5 × T.',
    deepTheory: [
      'Aşağıdaki portede 4 temel nota şekli gerçek tipografisiyle çizilmiştir: Birlik (içi boş, sapsız = 4 vuruş), İkilik (içi boş, saplı = 2 vuruş), Dörtlük (içi dolu, saplı = 1 vuruş) ve Sekizlik (içi dolu, çengelli = 0.5 vuruş).',
      'İyi bir müzisyen ile amatör arasındaki en büyük fark hız değil, ritmik kararlılıktır. Üstteki Metronom’u 72 BPM’e alıp her notayı tam süresi boyunca basılı tutarak çalışın.',
    ],
    formulaBox: {
      title: 'Süre Oranları & Noktalı Nota Kuralı',
      equation: 'Birlik(4) = 2·İkilik(2) = 4·Dörtlük(1) = 8·Sekizlik(0.5)   |   Noktalı = 1.5 × T',
      explanation: 'Örn. Noktalı ikilik = 2 + 1 = 3 vuruş (3/4 vals ölçüsünün tamamını doldurur).',
    },
    rules: ['Metronomla birlikte önce "Dinle", sonra kendi elinizle süreleri koruyarak çalın.'],
    drillTitle:
      '4/4 ölçüde 4 tam ölçü: Birlik(4) | Noktalı İkilik(3)+Dörtlük(1) | Noktalı Dörtlük(1.5)+Sekizlik(0.5)+İkilik(2) | İkilik(2)+İkilik(2):',
    midis: [60, 64, 67, 65, 64, 62, 64, 60],
    durations: [4, 3, 1, 1.5, 0.5, 2, 2, 2],
    timeSignature: '4/4',
    restsDemo: {
      caption:
        '3 tam 4/4 ölçüde Es (Sus) İşaretleri: Ölçü 1 (Dörtlük Es + Sekizlik Es) | Ölçü 2 (İkilik Es = 3. çizgi üstü) | Ölçü 3 (Birlik Es = 4. çizgi altı)',
      sequence: [60, null, 64, null, 67, 72, null, null],
      durations: [1, 1, 0.5, 0.5, 1, 2, 2, 4],
      timeSignature: '4/4',
    },
    rhythmPatterns: [
      {
        name: 'Bölüm A · Temel Süreler (İkilik + Dörtlük: Ta-a – Ta – Ta)',
        timeSig: '4/4',
        bpm: 72,
        beatOffsets: [0, 2, 3],
        totalBeats: 4,
        labels: ['1–2 (Ta-a · 2 vuruş)', '3 (Ta · 1 vuruş)', '4 (Ta · 1 vuruş)'],
      },
      {
        name: 'Bölüm B · Sekizlik & 3. Vuruş Es (Ta – Ti-Ti – [Es] – Ta)',
        timeSig: '4/4',
        bpm: 72,
        beatOffsets: [0, 1, 1.5, 3],
        restOffsets: [2],
        totalBeats: 4,
        labels: ['1 (Ta)', '2 (Ti)', 've (Ti)', '3 (Es!)', '4 (Ta)'],
      },
    ],
    kind: 'durations',
  },

  // === AŞAMA 4: DEŞİFRE & KULAK SINAVI ===
  {
    id: 'read-9-measure',
    phase: 'Aşama 4 · Deşifre & Kulak Sınavı',
    stepNo: 17,
    title: '17. 4-Notalık Ölçü Deşifresi (İleri Okuma / Look-Ahead)',
    subtitle: 'Gerçek partisyon okuma refleksi — sonsuz rastgele ölçü üreteci',
    badge: 'Ölçü Deşifresi',
    bookRef: 'Beyer Op. 101 & Dandelot Deşifre Tekniği',
    intro:
      'Akıcı deşifre (sight-reading) tek nota değil, grup/ölçü okuma becerisidir. Sistem size her seferinde 4 notalık yeni bir ölçü üretir; 4 notayı hatasız çaldığınızda kesintisiz yeni ölçü gelir.',
    deepTheory: [
      'Bilişsel müzik psikolojisinde "Eye-Hand Span" (göz-el mesafesi) kuralı: Usta piyanistler 1. notayı çalarken gözleri çoktan 2. ve 3. notayı tarar. Bu alıştırmada her notayı basarken gözünüzü bir sonraki notaya kaydırmaya çalışın.',
    ],
    rules: ['Adlar Gizli + 3D İpucu Kapalı modunda arka arkaya 3 ölçü tamamlamak hedefinizdir.'],
    drillTitle: '4 notalık canlı ölçüyü soldan sağa kesintisiz çalın:',
    midis: [60, 62, 64, 67],
    kind: 'measure',
  },
  {
    id: 'read-10-quiz',
    phase: 'Aşama 4 · Deşifre & Kulak Sınavı',
    stepNo: 18,
    title: '18. Deşifre & Kulak Sınavı Laboratuvarı (Solfej, Aralık & Akor)',
    subtitle: 'Görsel nota okuma + tek nota, aralık (m2–P8) ve akor rengi kulak sınavı',
    badge: 'Sınav & Kulak',
    bookRef: 'ABRSM Aural Training & Konservatuvar Solfej Sınavı',
    intro:
      'Temel nota okuma ve kulak reflekslerini 4 canlı sınav modunda test et: Gözle Deşifre (Sol & Fa Anahtarı), Tek Nota Kulak, Aralık Kulak (m2–P8) ve Akor Rengi (Maj/Min/7’li/sus4)!',
    deepTheory: [
      'Gözle Deşifre modu görsel korteks → motor korteks (porte → parmak) yolunu; Kulak Eğitimi modu ise işitsel korteks → motor korteks (frekans → parmak) yolunu güçlendirir. İkisini günde 5’er dakika çalışmak müzikal gelişimi katlar.',
    ],
    rules: ['Üst üste 5 doğru seri (streak) yakaladığınızda bu adım tamamlanır.'],
    drillTitle: 'Canlı sınav:',
    midis: [60],
    kind: 'quiz',
  },

  // === AŞAMA 5: EKSİKSİZ MÜZİK TEORİSİ (ANDRE MOUNT & FİORE KAYNAKLI) ===
  {
    id: 'read-11-bass-clef',
    phase: 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni',
    stepNo: 19,
    title: '19. Bas (Fa) Anahtarı & Büyük Porte (Sol El Okuma)',
    subtitle: 'Piyano notalarında sol elin okuduğu kalın sesler ve Büyük Porte',
    badge: 'Fa Anahtarı',
    bookRef: 'Andre Mount — Ch. 5 (Bass Clef & Grand Staff, s. 58–62) · Beyer Op. 101',
    intro:
      'Gerçek piyano notaları tek porteden değil, üst üste bağlı iki porteden (Büyük Porte) oluşur: üstteki Sol Anahtarı sağ eli, alttaki Fa (Bas) Anahtarı ise kalın sesleri çalan sol eli gösterir.',
    deepTheory: [
      'Fa Anahtarı (𝄢) iki noktasının arasına alttan 4. çizgiyi alır ve bu çizgiyi Orta Do’nun hemen altındaki Fa3 (F3 = 174.6 Hz) olarak sabitler.',
      'Büyük Portede (Grand Staff) üstteki Sol Anahtarı ile alttaki Fa Anahtarını birbirine bağlayan görünmez köprü Orta Do (C4)’tür: Sol anahtarının alt 1. ek çizgisi ile Fa anahtarının üst 1. ek çizgisi tamamen aynı Orta Do tuşudur!',
      'Fa anahtarının 5 çizgisi alttan üste Sol–Si–Re–Fa–La (G2–B2–D3–F3–A3), 4 boşluğu ise La–Do–Mi–Sol (A2–C3–E3–G3) şeklindedir. Casio SA-11’in en sol bölgesi olan F3–C4 aralığı Fa anahtarının üst kısmına denk gelir.',
    ],
    formulaBox: {
      title: 'Büyük Porte Simetrisi (Orta Do Köprüsü)',
      equation:
        'Fa Anahtarı 4. Çizgi = F3 (174.6 Hz)  ←  Orta Do (C4 = 261.6 Hz)  →  Sol Anahtarı 2. Çizgi = G4 (392.0 Hz)',
      explanation:
        'Orta Do (C4), hem Sol anahtarının 5. derece altında (G4 → C4 = -7 yarım ses) hem de Fa anahtarının 5. derece üstünde (F3 → C4 = +7 yarım ses) tam simetrik merkezdir.',
    },
    rules: [
      'Fa Anahtarı (𝄢) alttan 4. çizgiyi Fa3 (F3) olarak sabitler.',
      'Orta Do (C4), sağ el (Sol anahtarı) ile sol elin (Fa anahtarı) buluştuğu tam orta noktadır.',
      'Casio SA-11’in en solundaki F3–B3 tuşları sol el eşlikleri için mükemmeldir.',
    ],
    drillTitle:
      'Fa (Bas) Anahtarlı portede Casio SA-11 sol el bölgesini (F3 → G3 → A3 → B3 → C4) okuyup çalın:',
    midis: [53, 55, 57, 59, 60, 59, 57, 55, 53],
    fingerings: [5, 4, 3, 2, 1, 2, 3, 4, 5],
    clef: 'bass',
    grandStaffDemo: {
      caption:
        'Büyük Porte (Grand Staff): Üstte Sağ El (Sol Anahtarı) + Altta Sol El (Fa Anahtarı) — Orta Do (C4) tam köprü!',
      trebleMidis: [60, 62, 64, 65, 67],
      bassMidis: [53, 55, 57, 59, 60],
      trebleFingerings: [1, 2, 3, 4, 5],
      bassFingerings: [5, 4, 3, 2, 1],
    },
    kind: 'guided',
    visualCards: [
      { big: '𝄢', title: 'Fa3 (F3)', sub: 'Fa Anahtarı 4. çizgi (174.6 Hz)', midi: 53 },
      { big: 'Sol3', title: 'G3', sub: 'Fa Anahtarı 4. boşluk', midi: 55 },
      { big: 'La3', title: 'A3', sub: 'Fa Anahtarı 5. çizgi', midi: 57 },
      { big: 'Do4', title: 'Orta Do (C4)', sub: 'İki portenin köprüsü!', midi: 60 },
    ],
  },
  {
    id: 'read-12-minor-scales',
    phase: 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni',
    stepNo: 20,
    title: '20. Minör Gamlar (Doğal, Armonik, Melodik) & İlgili Minör',
    subtitle: 'Duygusal ve hüzünlü şarkıların formülü: La Minör (T–Y–T–T–Y–T–T)',
    badge: 'Minör Gam',
    bookRef: 'Andre Mount — Ch. 7 & Ch. 16 (Minor Scales & Variants, s. 79, 196)',
    intro:
      'Majör gam neşeli ve parlak duyulurken, duygusal, hüzünlü veya dramatik şarkıların neredeyse tamamı Minör gamdan yazılır. Üstelik hiç siyah tuşa basmadan, sadece La’dan La’ya beyaz tuşlarla Doğal La Minör gamını çalabilirsin!',
    deepTheory: [
      'Doğal Minör gamın aralık formülü T–Y–T–T–Y–T–T (yarım ses olarak [2, 1, 2, 2, 1, 2, 2]) şeklindedir. Do Majör ile La Minör tamamen aynı beyaz tuşları paylaşır; bu yüzden La Minör, Do Majör’ün "İlgili Minörü"dür (her majör gamın 6. derecesi ilgili minörünü verir).',
      'Armonik Minör: Doğal minörün 7. derecesi yarım ses tizleştirilir (La Minör’de Sol → Sol♯). Bu değişiklik 7. dereceyi güçlü bir "yeden ses" (leading tone) yapar ve Doğu/klasik müziğe özgü dramatik 3 yarım seslik (Fa–Sol♯) bir renk yaratır.',
      'Melodik Minör: Çıkarken 6. ve 7. dereceler yarım ses tizleştirilir (Fa♯, Sol♯), inerken doğal minöre dönülür. Böylece melodiler daha akıcı ve pürüzsüz duyulur.',
    ],
    formulaBox: {
      title: 'Doğal & Armonik Minör Vektörleri (Yarım Ses)',
      equation: 'Doğal Minör: [2, 1, 2, 2, 1, 2, 2]   |   Armonik Minör: [2, 1, 2, 2, 1, 3, 1]',
      explanation:
        'Majör gam [2,2,1,2,2,2,1] dizisinin 6. elemandan döngüsel kaydırılması Doğal Minörü verir. Armonik minördeki "3" adımı (artık ikili) o karakteristik dramatik tınıyı doğurur.',
    },
    rules: [
      'La (A3 veya A4)’ten başlayıp sadece beyaz tuşlarla çıkmak = Doğal La Minör.',
      'Sol yerine Sol♯ (G♯) basarsan = Armonik La Minör (dramatik klasik/oryantal renk).',
      'Her majör tonun 3 yarım ses aşağısı onun ilgili minörüdür (Do Majör ↔ La Minör).',
    ],
    drillTitle: 'Doğal La Minör (A4→A5) ve ardından Armonik dokunuşlu (G♯5→A5) diziyi çalın:',
    midis: [69, 71, 72, 74, 76, 77, 79, 81, 80, 81],
    fingerings: [1, 2, 3, 1, 2, 3, 4, 5, 4, 5],
    kind: 'guided',
    visualCards: [
      { big: 'Am', title: 'Doğal La Minör', sub: 'La–Si–Do–Re–Mi–Fa–Sol–La', midi: 69 },
      { big: 'G♯5', title: 'Yeden Ses (Armonik)', sub: 'Sol♯5 → La5 güçlü çekimi', midi: 80 },
      { big: 'C ↔ Am', title: 'İlgili Tonlar', sub: 'Aynı beyaz tuşlar, farklı merkez', midi: 60 },
    ],
  },
  {
    id: 'read-13-circle-fifths',
    phase: 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni',
    stepNo: 21,
    title: '21. Ton Donanımları & Beşliler Çemberi (Circle of Fifths)',
    subtitle: 'Bir şarkının başındaki diyez/bemollerden tonunu 1 saniyede anlamak',
    badge: 'Beşliler Çemberi',
    bookRef: 'Andre Mount — Ch. 8–10 (Key Signatures & Circle of Fifths, s. 81–104) · Fiore',
    intro:
      'Bir notanın en başında, Sol anahtarının hemen yanında 1, 2 veya 3 tane diyez/bemol görürsün. Buna "Ton Donanımı" denir. Beşliler Çemberi ise tüm 12 müzik tonunu bir saat kadranı gibi düzenleyen müziğin periyodik tablosudur!',
    deepTheory: [
      'Beşliler Çemberinde saat yönünde her adım bir Tam Beşli (+7 yarım ses) yukarı çıkar ve gamımıza tam 1 yeni diyez ekler: Do (0) → Sol (1♯: Fa♯) → Re (2♯: Fa♯, Do♯) → La (3♯) → Mi (4♯)...',
      'Saat yönünün tersine her adım bir Tam Dörtlü (+5 yarım ses) ilerler ve 1 yeni bemol ekler: Do (0) → Fa (1♭: Si♭) → Si♭ (2♭: Si♭, Mi♭) → Mi♭ (3♭)...',
      'Matematiksel mucize: 7 ile 12 aralarında asal olduğu için (ebob(7,12) = 1), ℤ₁₂ grubunda +7 ekleyerek 12 adımda tüm 12 tonu hiç tekrar etmeden gezer ve tekrar Do’ya dönersin!',
    ],
    formulaBox: {
      title: 'Beşliler Çemberi Grup Üreteci (ℤ₁₂)',
      equation: 'k_n = (7 · n) mod 12   (n = 0..11)   |   Diyez Sırası: Fa – Do – Sol – Re – La – Mi – Si',
      explanation:
        'Bemol sırası diyez sırasının tam tersidir: Si – Mi – La – Re – Sol – Do – Fa. En son diyezin yarım ses üstü majör tonu verir (ör. son diyez Fa♯ → Sol Majör!).',
    },
    rules: [
      'Donanımda 0 işaret = Do Majör (veya La Minör).',
      '1 Diyez (Fa♯) = Sol Majör · 1 Bemol (Si♭) = Fa Majör.',
      'Meraklısına panelindeki interaktif Beşliler Çemberi saatine tıklayarak tüm komşu tonları keşfet!',
    ],
    drillTitle: 'Sol Majör gamını (donanımda 1♯ = Fa♯!) çalarak ton donanımını deneyimleyin:',
    midis: [67, 69, 71, 72, 74, 76, 78, 79],
    fingerings: [1, 2, 3, 1, 2, 3, 4, 5],
    keySignature: 'G',
    kind: 'guided',
    visualCards: [
      { big: 'C (0)', title: 'Do Majör', sub: 'İşaretsiz · Saat 12', midi: 60 },
      { big: 'G (1♯)', title: 'Sol Majör (Fa♯)', sub: '1 Diyez · Saat 1', midi: 67 },
      { big: 'F (1♭)', title: 'Fa Majör (Si♭)', sub: '1 Bemol · Saat 11', midi: 65 },
      { big: 'D (2♯)', title: 'Re Majör (F♯, C♯)', sub: '2 Diyez · Saat 2', midi: 62 },
    ],
  },
  {
    id: 'read-14-triads',
    phase: 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni',
    stepNo: 22,
    title: '22. Üçlü Akorlar (Majör, Minör, Eksik, Artık) & Çevrimler',
    subtitle: '3 notayla nasıl akor kurulur? Şarkılara zengin eşlik yapmanın temeli',
    badge: 'Akorlar (Triad)',
    bookRef: 'Andre Mount — Ch. 13 (Triads & Inversions, s. 134–148) · Fiore (PLR)',
    intro:
      'Tek tek notalar "melodi", aynı anda basılan 3 veya daha fazla uyumlu nota ise "akor" (armoni) oluşturur. Bütün pop, rock ve klasik şarkıların temelinde 4 çeşit üçlü akor (Triad) yatar.',
    deepTheory: [
      'Bir üçlü akor; Kök + 3’lü + 5’li notalarının üst üste dizilmesiyle kurulur. Aralarındaki yarım ses mesafesi akorun duygusunu belirler:\n• Majör Akor (4 + 3 yarım ses): Parlak, mutlu, sağlam (ör. Do–Mi–Sol = C).\n• Minör Akor (3 + 4 yarım ses): Hüzünlü, derin, duygusal (ör. La–Do–Mi = Am).\n• Eksik / Diminished (3 + 3 yarım ses): Gerilimli, gizemli (ör. Si–Re–Fa = B°).\n• Artık / Augmented (4 + 4 yarım ses): Rüyamsı, havada asılı (ör. Do–Mi–Sol♯ = C+).',
      'Akor Çevrimleri (Inversions): Do Majör akorunu illa Do–Mi–Sol sırasıyla basmak zorunda değilsin! Do’yu en üste taşıyıp Mi–Sol–Do (1. çevrim) veya Sol–Do–Mi (2. çevrim) basarsan elin klavyede çok az hareket eder ve akor geçişleri ipek gibi pürüzsüz olur.',
    ],
    formulaBox: {
      title: '4 Temel Üçlü Akorun Yarım Ses Formülleri',
      equation: 'Majör: [0, 4, 7]  |  Minör: [0, 3, 7]  |  Eksik (°): [0, 3, 6]  |  Artık (+): [0, 4, 8]',
      explanation:
        'Dikkat et: Majör [0,4,7] ile Minör [0,3,7] arasındaki tek fark ortadaki 3. notanın sadece 1 yarım ses (1 tuş) sola kaymasıdır!',
    },
    rules: [
      'Majör Akor = Kök + 4 yarım ses + 3 yarım ses (mutlu/parlak).',
      'Minör Akor = Kök + 3 yarım ses + 4 yarım ses (hüzünlü/sıcak).',
      'Akorun notalarını sırayla tek tek çalmaya "Arpej" (kırık akor) denir.',
    ],
    drillTitle:
      'Majör (C, G), Minör (Cm, Am), Eksik (B°) ve Artık (C+) üçlü akorlarını arpejle veya aynı anda 3 tuşa basarak çalışın:',
    midis: [60, 64, 67, 60, 63, 67, 69, 72, 76],
    fingerings: [1, 3, 5, 1, 3, 5, 1, 3, 5],
    accidentalStyle: 'flat',
    chordDrills: [
      { symbol: 'C', name: 'Do Majör', midis: [60, 64, 67], hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)' },
      { symbol: 'Cm', name: 'Do Minör', midis: [60, 63, 67], hint: 'Do4 + Mi♭4 + Sol4 (PC: A + E + G)' },
      { symbol: 'Am', name: 'La Minör', midis: [57, 60, 64], hint: 'La3 + Do4 + Mi4 (PC: C + A + D)' },
      { symbol: 'G', name: 'Sol Majör', midis: [67, 71, 74], hint: 'Sol4 + Si4 + Re5 (PC: G + J + L)' },
      {
        symbol: 'B°',
        name: 'Si Eksik (dim)',
        midis: [59, 62, 65],
        hint: 'Si3 + Re4 + Fa4 (PC: V + S + F) — gerilimli!',
      },
      {
        symbol: 'C+',
        name: 'Do Artık (aug)',
        midis: [60, 64, 68],
        hint: 'Do4 + Mi4 + Sol♯4 (PC: A + D + Y) — rüya gibi!',
        accidentalStyle: 'sharp',
      },
    ],
    grandStaffDemo: {
      caption:
        'İki El Köprü Pratiği (Kolay · Tamamen Beyaz Tuşlar): Sol el tek kök bas (Do4–Fa3–Sol3–Do4), sağ el basit üst sesler!',
      trebleMidis: [64, 69, 71, 72],
      bassMidis: [60, 53, 55, 60],
      trebleFingerings: [1, 3, 4, 5],
      bassFingerings: [1, 5, 4, 1],
    },
    kind: 'guided',
    visualCards: [
      { big: 'C', title: 'Do Majör [0,4,7]', sub: 'Do – Mi – Sol (Parlak)', midi: 60 },
      { big: 'Cm', title: 'Do Minör [0,3,7]', sub: 'Do – Mi♭ – Sol (Hüzünlü)', midi: 63 },
      { big: 'Am', title: 'La Minör [0,3,7]', sub: 'La – Do – Mi (Sıcak)', midi: 69 },
      { big: 'G', title: 'Sol Majör [0,4,7]', sub: 'Sol – Si – Re (Güçlü)', midi: 67 },
    ],
  },
  {
    id: 'read-15-harmony',
    phase: 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni',
    stepNo: 23,
    title: '23. Yedili Akorlar, Fonksiyonel Armoni (I–IV–V–I) & Kadanslar',
    subtitle: 'Şarkılarda akorlar neden birbirini takip eder? Gerilim ve çözülüm sanatı',
    badge: 'Armoni & Kadans',
    bookRef: 'Andre Mount — Ch. 18, 19 & 22 (Seventh Chords, Cadences & Function, s. 210–279)',
    intro:
      'Hiç düşündün mü: bazı akor dizileri kulağa "evde huzurlu" gelirken bazıları sanki "bir yere varmak istiyormuş gibi" gerilim yaratır? İşte buna Fonksiyonel Armoni denir — tüm bestelerin gizli hikayesi buradadır.',
    deepTheory: [
      'Bir gamdaki akorlar 3 ana göreve (fonksiyona) ayrılır:\n1) Tonik (I — ör. Do Majör): "Ev" duygusudur, dinlenme ve bitiş noktasıdır.\n2) Subdominant / Pre-Dominant (IV — Fa Majör veya ii — Re Minör): Evden çıkıp yolculuğa başlama, hareket duygusudur.\n3) Dominant (V — Sol Majör veya V7 — Sol7): En yüksek gerilim noktasıdır; içindeki Si (yeden ses) ve Fa notaları kulağı mıknatıs gibi tekrar Tonik (I — Do Majör) akoruna çeker!',
      'Kadans (Müzikal Noktalama): V → I geçişi (Tam Kadans) cümlenin sonundaki kesin noktadır. IV → I geçişi (Plagal / "Amin" Kadansı) yumuşak bir kapanıştır. V üzerinde durmak (Yarım Kadans) ise virgül veya soru işareti gibidir.',
      'Popüler müziğin en ünlü akor yürüyüşü I – V – vi – IV (Do Majör’de: C – G – Am – F) yüzlerce hit şarkının omurgasıdır!',
    ],
    formulaBox: {
      title: 'Fonksiyonel Armoni Akışı & Dominant 7 (V7) Gerilimi',
      equation:
        'Tonik (I: C)  →  Pre-Dominant (IV: F / ii: Dm)  →  Dominant (V7: G–B–D–F)  ⇒  Çözülüm (I: C)',
      explanation:
        'G7 akorundaki B–F aralığı (6 yarım ses = triton) akustik gerilim yaratır ve en yakın yarım ses adımlarıyla (B→C, F→E) Do Majör akoruna çözülür.',
    },
    rules: [
      'I (Tonik) = Ev · IV (Subdominant) = Yolculuk · V / V7 (Dominant) = Eve dönüş gerilimi.',
      'V → I geçişi (Sol → Do) müziğin en güçlü bitiş cümlesidir (Tam Kadans).',
      'Üçlü akorun üstüne bir 3’lü daha eklersen Yedili Akor (ör. Cmaj7, G7, Dm7) elde edersin.',
    ],
    drillTitle:
      'Temel fonksiyonel kadansı (I: C → IV: F → V: G → I: C arpejle; Akor modunda V7: G7 dahil aynı anda basarak) çalın:',
    midis: [60, 64, 67, 65, 69, 72, 67, 71, 74, 72],
    fingerings: [1, 3, 5, 1, 3, 5, 1, 3, 5, 5],
    chordDrills: [
      { symbol: 'I · C', name: 'Tonik (Ev)', midis: [60, 64, 67], hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)' },
      {
        symbol: 'IV · F',
        name: 'Subdominant (Hareket)',
        midis: [65, 69, 72],
        hint: 'Fa4 + La4 + Do5 (PC: F + H + K)',
      },
      {
        symbol: 'V · G',
        name: 'Dominant (Gerilim)',
        midis: [67, 71, 74],
        hint: 'Sol4 + Si4 + Re5 (PC: G + J + L)',
      },
      {
        symbol: 'V7 · G7',
        name: 'Dominant 7 (Güçlü Çekim)',
        midis: [55, 59, 62, 65],
        hint: 'Sol3 + Si3 + Re4 + Fa4 (PC: X + V + S + F)',
      },
      {
        symbol: 'I · C',
        name: 'Tam Kadans Çözülümü',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 — Eve dönüş!',
      },
    ],
    grandStaffDemo: {
      caption:
        'İki El I–IV–V–I Kadans Köprüsü: Sol el kök baslar (Do4–Fa3–Sol3–Do4), sağ el melodik çözülüm (Mi4–Fa4–Sol4–Do5)',
      trebleMidis: [64, 65, 67, 72],
      bassMidis: [60, 53, 55, 60],
      trebleFingerings: [1, 2, 3, 5],
      bassFingerings: [1, 5, 4, 1],
    },
    kind: 'guided',
    visualCards: [
      { big: 'I (C)', title: 'Tonik · Ev', sub: 'Do – Mi – Sol (Huzur)', midi: 60 },
      { big: 'IV (F)', title: 'Subdominant · Hareket', sub: 'Fa – La – Do (Açılım)', midi: 65 },
      { big: 'V7 (G7)', title: 'Dominant · Gerilim', sub: 'Sol – Si – Re – Fa', midi: 67 },
      { big: 'I (C5)', title: 'Çözülüm!', sub: 'V7 → I Tam Kadans', midi: 72 },
    ],
  },
  {
    id: 'read-16-expression-form',
    phase: 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni',
    stepNo: 24,
    title: '24. Müzikal İfade: Dinamikler (p–f), Artikülasyon & Bağ Farkı (Tie vs. Slur)',
    subtitle: 'Legato, staccato, fermata, dinamik geçişler ve uzatma bağı ile ifade bağı farkı',
    badge: 'İfade & Bağlar',
    bookRef: 'Andre Mount — Ch. 2 & Ch. 22 (Dynamics, Articulation, Tie vs. Slur)',
    intro:
      'Artık notaları, ritimleri, gamları ve akorları biliyorsun! Bu adımda bunları robot gibi değil nefes alan bir müzisyen gibi çalmayı — dinamikleri (p, f, crescendo), artikülasyonu (legato, staccato, fermata) ve Tie ile Slur arasındaki kritik farkı öğreniyoruz.',
    deepTheory: [
      'Artikülasyon & Bağ Farkı (Tie vs. Slur):\n• Legato / İfade Bağı (Slur): Farklı notaların üstündeki kavisli çizgidir — notaları kesintisiz, şarkı söyler gibi birbirine bağla demektir.\n• Uzatma Bağı (Tie): AYNI notanın iki kez yan yana yazılıp kavisle birleştirilmesidir — 2. notaya tekrar basma, ilk notanın süresini ikincisi kadar uzat!\n• Staccato (Kesik / Noktalı): Nota başının üstünde/altında nokta vardır; kısa ve zıplayarak çal.\n• Fermata (𝄐): Notayı veya es’i müziksel hissinle normal süresinden biraz daha uzun tut.',
      'Dinamikler (Ses Yüksekliği & Nefes): pp (çok hafif) < p (hafif) < mp < mf (orta güçlü) < f (güçlü) < ff (çok güçlü). Crescendo (<) giderek güçlen, Decrescendo (>) giderek yumuşa demektir.',
    ],
    formulaBox: {
      title: 'İfade & Artikülasyon Özeti',
      equation:
        'Tie (Aynı nota: süre ekle) ≠ Slur (Farklı nota: legato)   |   pp < p < mp < mf < f < ff   |   𝄐 Fermata',
      explanation:
        'Aynı nota dizisi yalnızca legato/staccato ve p→f dinamikleriyle bambaşka bir duyguya dönüşür.',
    },
    rules: [
      'Uzatma Bağı (Tie) = Aynı iki notayı tek uzun ses olarak tut · İfade Bağı (Slur) = Farklı notaları kesintisiz (legato) bağla.',
      'Staccato (nokta) = Kısa ve zıplayarak çal · Fermata (𝄐) = Müziksel hisle biraz uzat.',
      'Crescendo (<) = Yavaşça sesini yükselt · Decrescendo (>) = Yavaşça yumuşat.',
    ],
    drillTitle:
      'Bu kısa ifadeli cümleyi önce legato (bağlı ve yumuşak), sonra staccato (kesik ve canlı) çalın:',
    midis: [60, 62, 64, 65, 67, 65, 64, 62, 60],
    kind: 'guided',
    visualCards: [
      {
        big: 'Tie ≠ Slur',
        title: 'Uzatma vs İfade Bağı',
        sub: 'Aynı nota = tut · Farklı = legato',
        midi: 60,
      },
      { big: 'Legato', title: 'Bağlı (Slur)', sub: 'Notaları su gibi birbirine bağla', midi: 64 },
      {
        big: '𝄐',
        title: 'Fermata & Staccato',
        sub: 'Uzatarak dur · Noktalı kesik çal',
        demoAction: 'dur_sl',
      },
      {
        big: 'p → f',
        title: 'Crescendo (<) & Decrescendo (>)',
        sub: 'Fısıltıdan coşkuya dinamik akış',
        demoAction: 'dyn_pf',
      },
    ],
  },
  {
    id: 'read-16b-repeats-form',
    phase: 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni',
    stepNo: 25,
    title: '25. Nota Yol İşaretleri (Tekrar, Dolap, D.C./Coda) & Şarkı Formu',
    subtitle: 'Gerçek piyano notalarındaki tekrar haritasını okumak ve A–B–A şarkı mimarisi',
    badge: 'Yol Haritası & Form',
    bookRef: 'Andre Mount — Part IV (Repeats, D.C./D.S./Coda & Song Form) · Beyer Op. 101',
    intro:
      'Gerçek bir piyano notası (ör. Beyer Op. 101) açtığında sayfalarca tekrar yazmak yerine kısa yol işaretleri görürsün: ||: :||, 1./2. Dolap, D.C. al Fine ve D.S. al Coda. Bu derste nota üzerindeki trafik işaretlerini ve şarkıların A–B–A mimarisini çözüyoruz.',
    deepTheory: [
      'Nota Yol İşaretleri (Repeat / Dolap / D.C. / D.S. / Coda):\n• Tekrar İşareti (||: … :||) ve 1./2. Dolap: İki noktalı kalın çizgi arasındaki bölümü başa dönüp bir kez daha çal; 2. turda 1. dolabı atlayıp 2. dolaptan devam et!\n• D.C. al Fine (Da Capo): En başa dön ve "Fine" (Son) yazan yerde bitir.\n• D.S. al Coda (Dal Segno): "𝄋" (Segno) işaretine dön, "To Coda"ya gelince "⊕" (Coda) bitiş bölümüne atla!',
      'Müzikal Form (Şarkıların Mimari Planı): İkili Form (A–B), Üçlü Form (A–B–A), Rondo (A–B–A–C–A) ve Pop Formu (Intro – Kıta/Verse – Nakarat/Chorus – Köprü/Bridge – Outro).',
    ],
    formulaBox: {
      title: 'Nota Yol Haritası & Şarkı Mimarisi',
      equation: '||: A :|| (1./2. Dolap)   |   D.C. al Fine   |   D.S. (𝄋) al Coda (⊕)   |   A – B – A',
      explanation:
        'Yazılı notasyondaki tekrar işaretleri, yazılımdaki döngü (loop) ve atlama (goto) komutları gibi sayfayı sade ve okunabilir tutar.',
    },
    rules: [
      '||: … :|| = Bölümü tekrarla; 1. ve 2. dolap varsa ikinci turda 1. dolabı atla.',
      'D.C. al Fine = En başa dön, "Fine" yazan yerde bitir.',
      'A–B–A (Üçlü Form) = Ana tema (A) → Kontrast orta bölüm (B) → Eve dönüş (A).',
    ],
    drillTitle:
      'Üçlü Form (A–B–A) mini melodisini çalın: A (Do–Mi–Sol), B (Fa–La–Sol–Fa), A (Do–Mi–Sol–Do5):',
    midis: [60, 64, 67, 65, 69, 67, 65, 60, 64, 67, 72],
    kind: 'guided',
    visualCards: [
      { big: '||: :||', title: 'Tekrar İşareti', sub: 'İki noktalı çizgi arasını 2 kez çal', midi: 60 },
      { big: '1. / 2.', title: '1. ve 2. Dolap', sub: '2. turda 1. dolabı atla, 2’den çık', midi: 64 },
      { big: 'D.C. / ⊕', title: 'D.C. al Fine & Coda', sub: 'Başa/Segno’ya dön ve bitişe atla', midi: 67 },
      { big: 'A–B–A', title: 'Üçlü Şarkı Formu', sub: 'Tema → Kontrast → Eve Dönüş', midi: 72 },
    ],
  },

  // === AŞAMA 6: İLERİ RİTİM, AKOR ÇEVRİMLERİ, MODLAR & YEDİLİ ARMONİ ===
  {
    id: 'read-17-meters-syncopation',
    phase: 'Aşama 6 · İleri Ritim, Akor Çevrimleri, Modlar & Yedili Armoni',
    stepNo: 26,
    title: '26. Basit & Bileşik Ölçü Birimleri (2/4, 3/4, 4/4 ve 6/8)',
    subtitle: 'Marş, vals, standart pop nabzı ve 6/8 bileşik salınım hissi',
    badge: 'Ölçü Birimleri',
    bookRef: 'Andre Mount — Ch. 3–4 (Simple & Compound Meter: 2/4, 3/4, 4/4, 6/8)',
    intro:
      'Şimdiye kadar hep 4’lük (1–2–3–4) saydık. Oysa müziğin yürüyüş karakterini belirleyen şey ölçü birimidir: 2/4 marş gibi yürür, 3/4 vals gibi döner, 6/8 ise ninni ve balad gibi iki büyük dalga halinde sallanır!',
    deepTheory: [
      'Basit Ölçüler (2/4, 3/4, 4/4): Her ana vuruş 2 eşit parçaya bölünür ("bir-ve, iki-ve"). 2/4 canlı marş/polka, 3/4 dönen vals ("BİR–iki–üç"), 4/4 ise klasik/pop/rock müziğin ana ölçüsüdür.',
      'Bileşik Ölçü (6/8): Üstte 6 görünse de 6 tane tekil vuruş yerine "1–2–3 · 4–5–6" şeklinde 2 büyük üçlü salınım (2×3) olarak hissedilir. 3/4 (3×2) ile 6/8 (2×3) aynı sayıda sekizlik içerir ama vurguları tamamen farklıdır!',
    ],
    formulaBox: {
      title: 'Basit ve Bileşik Ölçü Farkı',
      equation: '2/4: [2+2]  |  3/4 (Vals): [2+2+2]  |  4/4: [2+2+2+2]  |  6/8 (Salınım): [3+3]',
      explanation:
        '3/4 üçlü yürür (BİR–iki–üç), 6/8 ise iki büyük üçlü dalga gibi sallanır (BİR-2-3 · DÖRT-5-6).',
    },
    rules: [
      '2/4 (Marş) = BİR–iki · 3/4 (Vals) = BİR–iki–üç · 4/4 = BİR–iki–üç–dört.',
      '6/8 (Bileşik) = BİR-2-3 · DÖRT-5-6 (iki büyük üçlü salınım).',
      '3/4 ve 6/8 aynı toplam süreye (6 sekizlik) sahiptir ama vurgu yerleri farklıdır.',
    ],
    drillTitle: '6/8 Bileşik Salınım ölçüsünde [1-2-3 · 4-5-6] akıcı melodiyi porte üzerinden çalın:',
    midis: [60, 64, 67, 72, 67, 64, 62, 65, 69, 67, 64, 60],
    durations: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    timeSignature: '6/8',
    rhythmPattern: {
      name: '3/4 Vals Nabzı (BUM – çak – çak)',
      timeSig: '3/4 Vals',
      bpm: 96,
      beatOffsets: [0, 1, 2],
      accentHalfBeats: [0],
      totalBeats: 3,
      labels: ['1 (BUM!)', '2 (çak)', '3 (çak)'],
    },
    rhythmPatterns: [
      {
        name: '3/4 Vals Nabzı (BUM – çak – çak)',
        timeSig: '3/4 Vals',
        bpm: 96,
        beatOffsets: [0, 1, 2],
        accentHalfBeats: [0],
        totalBeats: 3,
        labels: ['1 (BUM!)', '2 (çak)', '3 (çak)'],
      },
      {
        name: '6/8 Bileşik Salınım [3 + 3]',
        timeSig: '6/8',
        bpm: 76,
        beatOffsets: [0, 0.5, 1, 1.5, 2, 2.5],
        accentHalfBeats: [0, 3],
        totalBeats: 3,
        labels: ['1 (GÜÇ)', '2', '3', '4 (Orta)', '5', '6'],
      },
    ],
    kind: 'durations',
    visualCards: [
      { big: '2/4', title: 'Marş Ölçüsü', sub: 'BİR–iki · canlı yürüyüş', midi: 60 },
      { big: '3/4', title: 'Vals Ölçüsü', sub: 'BİR–iki–üç (dönen dans)', midi: 64 },
      { big: '4/4', title: 'Standart Ölçü', sub: 'Pop, rock ve klasik nabız', midi: 67 },
      { big: '6/8', title: 'Bileşik Salınım', sub: 'BİR-2-3 · DÖRT-5-6 (balad)', midi: 72 },
    ],
  },
  {
    id: 'read-17b-aksak-syncopation',
    phase: 'Aşama 6 · İleri Ritim, Akor Çevrimleri, Modlar & Yedili Armoni',
    stepNo: 27,
    title: '27. Anadolu Aksak Usulleri (7/8, 9/8), Üçleme & Senkop',
    subtitle: 'Horon ve zeybek ritimleri, üçleme (triplet) ve modern groove senkobu',
    badge: 'Aksak & Senkop',
    bookRef: 'Andre Mount — Ch. 4 (Triplets & Syncopation) · Türk Müziği Aksak Usuller',
    intro:
      'Simetrik ölçülerin dışına çıkıyoruz! Karadeniz horonu (7/8) ve Ege zeybeği/Roman havasının (9/8) topallayan enerjisini oluşturan Anadolu aksak usullerini, üçlemeyi ve modern pop/caz groove’unun kalbi olan senkobu birlikte uyguluyoruz.',
    deepTheory: [
      'Aksak (Asimetrik) Ölçüler — 7/8 ve 9/8 (Anadolu & Balkan Ritimleri): İkili (2) ve üçlü (3) grupların birleşiminden doğar! Karadeniz horonu ve pek çok türkü 7/8 (2+2+3: "bir-iki · bir-iki · bir-iki-üç"), Ege zeybeği ve Roman havası ise 9/8 (2+2+2+3: "bir-iki · bir-iki · bir-iki · bir-iki-üç") aksak kalıbıyla akar!',
      'Üçleme (Triplet) & Senkop (Syncopation): 2’lik zamanın içine 3 eşit nota sığdırmaya üçleme denir. Güçlü vuruş yerine aradaki "ve" (zayıf) ana vurgu koymak ise caz, pop ve funk müziğe enerjisini veren senkoptur.',
    ],
    formulaBox: {
      title: 'Aksak Ölçüler & Senkop Formülü',
      equation: '7/8 Aksak: [2+2+3]  |  9/8 Aksak: [2+2+2+3]  |  Senkop: 1 – (2-ve!) – (3-ve!) – 4',
      explanation:
        'Aksak usullerdeki son "3"lü uzama, kulağa karakteristik enerjik bir salınım verir; 7/8 = iki kısa + bir uzun adım, 9/8 = üç kısa + bir uzun adım!',
    },
    rules: [
      '7/8 Aksak = [2+2+3] (kısa–kısa–uzun) · 9/8 Aksak = [2+2+2+3] (kısa–kısa–kısa–uzun).',
      'Üçleme (Triplet), 1 vuruşun içine 2 yerine 3 eşit nota sığdırmaktır.',
      'Senkop, vurguyu zayıf vuruşa ("ve" anına) taşıyarak ritme enerjik sürpriz kazandırır.',
    ],
    drillTitle: 'Noktalı ve senkoplu 2 ölçülük (4/4) ritmik figürü porte üzerinden çalın:',
    midis: [60, 64, 67, 62, 65, 69, 64, 67, 72],
    durations: [1.5, 0.5, 1, 1, 0.5, 1, 0.5, 1, 1],
    timeSignature: '4/4',
    rhythmPattern: {
      name: '4/4 Senkop & Salınım (1 – 2-ve – 3-ve – 4)',
      timeSig: '4/4 Senkop',
      bpm: 80,
      beatOffsets: [0, 1.5, 2.5, 3],
      accentHalfBeats: [0, 4],
      totalBeats: 4,
      labels: ['1 (Kuvvetli)', '2-ve (Senkop!)', '3-ve (Senkop!)', '4 (Kapanış)'],
    },
    rhythmPatterns: [
      {
        name: '4/4 Senkop & Salınım (1 – 2-ve – 3-ve – 4)',
        timeSig: '4/4 Senkop',
        bpm: 80,
        beatOffsets: [0, 1.5, 2.5, 3],
        accentHalfBeats: [0, 4],
        totalBeats: 4,
        labels: ['1 (Kuvvetli)', '2-ve (Senkop!)', '3-ve (Senkop!)', '4 (Kapanış)'],
      },
      {
        name: '7/8 Anadolu Aksak [2 + 2 + 3] (Horon / Türkü)',
        timeSig: '7/8 Aksak',
        bpm: 84,
        beatOffsets: [0, 1, 2],
        accentHalfBeats: [0, 2, 4],
        totalBeats: 3.5,
        labels: ['1–2 (Kısa 2)', '3–4 (Kısa 2)', '5–6–7 (UZUN 3!)'],
      },
      {
        name: '9/8 Anadolu Aksak [2 + 2 + 2 + 3] (Zeybek / Roman)',
        timeSig: '9/8 Aksak',
        bpm: 84,
        beatOffsets: [0, 1, 2, 3],
        accentHalfBeats: [0, 2, 4, 6],
        totalBeats: 4.5,
        labels: ['1–2 (2)', '3–4 (2)', '5–6 (2)', '7–8–9 (UZUN 3!)'],
      },
    ],
    kind: 'durations',
    visualCards: [
      { big: '7/8', title: 'Anadolu 7/8 Aksak', sub: '2+2+3 (kısa–kısa–uzun)', midi: 60 },
      { big: '9/8', title: 'Anadolu 9/8 Aksak', sub: '2+2+2+3 (Zeybek / Roman)', midi: 64 },
      { big: '3’leme', title: 'Üçleme (Triplet)', sub: '1 vuruşa 3 eşit nota', midi: 67 },
      { big: 'Sync', title: 'Senkop (Groove)', sub: 'Zayıf vuruşa sürpriz vurgu', demoAction: 'dur_sl' },
    ],
  },
  {
    id: 'read-18-chord-inversions',
    phase: 'Aşama 6 · İleri Ritim, Akor Çevrimleri, Modlar & Yedili Armoni',
    stepNo: 28,
    title: '28. Akor Çevrimleri & Ses Yönlendirmesi (Voice Leading)',
    subtitle: 'Elinizi klavyede zıplatmadan pürüzsüz ve profesyonel akor geçişleri',
    badge: 'Çevrim & Geçiş',
    bookRef: 'Andre Mount — Ch. 13 & Ch. 20 (Inversions, Figured Bass 6 / 6-4 & Voice Leading)',
    intro:
      'Do Majör’den Fa Majör’e geçerken bütün elini sağa zıplatmak zorunda değilsin! Bir akorun notalarının sırasını değiştirerek (Çevrim) ortak notayı yerinde tutar, diğer parmakları sadece 1 tuş oynatarak profesyonel piyanistler gibi pürüzsüz çalarsın.',
    deepTheory: [
      'Üçlü Akorun 3 Dizilişi:\n• Kök Durum (5/3): En altta kök nota (Do–Mi–Sol).\n• 1. Çevrim (6): En altta 3’lü nota (Mi–Sol–Do) — bas satırında "C/E" yazılır.\n• 2. Çevrim (6/4): En altta 5’li nota (Sol–Do–Mi) — bas satırında "C/G" yazılır.',
      'En Az Hareket İlkesi (Parsimonious Voice Leading): Akorlar arasında ortak sesleri aynı parmakta tut, hareket eden sesleri en yakın komşu tuşa (1 veya 2 yarım ses) götür. Örneğin C (Do–Mi–Sol) → F/C (Do–Fa–La) geçişinde Do sabit kalır, Mi→Fa ve Sol→La sadece birer adım çıkar!',
      'Casio SA-11’in 32 mini tuşluk dar alanında çevrimler hayati önem taşır: elinizi tek bir 5–6 tuşluk bölgede tutarak tüm I–IV–V–I kadansını rahatça çalabilirsiniz.',
    ],
    formulaBox: {
      title: 'Pürüzsüz Kadans: C → F/C → G/B → C',
      equation: 'C [C4,E4,G4]  →  F/C [C4,F4,A4]  →  G/B [B3,D4,G4]  →  C [C4,E4,G4]',
      explanation:
        'Her geçişte toplam parmak hareketi yalnızca 2–3 yarım sestir; keskin atlamalar olmadan kulağa akıcı bir koro gibi duyulur.',
    },
    rules: [
      'Çevrim = Aynı 3 nota, farklı bas (en alt) notası.',
      'Ortak notayı sabit tut; diğer parmakları en yakın tuşa kaydır.',
      'Akor sembolünde "/" işareti (ör. F/C), soldaki akoru sağdaki bas notası en altta olacak şekilde çal demektir.',
    ],
    drillTitle:
      'Elinizi zıplatmadan pürüzsüz çevrim kadansını (C → F/C → G/B → C) arpejle veya aynı anda basarak çalışın:',
    midis: [60, 64, 67, 60, 65, 69, 59, 62, 67, 60, 64, 67],
    chordDrills: [
      {
        symbol: 'C (Kök)',
        name: 'Do Majör — Kök Durum',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'F/C (2. Çev.)',
        name: 'Fa Majör — Do Baslı (Ortak Ses!)',
        midis: [60, 65, 69],
        hint: 'Do4 + Fa4 + La4 (PC: A + F + H)',
      },
      {
        symbol: 'G/B (1. Çev.)',
        name: 'Sol Majör — Si Baslı (1 Adım Aşağı)',
        midis: [59, 62, 67],
        hint: 'Si3 + Re4 + Sol4 (PC: V + S + G)',
      },
      {
        symbol: 'C (Kök)',
        name: 'Do Majör — Pürüzsüz Dönüş',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'C', title: 'Kök Durum (C–E–G)', sub: 'En altta kök (Do)', midi: 60 },
      { big: 'C/E', title: '1. Çevrim (E–G–C)', sub: 'En altta 3’lü (Mi)', midi: 64 },
      { big: 'C/G', title: '2. Çevrim (G–C–E)', sub: 'En altta 5’li (Sol)', midi: 67 },
    ],
  },
  {
    id: 'read-19-diatonic-chords',
    phase: 'Aşama 6 · İleri Ritim, Akor Çevrimleri, Modlar & Yedili Armoni',
    stepNo: 29,
    title: '29. Gam İçi Diyatonik Akorlar (I–ii–iii–IV–V–vi–vii°) & Pop Kalıpları',
    subtitle: 'Her majör gamdan doğan 7 kardeş akor ve yüzlerce hit şarkının formülü',
    badge: 'Diyatonik Armoni',
    bookRef: 'Andre Mount — Ch. 15 & Ch. 19 (Diatonic Triads, Roman Numerals & Progressions)',
    intro:
      'Bir gamın her basamağı üzerine sadece o gamın notalarıyla üçlü akor kurduğunda, birbiriyle doğal olarak uyumlu 7 "kardeş akor" elde edersin. Pop, rock ve film müziğindeki akor yürüyüşlerinin neredeyse tamamı bu 7 akorun kombinasyonudur!',
    deepTheory: [
      'Majör Gamın Değişmez Romen Rakamı Şablonu:\n• I (Majör — C), ii (minör — Dm), iii (minör — Em), IV (Majör — F), V (Majör — G), vi (minör — Am), vii° (eksik — Bdim).\nBüyük Romen rakamı Majör, küçük rakam minör, "°" işareti eksik akoru belirtir.',
      'Dünyanın En Ünlü 2 Akor Kalıbı:\n• Pop Kalıbı (I – V – vi – IV): Do Majör’de C → G → Am → F. Yüzlerce modern pop ve film şarkısı bu 4 akorla yazılmıştır.\n• Caz & Klasik Altın Kalıbı (ii – V – I): Dm → G → C. Subdominant (ii) → Dominant (V) → Tonik (I) gerilim-çözülüm akışı.',
      'Romen rakamlarını öğrendiğinde bir şarkıyı ezberlemek yerine "kalıp" olarak öğrenirsin ve istediğin her tona (ör. Sol Majör’e: G–D–Em–C) anında aktarabilirsin.',
    ],
    formulaBox: {
      title: 'Majör Gam Diyatonik Akor Dizisi',
      equation: 'I (Maj) · ii (min) · iii (min) · IV (Maj) · V (Maj) · vi (min) · vii° (dim)',
      explanation:
        'Do Majör’de hiç siyah tuşa basmadan: C – Dm – Em – F – G – Am – Bdim. Bu kural tüm 12 majör ton için birebir aynıdır.',
    },
    rules: [
      'I, IV, V = Majör akorlar (büyük harf) · ii, iii, vi = minör akorlar (küçük harf).',
      'I – V – vi – IV (C – G – Am – F) modern müziğin en popüler 4 akor kalıbıdır.',
      'ii – V – I (Dm – G – C) caz ve klasik müziğin en güçlü hazırlık kadansıdır.',
    ],
    drillTitle:
      'Meşhur Pop Kalıbını (C → G → Am → F) ve ii (Dm) akorunu arpejle veya eşzamanlı akorlarla çalın:',
    midis: [60, 64, 67, 55, 59, 62, 57, 60, 64, 53, 57, 60],
    chordDrills: [
      {
        symbol: 'I · C',
        name: 'Tonik (1. Derece)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'V · G',
        name: 'Dominant (5. Derece)',
        midis: [55, 59, 62],
        hint: 'Sol3 + Si3 + Re4 (PC: X + V + S)',
      },
      {
        symbol: 'vi · Am',
        name: 'İlgili Minör (6. Derece)',
        midis: [57, 60, 64],
        hint: 'La3 + Do4 + Mi4 (PC: C + A + D)',
      },
      {
        symbol: 'IV · F',
        name: 'Subdominant (4. Derece)',
        midis: [53, 57, 60],
        hint: 'Fa3 + La3 + Do4 (PC: Z + C + A)',
      },
      {
        symbol: 'ii · Dm',
        name: 'Süpertonik (2. Derece)',
        midis: [62, 65, 69],
        hint: 'Re4 + Fa4 + La4 (PC: S + F + H)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'I–V–vi–IV', title: 'Pop Kalıbı', sub: 'C → G → Am → F', midi: 60 },
      { big: 'ii–V–I', title: 'Caz & Klasik Kadans', sub: 'Dm → G → C', midi: 62 },
      { big: 'vii°', title: 'Eksik Akor (Bdim)', sub: 'Si–Re–Fa (yüksek gerilim)', midi: 59 },
    ],
  },
  {
    id: 'read-20-seventh-chord-types',
    phase: 'Aşama 6 · İleri Ritim, Akor Çevrimleri, Modlar & Yedili Armoni',
    stepNo: 30,
    title: '30. 5 Temel Yedili Akor Rengi (Maj7, Dom7, Min7, Ø7, °7)',
    subtitle: 'Casio SA-11’in 4-ses polifonisiyle caz, lo-fi ve sinematik zenginlik',
    badge: 'Yedili Akorlar',
    bookRef: 'Andre Mount — Ch. 18 (Seventh Chords: Quality, Inversion & Resolution)',
    intro:
      'Üçlü akorların üzerine bir 3’lü daha eklediğinde 4 sesli Yedili Akor doğar. Casio SA-11 tam 4 nota polifonisine sahip olduğu için bu 5 rengin tamamını aynı anda 4 parmakla basıp caz ve lo-fi tınısını doğrudan duyabilirsin!',
    deepTheory: [
      '5 Temel Yedili Akor Ailesi:\n• Majör 7 (Cmaj7 = [0, 4, 7, 11]): Rüya gibi, sıcak, huzurlu (lo-fi / bossa nova).\n• Dominant 7 (C7 = [0, 4, 7, 10]): Güçlü gerilim, blues ve tam kadans motoru.\n• Minör 7 (Cm7 = [0, 3, 7, 10]): Yumuşak, derin, modern caz ve R&B.\n• Yarı-Eksik 7 (Bm7♭5 / Bø7 = [0, 3, 6, 10]): Minör ii–V–i’nin gizemli geçiş akoru.\n• Tam Eksik 7 (C°7 = [0, 3, 6, 9]): Tam simetrik 3’er yarım ses adımları, yüksek dramatik gerilim.',
      'Aralık Farkını Kulakla Ayırt Etme: Cmaj7 ile C7 arasındaki tek fark en üstteki 1 yarım sestir (Si → Si♭); ancak bu tek yarım ses akoru huzurlu bir "ev" hissinden güçlü bir "hareket et!" gerilimine dönüştürür.',
    ],
    formulaBox: {
      title: '5 Yedili Akorun Yarım Ses Vektörleri',
      equation: 'Maj7 [0,4,7,11] · Dom7 [0,4,7,10] · Min7 [0,3,7,10] · Ø7 [0,3,6,10] · °7 [0,3,6,9]',
      explanation:
        'Her biri 4 sesten oluşur; SA-11’in 4-ses polifoni sınırı bu 5 akoru aynı anda temiz biçimde seslendirmek için birebirdir.',
    },
    rules: [
      'Maj7 = Büyük 3’lü + Büyük 7’li (parlak ve rüya gibi).',
      'Dom7 (7) = Büyük 3’lü + Küçük 7’li (triton içerir, çözülmek ister).',
      'Min7 (m7) = Küçük 3’lü + Küçük 7’li (sıcak ve yumuşak hüzün).',
    ],
    drillTitle:
      '5 temel 4-sesli yedili akoru (Cmaj7, C7, Cm7, Bm7♭5, C°7) arpejle veya 4 tuşa aynı anda basarak keşfedin:',
    midis: [60, 64, 67, 71, 60, 64, 67, 70, 60, 63, 67, 70, 59, 62, 65, 69, 60, 63, 66, 69],
    accidentalStyle: 'flat',
    chordDrills: [
      {
        symbol: 'Cmaj7',
        name: 'Do Majör 7 (Lo-Fi / Sıcak)',
        midis: [60, 64, 67, 71],
        hint: 'Do4 + Mi4 + Sol4 + Si4 (PC: A + D + G + J)',
      },
      {
        symbol: 'C7',
        name: 'Do Dominant 7 (Blues / Gerilim)',
        midis: [60, 64, 67, 70],
        hint: 'Do4 + Mi4 + Sol4 + Si♭4 (PC: A + D + G + U)',
      },
      {
        symbol: 'Cm7',
        name: 'Do Minör 7 (Caz / Yumuşak)',
        midis: [60, 63, 67, 70],
        hint: 'Do4 + Mi♭4 + Sol4 + Si♭4 (PC: A + E + G + U)',
      },
      {
        symbol: 'Bm7♭5',
        name: 'Si Yarı-Eksik 7 (Ø7)',
        midis: [59, 62, 65, 69],
        hint: 'Si3 + Re4 + Fa4 + La4 (PC: V + S + F + H)',
      },
      {
        symbol: 'C°7',
        name: 'Do Tam Eksik 7 (°7 Simetrik)',
        midis: [60, 63, 66, 69],
        hint: 'Do4 + Mi♭4 + Sol♭4 + La4 (teoride Si♭♭ · PC: A + E + T + H)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'Maj7', title: 'Cmaj7 [0,4,7,11]', sub: 'Rüya gibi, lo-fi sıcaklık', midi: 71 },
      { big: 'Dom7', title: 'C7 [0,4,7,10]', sub: 'Tritonlu güçlü gerilim', midi: 70 },
      { big: 'Min7', title: 'Cm7 [0,3,7,10]', sub: 'Yumuşak caz & R&B rengi', midi: 63 },
      { big: '°7', title: 'C°7 [0,3,6,9]', sub: 'Simetrik dramatik renk', midi: 66 },
    ],
  },
  {
    id: 'read-21-pentatonic-blues',
    phase: 'Aşama 6 · İleri Ritim, Akor Çevrimleri, Modlar & Yedili Armoni',
    stepNo: 31,
    title: '31. Pentatonik & Blues Gamları (Doğaçlama & Solo Atma)',
    subtitle: '"Yanlış nota" olmadan özgürce melodi uydurmanın sırrı',
    badge: 'Doğaçlama',
    bookRef: 'Andre Mount — Ch. 16 (Pentatonic, Blues & Non-Diatonic Scales)',
    intro:
      'Kendi kendine melodi uydurmak (doğaçlama) gözünü korkutmasın! 7 notalık gamdan en gergin 2 yarım sesli notayı çıkardığında geriye kalan 5 notalık Pentatonik gamda hangi sırayla basarsan bas her şey kulağa uyumlu gelir!',
    deepTheory: [
      'Majör Pentatonik [0, 2, 4, 7, 9]: Do Majör’den 4. (Fa) ve 7. (Si) dereceleri çıkar → Do–Re–Mi–Sol–La. Triton (Fa–Si) ortadan kalktığı için neredeyse hiç sert çatışma oluşmaz; Uzakdoğu, Kelt, Türk halk ezgileri ve pop sololarında evrenseldir.',
      'Minör Pentatonik [0, 3, 5, 7, 10]: La Minör Pentatonik = La–Do–Re–Mi–Sol (tamamen beyaz tuşlar!). Rock, caz ve modern doğaçlamanın en temel solo aracıdır.',
      'Blues Gamı [0, 3, 5, 6, 7, 10]: Minör Pentatonik’in içine ♭5 ("Blue Note" — La Blues’da Mi♭/Re♯) eklendiğinde o karakteristik duygusal, hüzünlü ve enerjik blues tınısı doğar!',
    ],
    formulaBox: {
      title: 'Pentatonik & Blues Gam Formülleri',
      equation:
        'Maj. Pent: [0, 2, 4, 7, 9]   |   Min. Pent: [0, 3, 5, 7, 10]   |   Blues: [0, 3, 5, 6*, 7, 10]',
      explanation:
        '6* (artık 4’lü / eksik 5’li) "Blue Note" geçiş notası olarak kullanıldığında soloya anında canlı ifade katar. Bonus: Sadece 5 siyah tuşa basmak da F♯ Majör Pentatonik verir!',
    },
    rules: [
      'Do Majör Pentatonik (Do–Re–Mi–Sol–La) ve La Minör Pentatonik (La–Do–Re–Mi–Sol) aynı 5 beyaz tuşu kullanır!',
      'La Blues Gamı = La – Do – Re – Mi♭ (♭5 Blue Note!) – Mi – Sol – La.',
      'Sadece klavyedeki siyah tuşlarla bile anında pentatonik doğaçlama yapabilirsin.',
    ],
    drillTitle: 'La Blues Gamını (La3 → Do4 → Re4 → Mi♭4 → Mi4 → Sol4 → La4 ve dönüş) ritmik olarak çalın:',
    midis: [57, 60, 62, 63, 64, 67, 69, 67, 64, 63, 62, 60, 57],
    accidentalStyle: 'flat',
    kind: 'guided',
    visualCards: [
      { big: '5 Nota', title: 'C Majör Pentatonik', sub: 'Do–Re–Mi–Sol–La (uyumlu)', midi: 60 },
      { big: 'Am5', title: 'La Minör Pentatonik', sub: 'La–Do–Re–Mi–Sol (solo)', midi: 57 },
      { big: '♭5 ★', title: 'Blue Note (Mi♭4)', sub: 'Blues rengini veren ♭5 (Re♯4) tuşu', midi: 63 },
    ],
  },
  {
    id: 'read-22-church-modes',
    phase: 'Aşama 6 · İleri Ritim, Akor Çevrimleri, Modlar & Yedili Armoni',
    stepNo: 32,
    title: '32. 7 Kilise Modu (Dorian, Phrygian, Lydian, Mixolydian...)',
    subtitle: 'Aynı beyaz tuşlarla film müziği, caz, İspanyol ve Akdeniz/Türk renkleri',
    badge: 'Modlar',
    bookRef: 'Andre Mount — Ch. 16 (Diatonic Modes: Ionian through Locrian)',
    intro:
      'Sadece beyaz tuşlara basarak bile 7 tamamen farklı dünya yaratabileceğini biliyor muydun? Başlangıç ve bitiş (ev) notanı Do’dan Re’ye, Mi’ye veya Fa’ya kaydırdığında yarım seslerin yeri değişir ve bambaşka duygusal modlar ortaya çıkar.',
    deepTheory: [
      'Beyaz Tuşların 7 Diyatonik Modu:\n1. Ionian (Do→Do): Standart Majör (parlak, mutlu).\n2. Dorian (Re→Re): Minör ama 6. sesi tiz (caz, folk, serin-havalı).\n3. Phrygian (Mi→Mi): 2. sesi pest (Mi–Fa yarım ses — Flamenko, Akdeniz ve Türk Kürdi makamı rengi!).\n4. Lydian (Fa→Fa): 4. sesi tiz (Fa–Si tritonu — Star Wars / E.T. gibi rüya gibi sinematik his).\n5. Mixolydian (Sol→Sol): Majör ama 7. sesi pest (rock, Kelt, enerjik).\n6. Aeolian (La→La): Doğal Minör (hüzünlü).\n7. Locrian (Si→Si): ♭2 ve ♭5’li en karanlık/gergin mod.',
      'Modları Kulakla Hatırlama: Her modun yalnızca 1 "karakter notası" vardır: Lydian’da #4 (parlak yükseliş), Mixolydian’da ♭7 (rock tınısı), Dorian’da doğal 6 (umutlu minör), Phrygian’da ♭2 (egzotik çekim).',
    ],
    formulaBox: {
      title: 'Parlaktan Karanlığa 7 Mod Sıralaması',
      equation:
        'Lydian (#4) → Ionian (Maj) → Mixolydian (♭7) → Dorian (♮6) → Aeolian (Min) → Phrygian (♭2) → Locrian (♭2,♭5)',
      explanation:
        'Beşliler çemberinde saat yönünün tersine her adımda bir nota bemolleşir ve modun duygusal rengi aydınlıktan gizemli karanlığa doğru kayar.',
    },
    rules: [
      'Dorian (Re–Re beyaz tuşlar) = Caz ve modern film müziklerinin favori serin minörü.',
      'Phrygian (Mi–Mi beyaz tuşlar) = Mi–Fa yarım adımıyla Flamenko & Kürdi makamı tınısı.',
      'Lydian (Fa–Fa beyaz tuşlar) = Hayalperest, uzay/sinema rengi.',
    ],
    drillTitle:
      'En karakteristik iki modu kıyaslayın: Önce Phrygian (Mi4→Si4→Fa4→Mi4), sonra Lydian (Fa4→Sol4→La4→Si4→Do5):',
    midis: [64, 65, 67, 69, 71, 65, 64, 65, 67, 69, 71, 72],
    kind: 'guided',
    visualCards: [
      { big: 'Dorian', title: 'Re → Re (Beyaz)', sub: 'Caz & modern havalı minör', midi: 62 },
      { big: 'Phryg', title: 'Mi → Mi (Beyaz)', sub: 'Mi–Fa yarım adım (Akdeniz/Kürdi)', midi: 64 },
      { big: 'Lydian', title: 'Fa → Fa (Beyaz)', sub: 'Sinematik rüya rengi (#4)', midi: 65 },
      { big: 'Mixol', title: 'Sol → Sol (Beyaz)', sub: 'Rock & Kelt enerjisi (♭7)', midi: 67 },
    ],
  },

  // === AŞAMA 7: İLERİ ARMONİ, MODÜLASYON, MATEMATİK & KLAVYE TEKNİĞİ ===
  {
    id: 'read-23-cadences-phrases',
    phase: 'Aşama 7 · İleri Armoni, Modülasyon, Matematik & Klavye Tekniği',
    stepNo: 33,
    title: '33. Kadans Türleri (Tam, Yarım, Plagal, Aldatıcı) & Cümle Yapısı',
    subtitle: 'Müziğin noktalama işaretleri: virgül, nokta, "Amin" ve ters köşe!',
    badge: 'Kadans & Cümle',
    bookRef: 'Andre Mount — Ch. 22 & Ch. 24 (Cadences, Periods & Musical Sentences)',
    intro:
      'Konuşurken nasıl virgülle nefes alır, soru işaretiyle merak uyandırır ve noktayla cümleyi bitirirsek; müzikte de akor bitişleri (Kadanslar) aynı görevi görür. Bir şarkının nerede bittiğini veya sürpriz yaptığını bu 4 kadansla anında duyacaksın.',
    deepTheory: [
      '4 Temel Kadans (Müzikal Noktalama):\n• Tam Kadans (V → I / V7 → I): Kesin NOKTA! Eve tamamen dönüş (G7 → C).\n• Yarım Kadans (… → V): VİRGÜL / SORU İŞARETİ! Sol (V) akorunda asılı kalır, devamı gelecek hissi verir (C → G).\n• Plagal Kadans (IV → I): Yumuşak "Amin" bitişi (F → C); kilise ilahilerinden rock baladlarına kadar sıcak bir kapanış.\n• Aldatıcı Kadans (V → vi): SÜRPRİZ / TERS KÖŞE! Kulak G’den C’ye gitmeyi beklerken birden Am (vi)’ye sapar ve cümleyi duygusal olarak uzatır!',
      'Soru–Cevap Cümlesi (Period): Klasik müzikte genelde 4 ölçülük ilk cümle Yarım Kadansla (V) "soru" sorar, sonraki 4 ölçülük cümle Tam Kadansla (V→I) "cevap" verir.',
    ],
    formulaBox: {
      title: '4 Kadansın Armonik Formülü (Do Majör)',
      equation: 'Tam: G7 → C   |   Yarım: C → G   |   Plagal: F → C   |   Aldatıcı: G → Am',
      explanation:
        'Aynı G (V) akoru C (I)’ye giderse cümleyi bitirir, Am (vi)’ye giderse dinleyiciyi şaşırtarak hikayeyi sürdürür.',
    },
    rules: [
      'Tam Kadans (V7 → I) = Kesin bitiş (nokta).',
      'Plagal Kadans (IV → I) = Sıcak, yumuşak kapanış ("Amin" kadansı).',
      'Aldatıcı Kadans (V → vi) = Beklenmedik duygusal dönüş (G → Am).',
    ],
    drillTitle:
      '3 farklı kadans duygusunu (Tam: G7→C, Plagal: F→C, Aldatıcı: G→Am) akorlarla aynı anda basıp kıyaslayın:',
    midis: [55, 59, 62, 65, 60, 64, 67, 65, 69, 72, 60, 64, 67, 67, 71, 74, 57, 60, 64],
    chordDrills: [
      {
        symbol: 'V7 · G7',
        name: 'Tam Kadans — Gerilim',
        midis: [55, 59, 62, 65],
        hint: 'Sol3 + Si3 + Re4 + Fa4 (PC: X + V + S + F)',
      },
      {
        symbol: 'I · C',
        name: 'Tam Kadans — Nokta!',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'IV · F',
        name: 'Plagal ("Amin") — Yumuşak',
        midis: [65, 69, 72],
        hint: 'Fa4 + La4 + Do5 (PC: F + H + K)',
      },
      {
        symbol: 'I · C',
        name: 'Plagal Çözülüm',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'V · G',
        name: 'Aldatıcı Kadans — Beklenti',
        midis: [67, 71, 74],
        hint: 'Sol4 + Si4 + Re5 (PC: G + J + L)',
      },
      {
        symbol: 'vi · Am',
        name: 'Aldatıcı Sürpriz! (C yerine Am)',
        midis: [57, 60, 64],
        hint: 'La3 + Do4 + Mi4 (PC: C + A + D)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'V7→I', title: 'Tam Kadans (.)', sub: 'G7 → C (kesin bitiş)', midi: 60 },
      { big: 'IV→I', title: 'Plagal Kadans', sub: 'F → C (sıcak "Amin")', midi: 65 },
      { big: 'V→vi', title: 'Aldatıcı Kadans (!)', sub: 'G → Am (ters köşe)', midi: 57 },
    ],
  },
  {
    id: 'read-24-secondary-dominants',
    phase: 'Aşama 7 · İleri Armoni, Modülasyon, Matematik & Klavye Tekniği',
    stepNo: 34,
    title: '34. İkincil Dominantlar (V/V), Ödünç Akorlar & Modülasyon',
    subtitle: 'Gam dışından tek bir siyah tuşla filme yakışan epik renk ve ton değişimi',
    badge: 'Kromatik Armoni',
    bookRef: 'Andre Mount — Ch. 26–28 (Secondary Dominants, Mode Mixture & Modulation)',
    intro:
      'Bazen tamamen beyaz tuşlarla giden bir şarkıda tek bir siyah tuş duyulur ve tüylerin diken diken olur! İşte o sihirli dokunuşlar ya bir "İkincil Dominant"tır (başka bir akora kısa yol çeken dominant), ya paralel minörden "Ödünç Akor"dur ya da şarkının yeni bir tona taşınmasıdır (Modülasyon).',
    deepTheory: [
      'İkincil Dominant (V/V — "Dominantın Dominantı"): Do Majör’de normalde 2. derece Dm (Re–Fa–La) minördür. Ama Fa yerine Fa♯ basıp D Majör (Re–Fa♯–La) yaparsan, bu akor Sol Majör’ün (V) kendi dominantı haline gelir ve D → G → C şeklinde muazzam bir itiş gücü yaratır!',
      'Mod Karışımı / Ödünç Akor (Mode Mixture — iv): Do Majör şarkıdayken, Do Minör’den ödünç olarak F Majör yerine Fm (Fa–La♭–Do) basıp C’ye çözül! La♭ → Sol yarım ses inişi, Beatles’tan film müziklerine kadar en dokunaklı nostaljik renktir.',
      'Modülasyon (Ton Değiştirme): İkincil dominant (ör. D7 → G) ile geçici vurgu yaptıktan sonra artık yeni evimiz olarak G Majör’de kalırsak buna Modülasyon denir; şarkının final nakaratında enerjiyi tazelemenin klasik yoludur.',
    ],
    formulaBox: {
      title: 'Kromatik Armoni Hamleleri (Do Majör İçinde)',
      equation: 'V/V → V → I:  D (Fa♯!) → G → C   |   Ödünç iv → I:  Fm (La♭!) → C',
      explanation:
        'Fa♯ geçici yeden ses olarak Sol’e çekilir (tonikleştirme); La♭ ise paralel Do Minör’den ödünç alınarak Sol’e hüzünle iner.',
    },
    rules: [
      'V/V (Do Majör’de D Majör = Re–Fa♯–La), Sol (G) akoruna mıknatıs gibi çekilir.',
      'Ödünç iv akoru (Do Majör’de Fm = Fa–La♭–Do → C), anında sinematik ve hüzünlü bir sıcaklık verir.',
      'Yeni bir tona geçip orada kadans yaparsan şarkı modülasyon yapmış olur.',
    ],
    drillTitle:
      'Kromatik renk yolculuğunu (C → D [V/V] → G → Fm [Ödünç] → C) akorlarla çalıp siyah tuş büyüsünü duyun:',
    midis: [60, 64, 67, 62, 66, 69, 55, 59, 62, 65, 68, 72, 60],
    accidentalStyle: 'mixed',
    chordDrills: [
      {
        symbol: 'I · C',
        name: 'Do Majör (Ev)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'V/V · D',
        name: 'İkincil Dominant (Fa♯!)',
        midis: [62, 66, 69],
        hint: 'Re4 + Fa♯4 + La4 (PC: S + T + H)',
      },
      {
        symbol: 'V · G',
        name: 'Hedef: Sol Majör',
        midis: [55, 59, 62],
        hint: 'Sol3 + Si3 + Re4 (PC: X + V + S)',
      },
      {
        symbol: 'iv · Fm',
        name: 'Ödünç Minör (La♭!)',
        midis: [65, 68, 72],
        hint: 'Fa4 + La♭4 + Do5 (PC: F + Y + K)',
      },
      {
        symbol: 'I · C',
        name: 'Nostaljik Çözülüm',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'V/V', title: 'D Majör (Fa♯)', sub: 'Sol’e çeken ikincil dominant', midi: 66 },
      { big: 'iv', title: 'Fm (La♭)', sub: 'Minörden ödünç film rengi', midi: 68 },
      { big: 'C → G', title: 'Modülasyon', sub: 'Yeni tona (1♯) geçiş', midi: 67 },
    ],
  },
  {
    id: 'read-25-counterpoint-melody',
    phase: 'Aşama 7 · İleri Armoni, Modülasyon, Matematik & Klavye Tekniği',
    stepNo: 35,
    title: '35. Melodi Yazımı, Akor Dışı Sesler & Kontrpuan Temelleri',
    subtitle: 'Güzel melodi nasıl yazılır? Geçit sesleri, sus4 süspansiyonları ve iki sesli uyum',
    badge: 'Melodi & Kontrpuan',
    bookRef: 'Andre Mount — Ch. 21 & Ch. 23 (Non-Chord Tones, Suspensions & Counterpoint)',
    intro:
      'Sadece akor notalarıyla yazılan bir melodi fazla düz ve köşeli kalır. Melodiyi şarkı gibi akıtan şey, akor notalarının arasına serpiştirilen "akor dışı süs sesleri" ve özellikle 4→3 süspansiyon (Csus4 → C) gibi tatlı bekletmelerdir!',
    deepTheory: [
      'En Sık Kullanılan 3 Akor Dışı Ses (Non-Chord Tones):\n• Geçit Sesi (Passing Tone): İki akor notasını adım adım bağlar (ör. Do → [Re] → Mi).\n• İşleme / Komşu Sesi (Neighbor Tone): Akor notasından 1 adım çıkıp/inip hemen geri döner (ör. Sol → [La] → Sol).\n• Geciktirme / Süspansiyon (Suspension 4–3): Bir önceki akordan kalan nota (Fa) yeni akorda (C) bir an asılı kalır (Csus4: Do–Fa–Sol), sonra 1 adım inerek Mi’ye çözülür (C: Do–Mi–Sol)!',
      'Kontrpuan (Ters Hareket Kuralı): İki bağımsız melodi (sağ el & sol el) aynı anda çalarken, biri yukarı çıkarken diğerinin aşağı inmesi (Contrary Motion) müziğe Bach tarzı berrak bir derinlik kazandırır.',
    ],
    formulaBox: {
      title: '4–3 Süspansiyon & Akıcı Melodi İlkesi',
      equation: 'Csus4 [C, F, G]  →  C [C, E, G]  (Fa → Mi çözülümü)   |   Adım > Atlama',
      explanation:
        'Unutulmaz melodiler çoğunlukla küçük komşu adımlarla (2’li) ilerler; büyük bir atlama yapıldığında ardından ters yöne küçük adımla denge kurar.',
    },
    rules: [
      'Geçit sesi iki akor notasını köprü gibi bağlar (Do – Re – Mi).',
      'Sus4 akoru (Do–Fa–Sol) 3’lü yerine 4’lü basıp sonra 3’lüye (Mi) çözerek tatlı bir gerilim yaratır.',
      'İyi bir melodi genelde adım adım akar ve tek bir zirve noktasına (doruk) ulaşır.',
    ],
    drillTitle:
      'Önce Csus4 → C ve Gsus4 → G süspansiyon çözümlerini akorlarla (veya arpejle) çalıp gerilim–çözülümü hissedin:',
    midis: [60, 65, 67, 60, 64, 67, 55, 60, 62, 55, 59, 62],
    chordDrills: [
      {
        symbol: 'Csus4',
        name: 'Do Süspansiyon (4’lü Asılı)',
        midis: [60, 65, 67],
        hint: 'Do4 + Fa4 + Sol4 (PC: A + F + G)',
      },
      {
        symbol: 'C',
        name: '4 → 3 Çözülüm (Fa → Mi)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'Gsus4',
        name: 'Sol Süspansiyon (4’lü Asılı)',
        midis: [55, 60, 62],
        hint: 'Sol3 + Do4 + Re4 (PC: X + A + S)',
      },
      {
        symbol: 'G',
        name: '4 → 3 Çözülüm (Do → Si)',
        midis: [55, 59, 62],
        hint: 'Sol3 + Si3 + Re4 (PC: X + V + S)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'Sus4→I', title: '4–3 Süspansiyon', sub: 'Fa asılı kalır, Mi’ye çözülür', midi: 65 },
      { big: 'C–D–E', title: 'Geçit Sesi', sub: 'Re, Do ile Mi’yi bağlar', midi: 62 },
      { big: '↗ ↘', title: 'Ters Hareket', sub: 'Kontrpuan dengesi (Bach)', midi: 67 },
    ],
  },
  {
    id: 'read-26-math-z12-plr',
    phase: 'Aşama 7 · İleri Armoni, Modülasyon, Matematik & Klavye Tekniği',
    stepNo: 36,
    title: '36. Müzik Matematiği: Z₁₂, Transpozisyon & Neo-Riemannian PLR',
    subtitle: 'Tek parmak hareketiyle film müziği akor dönüşümleri (Thomas Fiore kitabı)',
    badge: 'Matematik & PLR',
    bookRef: 'Thomas M. Fiore — Music and Mathematics (Ch. 1–4: Z₁₂, Tₙ/Iₙ & PLR Group)',
    intro:
      'Kütüphanemizdeki Prof. Thomas Fiore’nin "Music and Mathematics" kitabını doğrudan klavyeye taşıyoruz! Bir akordaki 3 tuştan SADECE BİRİNİ 1 veya 2 adım kaydırarak 3 sihirli komşu akora (P, L, R) anında geçebilirsin — modern film müziklerinin gizli silahı budur.',
    deepTheory: [
      'Perde Sınıfları ve Z₁₂ (Mod 12 Saat Aritmetiği): 12 nota saat kadranı gibi 0’dan 11’e numaralanır (C=0, C♯=1, …, B=11). Bir melodiyi n yarım ses yukarı taşımak Transpozisyon Tₙ(x) = (x + n) mod 12; aynalamak ise İnversiyon Iₙ(x) = (-x + n) mod 12 işlemidir (T/I Dihedral Grubu D₁₂, 24 eleman).',
      'Neo-Riemannian PLR Dönüşümleri (Minimum Parmak Hareketi):\n• P (Parallel / Paralel): 3’lüyü 1 yarım ses oynat → C [0,4,7] ↔ Cm [0,3,7].\n• R (Relative / İlgili): 5’liyi 2 yarım ses oynat → C [0,4,7] ↔ Am [9,0,4].\n• L (Leading-Tone / Yeden): Kökü 1 yarım ses aşağı kaydır → C [0,4,7] ↔ Em [11,4,7].',
      'Bu 3 temel işlem (P, L, R) 24 majör/minör üçlü akor üzerinde tek-parmakla gezinen bir grup oluşturur (Film bestecileri Hans Zimmer ve John Williams, klasik kadans yerine P–L–R zincirleriyle epik/gizemli atmosfer yaratır!).',
    ],
    formulaBox: {
      title: 'Z₁₂ Perde Cebiri & PLR Akor Dönüşüm Grubu',
      equation: 'Tₙ(x) = (x + n) mod 12  |  P(C)=Cm (±1)  |  R(C)=Am (±2)  |  L(C)=Em (±1)',
      explanation:
        'P, L ve R işlemlerinin her biri kendi tersidir (P² = L² = R² = e) ve iki ortak sesi koruyarak yalnızca tek bir parmağı hareket ettirir.',
    },
    rules: [
      'P (Paralel): Do–Mi–Sol → Do–Mi♭–Sol (sadece orta parmak 1 yarım ses iner).',
      'R (İlgili): Do–Mi–Sol → La–Do–Mi (sadece Sol → La, 2 yarım ses).',
      'L (Yeden): Do–Mi–Sol → Si–Mi–Sol (sadece Do → Si, 1 yarım ses aşağı).',
    ],
    drillTitle:
      'Thomas Fiore’nin P, R ve L dönüşümlerini Do Majör merkezinden tek parmak hareketiyle deneyimleyin (C → P: Cm → C → R: Am → C → L: Em → C):',
    midis: [60, 64, 67, 60, 63, 67, 60, 64, 67, 60, 64, 69, 60, 64, 67, 59, 64, 67, 60],
    accidentalStyle: 'flat',
    chordDrills: [
      {
        symbol: 'C (Merkez)',
        name: 'Do Majör [0, 4, 7]',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'P(C) → Cm',
        name: 'Paralel (Mi → Mi♭, 1 adım)',
        midis: [60, 63, 67],
        hint: 'Do4 + Mi♭4 + Sol4 (PC: A + E + G)',
      },
      {
        symbol: 'C (Dönüş)',
        name: 'P² = e (Mi♭ → Mi)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'R(C) → Am',
        name: 'İlgili (Sol → La, 2 adım · C–E sabit!)',
        midis: [60, 64, 69],
        hint: 'Do4 + Mi4 + La4 (PC: A + D + H)',
      },
      {
        symbol: 'C (Dönüş)',
        name: 'R² = e (La → Sol)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'L(C) → Em',
        name: 'Yeden (Do → Si, 1 adım)',
        midis: [59, 64, 67],
        hint: 'Si3 + Mi4 + Sol4 (PC: V + D + G)',
      },
      {
        symbol: 'C (Final)',
        name: 'L² = e (Si → Do!)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'P', title: 'Paralel (C ↔ Cm)', sub: 'Tek parmak: Mi ↔ Mi♭', midi: 63 },
      { big: 'R', title: 'İlgili (C ↔ Am)', sub: 'Tek parmak: Sol ↔ La', midi: 57 },
      { big: 'L', title: 'Yeden (C ↔ Em)', sub: 'Tek parmak: Do ↔ Si', midi: 59 },
      { big: 'ℤ₁₂', title: 'Mod 12 Saat', sub: 'Tₙ & Iₙ simetrileri (Fiore)', midi: 60 },
    ],
  },
  {
    id: 'read-27-beyer-two-hands',
    phase: 'Aşama 7 · İleri Armoni, Modülasyon, Matematik & Klavye Tekniği',
    stepNo: 37,
    title: '37. İki El Koordinasyonu & Alberti Bası (Beyer Op. 101)',
    subtitle: 'Sol elde akıcı eşlik kalıbı + sağ elde melodi (Mozart & Beyer metodu)',
    badge: 'Beyer & İki El',
    bookRef: 'Ferdinand Beyer — Op. 101 (Part II: Two-Hand Independence & Accompaniment)',
    intro:
      'Kütüphanemizdeki Ferdinand Beyer Op. 101 kitabının kalbi, iki elin birbirinden bağımsız çalışabilmesidir. Sol elin en ünlü eşlik kalıbı olan "Alberti Bası"nı (Alt – Üst – Orta – Üst) öğrenince, en basit sağ el melodisi bile Mozart sonatı gibi dolgun duyulur!',
    deepTheory: [
      'Alberti Bası Nedir? Bir üçlü akoru aynı anda basmak yerine "En Alt – En Üst – Orta – En Üst" sırasıyla eşit sekizliklerle dalgalandırmaktır. Örneğin Fa Majör (F3–A3–C4) için: Fa3 → Do4 → La3 → Do4! Bu kalıp sol ele ritmik bir motor görevi verir.',
      'Beyer Op. 101 İki El Çalışma Sırası (Nöromotor Yöntem): Asla iki eli ilk saniyede birleştirmeye çalışma! (1) Önce sadece sol eli gözün kapalı çalabilecek kadar otomatikleştir, (2) sonra sağ el melodisini tek başına çal, (3) en son metronomu yarı hıza indirip iki eli birleştir.',
      'Casio SA-11’in sol bölgesindeki F3–C4 aralığı sol el Alberti bası için, sağdaki D4–C6 aralığı ise sağ el melodisi için ideal şekilde ikiye ayrılabilir.',
    ],
    formulaBox: {
      title: 'Alberti Bas Kalıbı (Fa Majörde Sol El: F → C7/G → F)',
      equation: 'Alberti = [Alt – Üst – Orta – Üst]   |   F3–C4–A3–C4  →  G3–C4–B♭3–C4  →  F3',
      explanation:
        'Parmak numarası sol elde: 5 (serçe) – 1 (başparmak) – 3 (orta) – 1 (başparmak). 2. ölçüdeki Sol3–Do4–Si♭3–Do4 (C7/G) kalıbı pürüzsüzce tekrar Fa Majöre çözülür.',
    },
    rules: [
      'Alberti Bası = Alt (5. parmak) – Üst (1. parmak) – Orta (3. parmak) – Üst (1. parmak).',
      'Modern Pop Alternatifi: 1–5–8 kırık akoru (ör. F3–C4–F4) pop ve baladlarda çok yaygın sol el eşliğidir.',
      'İki eli birleştirmeden önce mutlaka her eli ayrı ayrı ("Hands Separate") akıcı hale getir.',
      'Sol el eşliktir: her zaman sağ eldeki melodiden biraz daha hafif ve yumuşak çalınmalıdır.',
    ],
    drillTitle:
      'Fa (Bas) Anahtarında sol el Alberti Bası kalıbını (Fa3–Do4–La3–Do4 → Sol3–Do4–Si♭3–Do4 → Fa3) çalın:',
    midis: [53, 60, 57, 60, 53, 60, 57, 60, 55, 60, 58, 60, 53],
    durations: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 2],
    fingerings: [5, 1, 3, 1, 5, 1, 3, 1, 4, 1, 2, 1, 5],
    clef: 'bass',
    accidentalStyle: 'flat',
    keySignature: 'F',
    timeSignature: '4/4',
    grandStaffDemo: {
      caption:
        'Beyer Op. 101 Çift Porte Örneği: Altta Sol El Alberti Bası (Fa3–Do4–La3–Do4 → Sol3–Do4–Si♭3–Do4, PC: Z/A/C/X/3) + Üstte Sağ El Melodisi',
      trebleMidis: [69, 69, 72, 72, 70, 70, 67, 69],
      bassMidis: [53, 60, 57, 60, 55, 60, 58, 53],
      trebleFingerings: [3, 3, 5, 5, 4, 4, 2, 3],
      bassFingerings: [5, 1, 3, 1, 4, 1, 2, 5],
    },
    kind: 'guided',
    visualCards: [
      { big: '5–1–3–1', title: 'Alberti Bası', sub: 'Fa3 – Do4 – La3 – Do4 (sol el)', midi: 53 },
      { big: '𝄢', title: 'Sol El Bölgesi', sub: 'Casio SA-11 F3–C4 eşlik alanı', midi: 57 },
      { big: 'Beyer', title: 'Hands Separate', sub: 'Önce tek tek, sonra yavaşça birlikte', midi: 60 },
    ],
  },
  {
    id: 'read-28-hanon-technique',
    phase: 'Aşama 7 · İleri Armoni, Modülasyon, Matematik & Klavye Tekniği',
    stepNo: 38,
    title: '38. Parmak Çevikliği, Başparmak Geçişi & Hanon Virtüözlük Planı',
    subtitle: '1–2–3–[1] gam geçiş tekniği, Hanon No. 1 ve ömür boyu günlük çalışma sistemi',
    badge: 'Hanon & Teknik',
    bookRef: 'Charles-Louis Hanon — The Virtuoso Pianist Part I (Etüt 1–20) · Beyer Op. 101',
    intro:
      'Adım 12’de Do Majör gamında tanıştığımız "Başparmak Altından Geçiş" (Thumb-Under) tekniğini şimdi hızlandırıp otomatikleştiriyoruz! Bu adımda hem 1–2–3–[1] geçişini kalıcı hale getirecek hem de ünlü Hanon Etüt #1 ısınmasıyla 4. ve 5. parmaklarını güçlendireceksin.',
    deepTheory: [
      '1 Oktav Do Majör Gamı Altın Parmak Sırası (Sağ El):\n• Çıkış: Do(1) – Re(2) – Mi(3) → [Başparmak 3. parmağın ALTINDAN geçer!] → Fa(1) – Sol(2) – La(3) – Si(4) – Do5(5).\n• İniş: Do5(5) – Si(4) – La(3) – Sol(2) – Fa(1) → [3. parmak başparmağın ÜSTÜNDEN aşar!] → Mi(3) – Re(2) – Do(1).',
      'Hanon Etüt #1 (Parmak Bağımsızlığı Klasiği): 1. parmakla 2. parmak arasında 1 tuş atlayarak (Do → Mi → Fa → Sol → La → Sol → Fa → Mi → Re → Fa → Sol → La → Si...) ilerler. Özellikle doğal olarak zayıf olan 4. (yüzük) ve 5. (serçe) parmakları diğerleriyle eşit güce getirir.',
      'Ömür Boyu 20 Dakikalık Bilimsel Çalışma Rutini: 5 dk Hanon/Gam ısınması (metronomla yavaş & eşit) + 10 dk yeni parça/Beyer etüdü (zor 2 ölçüyü yavaşça tekrar) + 5 dk özgür doğaçlama veya sevdiğin bir şarkıyı baştan sona çalma!',
    ],
    formulaBox: {
      title: 'Sağ El 1-Oktav Gam & Hanon #1 Deseni',
      equation: 'Gam Parmak: 1–2–3 | (alt geçiş) 1–2–3–4–5   |   Hanon #1: C–E–F–G–A–G–F–E → D–F–G–A–B–A–G–F',
      explanation:
        'Hız her zaman gevşeklik ve eşit ritmin yan ürünüdür; metronomu ancak tüm notalar %100 pürüzsüz duyulduğunda 5 BPM artır.',
    },
    rules: [
      'Çıkarken 3. parmaktan sonra başparmağı alttan geçir (1–2–3–1–2–3–4–5).',
      'İnerken başparmaktan sonra 3. parmağı üstten aşır (5–4–3–2–1–3–2–1).',
      'Hanon çalışırken asla acele etme: 60 BPM’de kristal gibi eşit basmak, 120 BPM’de dağınık çalmaktan 10 kat değerlidir.',
    ],
    drillTitle:
      'Ünlü Hanon Etüt #1 ısınma kalıbını (Do4–Mi4–Fa4–Sol4–La4–Sol4–Fa4–Mi4 → Re4–Fa4–Sol4–La4–Si4–La4–Sol4–Fa4 → Do4) çalın:',
    midis: [60, 64, 65, 67, 69, 67, 65, 64, 62, 65, 67, 69, 71, 69, 67, 65, 60],
    durations: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 4],
    fingerings: [1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1],
    timeSignature: '4/4',
    kind: 'guided',
    visualCards: [
      { big: '1-2-3|1', title: 'Başparmak Altı', sub: 'Mi(3) → Fa(1) pürüzsüz geçiş', midi: 65 },
      { big: 'Hanon #1', title: 'Parmak Eşitleme', sub: '4. ve 5. parmak güçlendirme', midi: 69 },
      { big: '60→100', title: 'Metronom Disiplini', sub: 'Gevşek bilek, eşit vuruşlar', midi: 72 },
    ],
  },

  // === AŞAMA 8: MÜZİK FORMLARI, CAZ/POP ARMONİ, KONTRPUAN & MAKAM KÖPRÜSÜ ===
  {
    id: 'read-29-musical-forms',
    phase: 'Aşama 8 · Müzik Formları, Caz/Pop Armoni, Kontrpuan & Makam Köprüsü',
    stepNo: 39,
    title: '39. Büyük Müzik Formları: Binary (AB), Ternary (ABA), Rondo & Sonat',
    subtitle: 'Tekrar, kontrast ve gelişim: büyük bestelerin mimari planı',
    badge: 'Büyük Formlar',
    bookRef: 'Andre Mount — Part VI (Binary, Ternary, Rondo & Sonata-Allegro Form)',
    intro:
      'Kısa bir 8 ölçülük cümleyi 5 dakikalık bir esere nasıl dönüştürürsün? Besteciler tıpkı bir mimar gibi kanıtlanmış kat planları (Formlar) kullanır: İkili (AB), Üçlü (ABA), Rondo (ABACA) ve klasik müziğin zirvesi Sonat-Allegro!',
    deepTheory: [
      'İkili Form (Binary: A – B) & Yuvarlak İkili (Rounded Binary: A – B – A’): Barok dans süitlerinin (Bach menüetleri) temel yapısıdır. A bölümü genellikle tonikten (I) dominanta (V) gider; B bölümü kontrast yaratıp tekrar toniğe (I) döner.',
      'Üçlü Form (Ternary: A – B – A) & Rondo (A – B – A – C – A): Üçlü formda B bölümü tamamen bağımsız yeni bir ruh halidir (ör. Chopin noktürnleri). Rondo’da ise akılda kalan ana nakarat (A) her yeni hikâyeden (B, C) sonra sevinçle geri döner (Beethoven "Für Elise" tam bir Rondodur!).',
      'Sonat-Allegro Formu (3 Büyük Perde): (1) Sergi (Exposition — 1. Tema tonikte, 2. Tema dominantta tanıtılır), (2) Gelişme (Development — temalar parçalanır, modüle olur, gerilim zirve yapar), (3) Yeniden Sergi (Recapitulation — iki tema da ev tonunda barışır!).',
    ],
    formulaBox: {
      title: 'Klasik Büyük Form Mimarisi (Andre Mount Part VI)',
      equation:
        'Binary: ||: A :||: B :||   |   Rondo: A – B – A – C – A   |   Sonat: Sergi(I→V) → Gelişme → Yeniden Sergi(I)',
      explanation:
        'Aynı mimari ilke modern film ve pop müzikte de işler: tanıdık tema (güven) + yeni tema (merak) + eve dönüş (tatmin).',
    },
    rules: [
      'Binary (AB) = İki dengeli bölüm · Ternary (ABA) = Tema – Kontrast – Tam Dönüş.',
      'Rondo (ABACA) = Ana nakaratın (A) farklı bölümler arasında tekrar dönmesi (ör. Für Elise).',
      'Sonat-Allegro = Sergi (tanışma) → Gelişme (çatışma) → Yeniden Sergi (çözülüm).',
    ],
    drillTitle:
      'Rondo (A – B – A – C – A) formunu 3/4 ölçüde 5 belirgin bölümle çalın: A(Do–Mi–Sol) | B(Fa–La–Sol) | A | C(La–Si–Do5) | A:',
    midis: [60, 64, 67, 65, 69, 67, 60, 64, 67, 69, 71, 72, 60, 64, 67, 60],
    durations: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 3],
    timeSignature: '3/4',
    kind: 'guided',
    visualCards: [
      { big: 'A–B', title: 'Binary Form', sub: 'İkili Barok dans planı', midi: 60 },
      { big: 'A–B–A', title: 'Ternary Form', sub: 'Tema → Kontrast → Dönüş', midi: 65 },
      { big: 'ABACA', title: 'Rondo (Für Elise)', sub: 'Dönen ana nakarat', midi: 67 },
      { big: 'Sonat', title: 'Sonat-Allegro', sub: 'Sergi → Gelişme → Dönüş', midi: 72 },
    ],
  },
  {
    id: 'read-30-jazz-pop-ii-v-i',
    phase: 'Aşama 8 · Müzik Formları, Caz/Pop Armoni, Kontrpuan & Makam Köprüsü',
    stepNo: 40,
    title: '40. Caz & Pop Armonisi: ii–V–I, add9/6 Uzantıları & Triton İkamesi',
    subtitle: 'Modern lo-fi, caz piyano ve zengin pop akor renkleri (4-ses polifoni)',
    badge: 'Caz & Pop',
    bookRef: 'Andre Mount — Extended Harmonies & Jazz Voicings · Modern Functional Harmony',
    intro:
      'Caz, lo-fi ve modern pop piyanistlerinin akorları neden klasik üçlülerden bu kadar "sıcak, yumuşak ve sofistike" duyulur? Sırrı 3 araçtadır: 7’li ii–V–I yürüyüşü, 9’lu/6’lı renk notaları (add9, C6) ve sihirli Triton İkamesi (D♭7 → Cmaj7)!',
    deepTheory: [
      'Cazın Kalbi — Yedili ii7 – V7 – Imaj7: Do Majör’de Dm7 (Re–Fa–La–Do) → G7 (Sol–Si–Re–Fa) → Cmaj7 (Do–Mi–Sol–Si). Dikkat et: Dm7’deki Do (7’li) sadece yarım ses inip G7’nin Si’sine, G7’deki Fa da yarım ses inip Cmaj7’nin Mi’sine akar (pürüzsüz kılavuz sesler / guide tones!).',
      'Renk Uzantıları (Cadd9 & C6): Do Majör üçlüsüne (Do–Mi–Sol) 2. derece olan Re’yi eklediğinde "Cadd9" (modern pop/ballad ışıltısı), 6. derece olan La’yı eklediğinde "C6" (sıcak nostaljik caz kapanışı) elde edersin — üstelik hepsi tam 4 tuşla SA-11’e sığar!',
      'Triton İkamesi (Tritone Substitution — G7 yerine D♭7): G7’nin gerilim çekirdeği olan Si–Fa (triton = 6 yarım ses) aralığı, tam yarım oktav uzaktaki D♭7 akorunun da (Re♭–Fa–La♭–Si) birebir içindedir! Bu yüzden Dm7 → D♭7 → Cmaj7 geçişi bas hattında kromatik (Re → Re♭ → Do) kayarak büyüleyici bir caz rengi verir.',
    ],
    formulaBox: {
      title: 'Caz ii–V–I & Triton İkamesi (Kromatik Bas)',
      equation: 'Standart: Dm7 → G7 → Cmaj7   |   Triton İkamesi: Dm7 → D♭7 [Db,F,Ab,B] → Cmaj7',
      explanation:
        'G7 (B–F) ile D♭7 (F–C♭/B) aynı triton çekirdeğini paylaşır (6 + 6 = 12 mod 12); bu yüzden birbirinin yerine geçebilirler!',
    },
    rules: [
      'Dm7 → G7 → Cmaj7 (ii7–V7–Imaj7) caz ve lo-fi müziğin en temel akor yürüyüşüdür.',
      'Cadd9 (Do–Re–Mi–Sol) ve C6 (Do–Mi–Sol–La), sıradan C akorunu anında zenginleştirir.',
      'Triton İkamesi: V7 (G7) yerine yarım ses üstteki ♭II7 (D♭7) basarak kromatik bas elde et (Re → Re♭ → Do).',
    ],
    drillTitle:
      'Caz ii7–V7–Imaj7 yürüyüşünü, Cadd9 rengini ve Triton İkamesini (D♭7 → C6) aynı anda 4 tuşla çalın:',
    midis: [62, 65, 69, 72, 55, 59, 62, 65, 60, 64, 67, 71, 60, 62, 64, 67, 61, 65, 68, 71, 60, 64, 67, 69],
    accidentalStyle: 'flat',
    chordDrills: [
      {
        symbol: 'ii7 · Dm7',
        name: 'Re Minör 7 (Hazırlık)',
        midis: [62, 65, 69, 72],
        hint: 'Re4 + Fa4 + La4 + Do5 (PC: S + F + H + K)',
      },
      {
        symbol: 'V7 · G7',
        name: 'Sol Dominant 7 (Gerilim)',
        midis: [55, 59, 62, 65],
        hint: 'Sol3 + Si3 + Re4 + Fa4 (PC: X + V + S + F)',
      },
      {
        symbol: 'Imaj7 · Cmaj7',
        name: 'Do Majör 7 (Sıcak Çözülüm)',
        midis: [60, 64, 67, 71],
        hint: 'Do4 + Mi4 + Sol4 + Si4 (PC: A + D + G + J)',
      },
      {
        symbol: 'Cadd9',
        name: 'Pop 9’lu Işıltı (Do–Re–Mi–Sol)',
        midis: [60, 62, 64, 67],
        hint: 'Do4 + Re4 + Mi4 + Sol4 (PC: A + S + D + G)',
      },
      {
        symbol: '♭II7 · D♭7',
        name: 'Triton İkamesi (G7 Yerine!)',
        midis: [61, 65, 68, 71],
        hint: 'Re♭4 + Fa4 + La♭4 + Si4 (PC: W + F + Y + J)',
      },
      {
        symbol: 'C6',
        name: 'Klasik Caz Kapanışı (Do–Mi–Sol–La)',
        midis: [60, 64, 67, 69],
        hint: 'Do4 + Mi4 + Sol4 + La4 (PC: A + D + G + H)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'ii–V–I', title: 'Caz Motoru', sub: 'Dm7 → G7 → Cmaj7', midi: 62 },
      { big: 'add9', title: 'Cadd9 Rengi', sub: 'Do–Re–Mi–Sol (parlak pop)', midi: 62 },
      { big: 'D♭7', title: 'Triton İkamesi', sub: 'Re → Re♭ → Do kromatik bas', midi: 61 },
      { big: 'C6', title: 'Sıcak C6 Bitiş', sub: 'Do–Mi–Sol–La (nostaljik)', midi: 69 },
    ],
  },
  {
    id: 'read-31-counterpoint-species',
    phase: 'Aşama 8 · Müzik Formları, Caz/Pop Armoni, Kontrpuan & Makam Köprüsü',
    stepNo: 41,
    title: '41. İki Sesli Kontrpuan (1. Tür): Ters Hareket & Paralel 5’li/8’li Kuralı',
    subtitle: 'Bach füglerinin temeli: birbirinden bağımsız iki melodinin uyumu',
    badge: 'Kontrpuan',
    bookRef: 'Andre Mount — Species Counterpoint & Voice Independence · Fux Gradus ad Parnassum',
    intro:
      'Akor eşliği yerine iki ayrı melodi aynı anda çalıp ikisi de kendi başına güzel duyulduğunda buna "Kontrpuan" (nota karşı nota) denir! Bach’ın tüm dehası burada yatar: iki ses birbirine ters yönde aktığında her ikisi de özgürce parlar.',
    deepTheory: [
      '4 Hareket Türü (İki Ses Birbirine Göre Nasıl Akar?):\n• Ters Hareket (Contrary): Biri çıkarken diğeri iner — kontrpuanın ALTIN kuralıdır, maksimum bağımsızlık verir!\n• Eğik Hareket (Oblique): Bir ses sabit kalırken diğeri hareket eder.\n• Benzer Hareket (Similar): İkisi de aynı yöne ama farklı mesafe gider.\n• Paralel Hareket (Parallel): İkisi aynı aralıkla aynı yöne gider (3’lü ve 6’lılar harika, ama 5’li ve 8’liler YASAK!).',
      'Paralel 5’li ve Paralel 8’li Neden Yasaktır? (Akustik Neden!): Oktav (2:1) ve Tam Beşli (3:2) akustik olarak o kadar güçlü kaynaşır ki, iki ses arka arkaya iki kez 5’li veya 8’li paralel yürürse beyin onları iki bağımsız melodi değil, tek bir kalınlaşmış ses olarak algılar — bağımsızlık kaybolur!',
      '1. Tür Kontrpuan (Nota Karşı Nota): Her dikey çift mutlaka konsonant bir aralık (3’lü, 6’lı, 5’li, 8’li) olmalı ve bitişte iki ses zıt yönden 6’lıdan 8’liye açılıp kapanmalıdır (Clausula Vera!).',
    ],
    formulaBox: {
      title: '1. Tür Kontrpuan Altın Kuralları',
      equation:
        'İzinli Dikey Aralıklar: {3, 6, 5, 8}  |  En İyi: Ters Hareket + 3’lü/6’lı  |  Yasak: Paralel 5→5, 8→8',
      explanation:
        'Aşağıdaki Çift Portede (Grand Staff) sol el (Fa3→Sol3→La3→Sol3→La3→Do4→Sol3→Fa3) ile sağ elin (Fa4→Mi4→Fa4→Sol4→Fa4→Mi4→Mi4→Fa4) sıfır paralel 5’li/8’li ile ters akışını incele!',
    },
    rules: [
      'Ters Hareket (biri çıkarken diğeri iner) iki melodiyi en net şekilde ayırır.',
      'Paralel 3’lü ve 6’lılar zengin ve sıcaktır; paralel 5’li ve 8’liler seslerin bağımsızlığını öldürür.',
      'Bitişte (Clausula Vera) iki ses ters yönden 6’lıdan Oktava kapanır (Sol3+Mi4 → Fa3+Fa4).',
    ],
    drillTitle:
      'Çift Portedeki 1. Tür Kontrpuan örneğinin üst (soprano) melodisini çalın; ardından sol elle alttaki bası deneyin:',
    midis: [65, 64, 65, 67, 65, 64, 64, 65],
    keySignature: 'F',
    timeSignature: '4/4',
    grandStaffDemo: {
      caption:
        '1. Tür Kontrpuan (Clausula Vera · Fa Majör): Üst Ses (Fa4–Mi4–Fa4–Sol4–Fa4–Mi4–Mi4–Fa4) × Alt Ses (Fa3–Sol3–La3–Sol3–La3–Do4–Sol3–Fa3)',
      trebleMidis: [65, 64, 65, 67, 65, 64, 64, 65],
      bassMidis: [53, 55, 57, 55, 57, 60, 55, 53],
      trebleFingerings: [2, 1, 2, 3, 2, 1, 1, 2],
      bassFingerings: [5, 4, 3, 4, 3, 1, 4, 5],
    },
    kind: 'guided',
    visualCards: [
      { big: '↗ ↘', title: 'Ters Hareket', sub: 'Bağımsız seslerin altın kuralı', midi: 65 },
      { big: '3 / 6', title: '3’lü & 6’lılar', sub: 'En sıcak kontrpuan aralıkları', midi: 64 },
      { big: '6 → 8', title: 'Clausula Vera', sub: 'Ters yönlü klasik kapanış', midi: 53 },
    ],
  },
  {
    id: 'read-32-chromatic-harmony',
    phase: 'Aşama 8 · Müzik Formları, Caz/Pop Armoni, Kontrpuan & Makam Köprüsü',
    stepNo: 42,
    title: '42. Kromatik Armoni: Eksik Yedili Geçişler & Neapolitan (♭II6) Rengi',
    subtitle: 'Romantik dönem ve film müziklerinin sinematik dramatik akorları',
    badge: 'Kromatik Armoni',
    bookRef: 'Andre Mount — Part V (Chromatic Harmony: Diminished 7th, Neapolitan 6th & Augmented 6th)',
    intro:
      'Beethoven, Chopin ve modern film bestecileri (Hans Zimmer, John Williams) dinleyiciyi bir anda koltuğundan zıplatan o epik gerilimi nasıl yaratır? Gamın dışından ödünç alınan iki güçlü kromatik silahla: Eksik Yedili geçiş akoru (C♯°7) ve Neapolitan Altılısı (D♭/F)!',
    deepTheory: [
      'İkincil Eksik Yedili (vii°7/ii — C♯°7 → Dm): Do Majör’den Re Minör’e (Dm) geçerken araya Do♯–Mi–Sol–Si♭ (C♯°7) koy! Tam simetrik 3’er yarım seslik bu akor, Do→Do♯→Re kromatik bas yürüyüşüyle dinleyiciyi mıknatıs gibi Dm’ye çeker.',
      'Neapolitan Altılısı (N6 = ♭II6 — Do Majör’de D♭/F): Gamın 2. derecesini yarım ses pesleştirip (Re → Re♭) üzerine 1. çevrim majör akor kurmaktır: Fa – La♭ – Re♭! Özellikle dramatik, trajik veya epik bir zirve anında dominant (G) öncesinde kullanıldığında tüyler ürperten bir sinematik etki verir.',
      'Artık Altılı (Augmented 6th) Fikri: Bas yarım ses inerken (La♭→Sol) üst ses yarım ses çıkarak (Fa♯→Sol) Dominant (G) oktavını iki taraftan kıskaç gibi sıkıştırır — klasik senfonilerin en güçlü gerilim doruğudur.',
    ],
    formulaBox: {
      title: 'Kromatik Gerilim Zinciri (Do Majör Bağlamında)',
      equation: 'C  →  C♯°7 [C♯,E,G,B♭]  →  Dm  →  N6: D♭/F [F,A♭,D♭]  →  G  →  C',
      explanation:
        'C♯°7 kromatik köprüdür; D♭/F (Neapolitan 6th) ise yarım ses üstten G dominantına düşen olağanüstü dramatik bir pre-dominanttır.',
    },
    rules: [
      'C♯°7 (Do♯–Mi–Sol–Si♭), C ile Dm arasına ipek gibi kromatik gerilim köprüsü kurar.',
      'Neapolitan (D♭/F = Fa–La♭–Re♭), dominant (G) öncesinde güçlü film/opera dramı yaratır.',
      'Kromatik akorlar baharat gibidir: az ve doğru yerde kullanıldığında tüm parçayı unutulmaz kılar.',
    ],
    drillTitle: 'Sinematik kromatik yürüyüşü (C → C♯°7 → Dm → D♭/F [Neapolitan] → G → C) çalın:',
    midis: [60, 64, 67, 61, 64, 67, 70, 62, 65, 69, 65, 68, 73, 55, 59, 62, 60],
    accidentalStyle: 'flat',
    noteSpellings: [
      null,
      null,
      null,
      'sharp',
      null,
      null,
      'flat',
      null,
      null,
      null,
      null,
      'flat',
      'flat',
      null,
      null,
      null,
      null,
    ],
    chordDrills: [
      {
        symbol: 'I · C',
        name: 'Do Majör (Başlangıç)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'C♯°7',
        name: 'Eksik Yedili Geçiş (vii°7/ii)',
        midis: [61, 64, 67, 70],
        hint: 'Do♯4 + Mi4 + Sol4 + Si♭4 (PC: W + D + G + U)',
        accidentalStyle: 'mixed',
      },
      {
        symbol: 'ii · Dm',
        name: 'Re Minör (Çözülüm)',
        midis: [62, 65, 69],
        hint: 'Re4 + Fa4 + La4 (PC: S + F + H)',
      },
      {
        symbol: 'N6 · D♭/F',
        name: 'Neapolitan Altılısı (Epik Dram!)',
        midis: [65, 68, 73],
        hint: 'Fa4 + La♭4 + Re♭5 (PC: F + Y + O)',
        accidentalStyle: 'flat',
      },
      {
        symbol: 'V · G',
        name: 'Sol Majör (Dominant)',
        midis: [55, 59, 62],
        hint: 'Sol3 + Si3 + Re4 (PC: X + V + S)',
      },
      {
        symbol: 'I · C',
        name: 'Do Majör (Final Çözülüm)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: 'C♯°7', title: 'Eksik 7’li Köprü', sub: 'Do → Do♯ → Re kromatik geçiş', midi: 61 },
      { big: 'N6', title: 'Neapolitan (D♭/F)', sub: 'Fa–La♭–Re♭ sinematik dram', midi: 68 },
      { big: 'Aug6', title: 'Kıskaç Çözülüm', sub: 'La♭→Sol & Fa♯→Sol (V)', midi: 66 },
    ],
  },
  {
    id: 'read-33-turkish-makam-bridge',
    phase: 'Aşama 8 · Müzik Formları, Caz/Pop Armoni, Kontrpuan & Makam Köprüsü',
    stepNo: 43,
    title: '43. Türk Müziği Makam Köprüsü: Koma vs. 12-TET & Hicaz / Kürdi / Nihavend',
    subtitle: 'Batı klavyesi (Casio SA-11) ile Türk müziği dizileri arasındaki bilimsel köprü',
    badge: 'Makam Köprüsü',
    bookRef: 'Karşılaştırmalı Müzik Kuramı · 12-TET vs. 53-TET (Holdrian Koma) & Makam Dizileri',
    intro:
      'Casio SA-11 gibi sabit tuşlu Batı klavyeleri 1 oktavı 12 eşit yarım sese (12-TET) böler; klasik Türk müziği ise 1 tam sesi 9 "koma"ya (1 oktav = 53 koma) bölerek mikrotonal nüanslar kullanır. Peki SA-11’de Türk müziği makamlarının karakterini nasıl tanıyıp çalabiliriz?',
    deepTheory: [
      'Koma Nedir? (Mühendislik Perspektifi): 12-TET’te 1 yarım ses = 100 cent, 1 tam ses = 200 cent’tir. Türk müziğinde (Arel-Ezgi-Uzdilek sistemi) 1 tam ses 9 komaya bölünür (1 koma ≈ 22.64 cent). Ud, ney ve kemençe perdesiz olduğu için 1–4 komalık mikrotonal basabilir; sabit tuşlu piyano/SA-11 ise bu dizilerin en yakın 12-TET karşılığını verir.',
      'Casio SA-11’de Hemen Tanıyacağın 3 Temel Makam Rengi (Re Karar Üzerinde):\n• Hicaz Ailesi — Hümayun Dizisi [1 – 3 – 1 – 2 – 1 – 2 – 2]: Re – Mi♭ – Fa♯ – Sol – La – Si♭ – Do – Re (Batı’da Phrygian Dominant)! Mi♭ ile Fa♯ arasındaki 3 yarım seslik "Artık İkili" sıçrama, Hicaz ailesinin o unutulmaz Anadolu ve Doğu rengini anında verir (klasik Hicaz makamında çıkıcı 6. derece Si♮/Eviç eğilimlidir; Si♭ ile tam Hümayun rengi duyulur).\n• Kürdi Dizisi [1 – 2 – 2 – 2 – 1 – 2 – 2]: Re – Mi♭ – Fa – Sol – La – Si♭ – Do – Re (Batı’daki Phrygian modu ile 12-TET’te aynı tuşlar!).\n• Nihavend Dizisi: Batı’daki Minör (Armonik/Doğal) gama çok yakındır; duygusal Türk sanat müziği ve pop eserlerinin çoğunda kullanılır.',
      'Önemli Not: Sabit tuşlu klavyede makam çalarken "seyir" (makamın nereden başlayıp hangi güçlü perdede dinlenip karar perdesine indiği) en az dizi kadar önemlidir — Bolahenk akortta duyulan perde karşılığıyla Sol (Neva) etrafında dolaşıp Re (Dügah) kararında bitirmek gerçek makam hissini doğurur (yazılı Türk müziği notasında Dügah = La, Neva = Re olarak transpoze yazılır).',
    ],
    formulaBox: {
      title: '12-TET vs. 53-TET Koma & Re Hicaz (Hümayun) Vektörü',
      equation:
        '1 Koma ≈ 1200/53 ≈ 22.64 cent   |   Re Hicaz / Hümayun (12-TET): D – E♭ – F♯ – G – A – B♭ – C – D  [1,3,1,2,1,2,2]',
      explanation:
        'Hicaz dörtlüsündeki 3 yarım seslik (E♭ → F♯) sıçrama, 12-TET piyanoda bile anında tanınan güçlü bir kültürel renk yaratır (gerçek Türk müziğinde E♭ biraz daha tiz, F♯ biraz daha pes koma nüanslıdır).',
    },
    rules: [
      '12-TET klavyede koma basılamaz ama Hicaz (Hümayun), Kürdi ve Nihavend dizilerinin melodik iskeleti netçe çalınır.',
      'Re Hicaz / Hümayun = Re – Mi♭ – Fa♯ – Sol – La – Si♭ – Do – Re (Mi♭ → Fa♯ arası 3 yarım ses!).',
      'Kürdi dizisi 12-TET’te Phrygian moduna, Nihavend ise Minör gama karşılık gelir.',
    ],
    drillTitle:
      'Re Hicaz (Hümayun dizisi) kalıbını çıkıp inerek (Re4–Mi♭4–Fa♯4–Sol4–La4–Si♭4–Do5–Re5 → iniş) çalın:',
    midis: [62, 63, 66, 67, 69, 70, 72, 74, 72, 70, 69, 67, 66, 63, 62],
    accidentalStyle: 'mixed',
    kind: 'guided',
    visualCards: [
      { big: 'Hicaz', title: 'Re Hicaz (Hümayun)', sub: 'Re–Mi♭–Fa♯–Sol (3 ys sıçrama!)', midi: 66 },
      { big: 'Kürdi', title: 'Re Kürdi (Phrygian)', sub: 'Re–Mi♭–Fa–Sol (hüzünlü)', midi: 63 },
      { big: 'Nihavend', title: 'Nihavend (Minör)', sub: 'Duygusal sanat & pop rengi', midi: 69 },
      { big: '53-TET', title: '1 Koma ≈ 22.6¢', sub: 'Perdesiz çalgılarda mikroton', midi: 62 },
    ],
  },
  {
    id: 'read-34-capstone-composition',
    phase: 'Aşama 8 · Müzik Formları, Caz/Pop Armoni, Kontrpuan & Makam Köprüsü',
    stepNo: 44,
    title: '44. Bitirme Atölyesi: Kendi 8 Ölçülük Parçanı Bestele, Armonize Et & Kaydet',
    subtitle: '44 adımın tamamını tek bir gerçek eserde birleştiren final projesi',
    badge: 'Bitirme Projesi',
    bookRef: 'Tüm 4 Kaynak Birleşimi: Mount + Fiore + Beyer + Hanon · SA-11 Studio Finali',
    intro:
      'Tebrikler — 44 adımlı tam kapsamlı müzik yolculuğunun finalindesin! Bu adımda artık sadece başkasının notalarını çalmıyorsun: öğrendiğin tüm form, melodi, akor yürüyüşü ve kayıt becerilerini birleştirip kendi ilk 8 ölçülük parçanı üretiyorsun!',
    deepTheory: [
      '4 Adımda Profesyonel Mini Beste Tarifi (8 Ölçü = Soru + Cevap Cümlesi):\n1) Akor İskeletini Seç: C (2 ölçü) → Am (2 ölçü) → Dm7 (2 ölçü) → G7 → Cmaj7 (2 ölçü).\n2) Soru Melodisi Yaz (Ölçü 1–4): C ve Am akorlarının notalarını temel alıp komşu geçit notalarıyla yükselen, yarım kadans hissi veren bir melodi kur.\n3) Cevap Melodisi Yaz (Ölçü 5–8): Dm7 → G7 gerilimi üstünde doruğa çıkıp Cmaj7’de huzurla eve dön!\n4) Kaydet & Temizle: Parçanı "Music Maker" sekmesinde 16-adımlı ritimle birleştir veya Casio SA-11 Line-In ile "Kayıt Stüdyosu"nda kaydedip stüdyo filtresiyle WAV olarak dışa aktar!',
      'Buradan Sonrası: Sol menüdeki "Klavye Eğitimi → 20 Eser" repertuvarı, "Kütüphane"deki 4 eksiksiz PDF kitap ve "Kayıt Stüdyosu" ömür boyu senin müzik laboratuvarın olarak yanında.',
    ],
    formulaBox: {
      title: 'Final 8-Ölçülük Beste Şablonu (Period Form)',
      equation:
        'Soru (Ölçü 1–4): I (C) → vi (Am)   |   Cevap (Ölçü 5–8): ii7 (Dm7) → V7 (G7) ⇒ Imaj7 (Cmaj7)',
      explanation:
        'Bu 5 akorluk yapı hem pop, hem caz, hem film müziğinde kusursuz çalışan evrensel bir beste omurgasıdır.',
    },
    rules: [
      'Önce 5 final akorunu (C → Am → Dm7 → G7 → Cmaj7) akıcı şekilde basmayı oturt.',
      'Sonra "Arpej" moduna geçip bu akorların üzerinde kendi özgün melodini dene.',
      'Final parçanı "Kayıt Stüdyosu" veya "Music Maker" üzerinden WAV olarak kaydedip sakla!',
    ],
    drillTitle:
      'Bitirme projesinin final akor yürüyüşünü (C → Am → Dm7 → G7 → Cmaj7) veya kapanış melodisini çalın:',
    midis: [60, 64, 67, 69, 67, 64, 62, 65, 69, 67, 71, 74, 72],
    durations: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4],
    timeSignature: '4/4',
    grandStaffDemo: {
      caption:
        'Final 8-Ölçülük Beste Örneği: Altta Sol El Kök Basları (C–Am–Dm–G–C) + Üstte Sağ El Final Teması',
      trebleMidis: [64, 67, 69, 67, 65, 69, 71, 72],
      bassMidis: [60, 60, 57, 57, 62, 62, 55, 60],
      trebleFingerings: [2, 3, 4, 3, 2, 4, 5, 5],
      bassFingerings: [1, 1, 3, 3, 1, 1, 4, 1],
    },
    chordDrills: [
      {
        symbol: 'I · C',
        name: 'Ölçü 1–2 · Tema A (Ev)',
        midis: [60, 64, 67],
        hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)',
      },
      {
        symbol: 'vi · Am',
        name: 'Ölçü 3–4 · Duygusal Açılım',
        midis: [57, 60, 64],
        hint: 'La3 + Do4 + Mi4 (PC: C + A + D)',
      },
      {
        symbol: 'ii7 · Dm7',
        name: 'Ölçü 5–6 · Caz Hazırlığı',
        midis: [62, 65, 69, 72],
        hint: 'Re4 + Fa4 + La4 + Do5 (PC: S + F + H + K)',
      },
      {
        symbol: 'V7 · G7',
        name: 'Ölçü 7 · Zirve Gerilimi',
        midis: [55, 59, 62, 65],
        hint: 'Sol3 + Si3 + Re4 + Fa4 (PC: X + V + S + F)',
      },
      {
        symbol: 'Imaj7 · Cmaj7',
        name: 'Ölçü 8 · Final Çözülüm!',
        midis: [60, 64, 67, 71],
        hint: 'Do4 + Mi4 + Sol4 + Si4 (PC: A + D + G + J)',
      },
    ],
    kind: 'guided',
    visualCards: [
      { big: '1–4', title: 'Soru Cümlesi', sub: 'C → Am (merak uyandır)', midi: 60 },
      { big: '5–8', title: 'Cevap & Kadans', sub: 'Dm7 → G7 → Cmaj7', midi: 67 },
      { big: '44/44', title: 'Mezuniyet!', sub: 'Kendi parçanı kaydet (WAV)', midi: 72 },
    ],
  },
];
