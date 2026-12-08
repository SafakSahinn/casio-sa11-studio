// Graduate-Engineer-Grade 24-Step Academic Music Theory, Acoustics & Sight-Reading Curriculum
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
  filename: string; // Full PDF served from ./books/<filename>
  fullSizeLabel: string;
  fastFilename?: string; // Fast-loading Part I excerpt served from ./books/<fastFilename>
  fastSizeLabel?: string;
  fastLabel?: string;
  badge: string;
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
}

export interface ReadingLesson {
  id: string;
  phase:
    | 'Aşama 1 · Ses Fiziği, Akustik & Ritim'
    | 'Aşama 2 · Klavye Geometrisi & Temperaman'
    | 'Aşama 3 · Porte, Solfej & Armoni Matematiği'
    | 'Aşama 4 · Deşifre & Kulak Sınavı'
    | 'Aşama 5 · Eksiksiz Teori: Bas Anahtarı, Minör, Akorlar & Armoni';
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
  durations?: Array<4 | 2 | 1 | 0.5>;
  clef?: 'treble' | 'bass';
  chordDrills?: ChordDrillItem[];
  kind: 'basics' | 'guided' | 'durations' | 'measure' | 'quiz';
  visualCards?: VisualDemoCard[];
}

export const ACADEMIC_CURRICULUM: ReadingLesson[] = [
  // === AŞAMA 1: SES FİZİĞİ, AKUSTİK & RİTİM ===
  {
    id: 'read-0-0-sound-silence',
    phase: 'Aşama 1 · Ses Fiziği, Akustik & Ritim',
    stepNo: 1,
    title: '1. Ses Fiziği: Periyodik Dalga, Gürültü & Sessizlik',
    subtitle: 'Müziğin sinyal işleme ve akustik temeli',
    badge: 'Akustik 101',
    bookRef: 'Dave Benson — Ch. 1 (Waves & Harmonics) · Schmidt-Jones — Ch. 1.1',
    intro:
      'Müzik aslında üç temel yapı taşından oluşur: kulağa net ve berrak gelen müzikal ses, düzensiz gürültü ve melodiyi nefes aldıran bilinçli sessizlik (es). İlk adımda bu üçünü kulağımızla ayırt etmeyi öğreniyoruz.',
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
      'Müzikal Ses = Ayrık harmonik spektrumlu periyodik sinyal (belirli f₀ vardır).',
      'Gürültü = Sürekli ve düzensiz spektrumlu aperiodik sinyal (belirli nota yoktur).',
      'İnsan işitme bandı ~20 Hz – 20 kHz, Casio SA-11 temel nota bandı 174.6 Hz (F3) – 1046.5 Hz (C6) aralığındadır.',
    ],
    drillTitle: 'Önce 3 akustik deneyi dinleyin, ardından Orta Do (C4) tuşuna aralarında 1 sn sessizlik bırakarak 3 kez basın:',
    midis: [60, 60, 60],
    kind: 'basics',
    visualCards: [
      { big: '🎵', title: 'Müzikal Ses (440 Hz)', sub: 'Ayrık harmonikli periyodik dalga', demoAction: 'musical_tone' },
      { big: '🌫️', title: 'Beyaz Gürültü', sub: 'Düz spektrumlu rastgele sinyal', demoAction: 'noise' },
      { big: '🤫', title: 'Sessizlik (Es)', sub: 'A(t) = 0 bilinçli zaman boşluğu', demoAction: 'silence' },
    ],
  },
  {
    id: 'read-0-0b-four-properties',
    phase: 'Aşama 1 · Ses Fiziği, Akustik & Ritim',
    stepNo: 2,
    title: '2. Sesin 4 Temel Parametresi: Yükseklik, Süre, Gürlük, Tını',
    subtitle: 'Frekans (Hz), Zaman (s), Genlik (dB) ve Spektral Zarf (Timbre)',
    badge: '4 Parametre',
    bookRef: 'Dave Benson — Ch. 1–2 · Konservatuvar Temel Müzik Teorisi 1. Ders',
    intro:
      'Duyduğumuz her müzikal ses 4 temel özellikle tanımlanır: incelik-kalınlık (yükseklik), kısalık-uzunluk (süre), hafiflik-kuvvet (gürlük) ve enstrümanın kendine özgü ses rengi (tını).',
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
      'Yükseklik = Temel frekans f₀ (Hz) · Süre = Zaman (vuruş) · Gürlük = Genlik (dB) · Tını = Harmonik spektrum + ADSR.',
      'Aşağıdaki 4 deneye tıklayarak her parametreyi doğrudan kulakla doğrulayın.',
    ],
    drillTitle: 'Kalın (F3), Orta (C4) ve İnce (C5) notalarına basarak yükseklik eksenini klavyede doğrulayın:',
    midis: [53, 60, 72, 60],
    kind: 'basics',
    visualCards: [
      { big: '↕️', title: '1. Yükseklik (Hz)', sub: '174 Hz (F3) → 698 Hz (F5)', demoAction: 'pitch_hl' },
      { big: '⏱️', title: '2. Süre (ms)', sub: '140 ms kısa → 1100 ms uzun', demoAction: 'dur_sl' },
      { big: '🔊', title: '3. Gürlük (dB)', sub: 'piano (p) → forte (f)', demoAction: 'dyn_pf' },
      { big: '🎨', title: '4. Tını (Spektrum)', sub: 'Aynı C4: Piyano vs Flüt vs Org', demoAction: 'timbre_cmp' },
    ],
  },
  {
    id: 'read-0-0c-pulse-kodaly',
    phase: 'Aşama 1 · Ses Fiziği, Akustik & Ritim',
    stepNo: 3,
    title: '3. Zaman Ekseni: Nabız (Pulse), BPM, Ölçü & Bona',
    subtitle: 'Zamanı eşit periyotlara bölme: T_beat = 60 / BPM',
    badge: 'Ritim & Bona',
    bookRef: 'Schmidt-Jones — Ch. 1.2 (Time Signatures & Rhythm) · Kodály Metodu',
    intro:
      'Müzikte zaman, yürürken attığımız eşit adımlar gibi düzenli bir nabızla akar. Bu eşit vuruşlara Nabız (Pulse), şarkının hızına Tempo (BPM), vuruşların gruplanmasına ise Ölçü denir.',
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
      'Bona = Sadece ritim & ad okuma · Solfej = Ritim + doğru frekansla (tonla) okuma.',
    ],
    drillTitle: 'Orta Do (C4) üzerinde metronomla birlikte 4 eşit vuruş (Ta–Ta–Ta–Ta) basın:',
    midis: [60, 60, 60, 60],
    durations: [1, 1, 1, 1],
    kind: 'basics',
    visualCards: [
      { big: 'Ta', title: 'Dörtlük (1 vuruş)', sub: 'T = 60/BPM', midi: 60 },
      { big: 'Ti-Ti', title: '2×Sekizlik (½+½)', sub: 'T/2 + T/2', midi: 60 },
      { big: 'Ta-a', title: 'İkilik (2 vuruş)', sub: '2·T', midi: 60 },
      { big: 'Şş', title: 'Dörtlük Sus', sub: '1 vuruş sessiz', demoAction: 'silence' },
    ],
  },
  {
    id: 'read-0-0d-sol-mi',
    phase: 'Aşama 1 · Ses Fiziği, Akustik & Ritim',
    stepNo: 4,
    title: '4. İlk Melodik Aralık: Küçük Üçlü (Sol – Mi / 6:5 Oranı)',
    subtitle: 'Kodály metodunun evrensel ilk 2 notası ve aralık fiziği',
    badge: 'İlk Aralık',
    bookRef: 'Kodály Relative Solfège · Dave Benson — Ch. 4 (Consonance)',
    intro:
      'Müzik pedagojisinde (Kodály) öğrenciye 7 nota birden verilmez; insan kulağının doğuştan en kolay ayırt ettiği iki sesli aralık olan "Sol – Mi" (Küçük Üçlü / Minor 3rd, 3 yarım ses) ile başlanır.',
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
      'Sol (G4) daha ince, Mi (E4) ondan 3 yarım ses (1 beyaz tuş atlayarak) daha kalındır.',
      'Önce "Dinle" ile aralığı kulağınıza yerleştirin, ardından klavyede çalın.',
    ],
    drillTitle: 'Kodály Sol–Mi kalıbını çalın (Sol–Mi–Sol–Mi–Sol–Sol–Mi):',
    midis: [67, 64, 67, 64, 67, 67, 64],
    kind: 'basics',
    visualCards: [
      { big: 'Sol', title: 'G4 · 392.0 Hz', sub: 'Üst ses', midi: 67 },
      { big: 'Mi', title: 'E4 · 329.6 Hz', sub: 'Alt ses (−3 yarım ses)', midi: 64 },
    ],
  },

  // === AŞAMA 2: KLAVYE GEOMETRİSİ & TEMPERAMAN ===
  {
    id: 'read-0-1-low-high',
    phase: 'Aşama 2 · Klavye Geometrisi & Temperaman',
    stepNo: 5,
    title: '5. 12-TET Eşit Temperaman & Casio SA-11 Frekans Haritası',
    subtitle: 'Neden 1 oktav 12 eşit yarım sese bölünür?',
    badge: '12-TET Matematiği',
    bookRef: 'Dave Benson — Ch. 5 (Scales & Temperaments: Equal Temperament)',
    intro:
      'Modern piyano ve Casio SA-11, "12-Ton Eşit Temperaman (12-TET)" sistemiyle akort edilir. Bir oktav (frekansın 2 katına çıkması) geometrik dizi oluşturacak şekilde tam 12 eşit yarım sese bölünür.',
    deepTheory: [
      'Herhangi bir tuştan bir sağındaki tuşa (ister beyaz ister siyah, 1 yarım ses) geçtiğinizde frekans sabit 2^(1/12) ≈ 1.059463 (%5.95) çarpanıyla artar. 12 adım sonra (2^(1/12))^12 = 2 elde edilir — yani tam 1 oktav!',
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
      'Klavyede her 1 tuş sağa = ×1.05946 frekans artışı (+100 cent).',
      'Her 12 tuş sağa = ×2.00000 frekans (1 oktav).',
    ],
    drillTitle: 'F3 (174 Hz) → C4 (261 Hz) → C5 (523 Hz) → C6 (1046 Hz) oktav haritasını basın:',
    midis: [53, 60, 72, 84],
    kind: 'basics',
    visualCards: [
      { big: 'F3', title: '174.6 Hz (MIDI 53)', sub: 'SA-11 en sol tuş', midi: 53 },
      { big: 'C4', title: '261.6 Hz (MIDI 60)', sub: 'Orta Do', midi: 60 },
      { big: 'C5', title: '523.3 Hz (MIDI 72)', sub: '2 × C4 (1 Oktav)', midi: 72 },
      { big: 'C6', title: '1046.5 Hz (MIDI 84)', sub: '4 × C4 (2 Oktav)', midi: 84 },
    ],
  },
  {
    id: 'read-0-2-black-groups',
    phase: 'Aşama 2 · Klavye Geometrisi & Temperaman',
    stepNo: 6,
    title: '6. Klavye Geometrisi: 7 Beyaz + 5 Siyah Asimetrisi',
    subtitle: '2’li ve 3’lü siyah tuş gruplarıyla anında konum bulma',
    badge: 'Klavye Geometrisi',
    bookRef: 'Ferdinand Beyer — Op. 101 Giriş · Schmidt-Jones — Ch. 1.1',
    intro:
      '12 yarım sesin 7’si beyaz (diyatonik Do Majör gamı), 5’i siyah (pentatonik kromatik aralar) olarak ayrıldığı için klavyede doğal bir "2 siyah – boşluk – 3 siyah" asimetrisi oluşur. Bu asimetri, gözünüzü kapatıp dokunarak bile her notayı bulmanızı sağlar.',
    deepTheory: [
      'Mi–Fa (E–F) ve Si–Do (B–C) aralarında siyah tuş olmamasının sebebi, Majör gamın [2, 2, 1, 2, 2, 2, 1] yarım seslik aralık vektöründe 3.–4. ve 7.–8. dereceler arasındaki mesafenin zaten 1 yarım ses olmasıdır.',
      'Bu geometri sayesinde 2’li siyah grubun sol komşusu her oktavda DO (C), 3’lü siyah grubun sol komşusu ise her oktavda FA (F) olarak sabit bir uzamsal çapa (landmark) görevi görür.',
    ],
    rules: [
      '2’li siyah tuş grubunun hemen solu = DO (C).',
      '3’lü siyah tuş grubunun hemen solu = FA (F).',
    ],
    drillTitle: '3 farklı oktavdaki DO (C4, C5, C6) ve FA (F3, F4, F5) çapalarını basın:',
    midis: [60, 72, 84, 53, 65, 77],
    kind: 'basics',
    visualCards: [
      { big: '▪▪', title: '2’li Siyahın Solu = DO', sub: 'C4, C5, C6 çapaları', midi: 60 },
      { big: '▪▪▪', title: '3’lü Siyahın Solu = FA', sub: 'F3, F4, F5 çapaları', midi: 53 },
    ],
  },
  {
    id: 'read-0-3-seven-notes',
    phase: 'Aşama 2 · Klavye Geometrisi & Temperaman',
    stepNo: 7,
    title: '7. Diyatonik Alfabe & Bilimsel Perde Notasyonu (SPN)',
    subtitle: 'Guido d’Arezzo Solfeji (Do–Si) vs. Uluslararası Harf Sistemi (C–B)',
    badge: 'Notasyon Sistemi',
    bookRef: 'Schmidt-Jones — Ch. 1.1 (Pitch & Octaves)',
    intro:
      'Avrupa/Türk konservatuvar geleneği 11. yüzyılda Guido d’Arezzo’nun oluşturduğu "Do–Re–Mi–Fa–Sol–La–Si" hecelerini; İngiliz/Alman ve mühendislik/MIDI literatürü ise "C–D–E–F–G–A–B" harflerini + oktav numarasını (Bilimsel Perde Notasyonu, örn. C4, A4) kullanır.',
    deepTheory: [
      'Bilimsel Perde Notasyonunda (Scientific Pitch Notation — SPN) oktav numarası her C (Do) notasında 1 artar: B3 → C4 → D4 ... → B4 → C5. Bu yüzden "C4" tekil ve belirsizlikten uzak bir frekansı (261.63 Hz) ifade eder; sadece "Do" demek hangi oktav olduğunu belirtmez.',
      'Her iki sistemi paralel bilmek hem konservatuvar solfej kitaplarını (Dandelot, Beyer) hem de mühendislik/DAW/MIDI araçlarını akıcı kullanmanızı sağlar.',
    ],
    rules: [
      'Eşleşme: Do=C, Re=D, Mi=E, Fa=F, Sol=G, La=A, Si=B.',
      'Oktav numarası her zaman DO (C) notasında değişir (B3 → C4).',
    ],
    drillTitle: 'C4’ten C5’e diyatonik 7 notayı ve oktav kapanışını sırayla çalın:',
    midis: [60, 62, 64, 65, 67, 69, 71, 72],
    kind: 'basics',
    visualCards: [
      { big: 'Do / C', title: 'C4 · 261.6 Hz', sub: 'MIDI 60', midi: 60 },
      { big: 'Re / D', title: 'D4 · 293.7 Hz', sub: 'MIDI 62', midi: 62 },
      { big: 'Mi / E', title: 'E4 · 329.6 Hz', sub: 'MIDI 64', midi: 64 },
      { big: 'Fa / F', title: 'F4 · 349.2 Hz', sub: 'MIDI 65', midi: 65 },
      { big: 'Sol / G', title: 'G4 · 392.0 Hz', sub: 'MIDI 67', midi: 67 },
      { big: 'La / A', title: 'A4 · 440.0 Hz', sub: 'MIDI 69 (Ref)', midi: 69 },
      { big: 'Si / B', title: 'B4 · 493.9 Hz', sub: 'MIDI 71', midi: 71 },
    ],
  },
  {
    id: 'read-0-4-fingers',
    phase: 'Aşama 2 · Klavye Geometrisi & Temperaman',
    stepNo: 8,
    title: '8. Biyomekanik El Duruşu & Parmak Numaralandırma (1–5)',
    subtitle: 'Beyer & Hanon tekniği: bilek dengesi ve parmak bağımsızlığı',
    badge: 'El Biyomekaniği',
    bookRef: 'Ferdinand Beyer — Op. 101 · Charles-Louis Hanon — Preface',
    intro:
      'Piyano notalarında tuşların üstünde görülen 1–5 rakamları parmak numaralarıdır. Doğru el biyomekaniği, ön kol kaslarını yormadan eşit tuş basıncı ve yüksek hız kazanmanın temelidir.',
    deepTheory: [
      'Her iki elde de Başparmak = 1, İşaret = 2, Orta = 3, Yüzük = 4, Serçe = 5 olarak numaralanır (yani eller birbirinin ayna simetrisidir).',
      'Anatomik olarak 4. parmak (yüzük) ile 3. ve 5. parmaklar tendon bağlantısı (juncturae tendinum) paylaştığı için 4. parmak doğuştan daha az bağımsızdır. Hanon etütleri özellikle 4. ve 5. parmağın bağımsız hareketini geliştirmek için tasarlanmıştır.',
      'Bilek ne çökmüş ne de aşırı kalkık olmalıdır; parmak uçları doğal kavisle tuşa dik temas etmelidir.',
    ],
    rules: [
      'C Pozisyonu: Sağ el 1=Do, 2=Re, 3=Mi, 4=Fa, 5=Sol.',
      'Her tuşa aynı netlik ve eşit zaman aralığıyla basın.',
    ],
    drillTitle: '5 parmak simetrik yürüyüşü (1–2–3–4–5–4–3–2–1):',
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

  // === AŞAMA 3: PORTE, SOLFEJ & ARMONİ MATEMATİĞİ ===
  {
    id: 'read-1-staff-clef',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 9,
    title: '9. Porte (Dizek) Koordinat Sistemi & Sol Anahtarı',
    subtitle: '2B Zaman–Frekans Grafiği olarak Müzik Notasyonu',
    badge: 'Porte Geometrisi',
    bookRef: 'Schmidt-Jones — Ch. 1.1 (The Staff & Clefs)',
    intro:
      'Porte (dizek), müziği kağıda döktüğümüz 5 çizgili haritadır: soldan sağa doğru okudukça zaman ilerler, notalar yukarı çıktıkça ses incelir ve aşağı indikçe kalınlaşır.',
    deepTheory: [
      '5 paralel çizgi ve aralarındaki 4 boşluk toplam 9 dikey koordinat sağlar. Bu eksenin başlangıç referansını (origin) tanımlayan işarete "Anahtar (Clef)" denir.',
      'Sol Anahtarı (Treble Clef / G-Clef, 𝄞) tarihsel olarak stilize bir "G" harfidir ve kıvrım merkezi alttan 2. çizgiyi (y = 2) işaret ederek o çizgiyi G4 (Sol4 = 392 Hz) olarak sabitler. Bu tek referans noktası, dizekteki tüm diğer çizgi ve aralıkların frekansını benzersiz biçimde tanımlar.',
    ],
    rules: [
      'X ekseni = Zaman (soldan sağa) · Y ekseni = Diyatonik Yükseklik (aşağıdan yukarıya).',
      '2. çizgi = G4 (Sol4) referans noktasıdır.',
    ],
    drillTitle: 'Referans çizgisi Sol (G4) ve komşuları Fa4–Sol4–La4 üzerinde koordinat pratiği:',
    midis: [67, 67, 65, 67, 69, 67],
    kind: 'guided',
  },
  {
    id: 'read-2-lines',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 10,
    title: '10. Çizgi Koordinatları (Mi – Sol – Si – Re – Fa)',
    subtitle: 'Tek sayılı diyatonik adımlar: 5 yatay çizgi',
    badge: '5 Çizgi',
    bookRef: 'Schmidt-Jones — Ch. 1.1 · Beyer Op. 101',
    intro:
      'Portedeki 5 çizgi, diyatonik merdivende birer nota atlayarak (3’lü aralıklarla) yükselir: E4 (1. çizgi) → G4 (2. çizgi) → B4 (3. çizgi) → D5 (4. çizgi) → F5 (5. çizgi).',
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
    kind: 'guided',
  },
  {
    id: 'read-3-spaces',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 11,
    title: '11. Aralık Koordinatları (Fa – La – Do – Mi / F–A–C–E)',
    subtitle: '4 boşluk ve F Maj7 akoru ilişkisi',
    badge: '4 Aralık',
    bookRef: 'Schmidt-Jones — Ch. 1.1',
    intro:
      '5 çizginin arasındaki 4 boşluk alttan üste Fa4 – La4 – Do5 – Mi5 notalarını taşır. İngilizce harf karşılıkları olan F–A–C–E aynı zamanda bir "Fa Majör 7 (Fmaj7)" akorunun 4 sesidir!',
    deepTheory: [
      'Çizgi notaları (E–G–B–D–F) ile aralık notaları (F–A–C–E) birbirinin içine geçerek kesintisiz diyatonik ekseni (E–F–G–A–B–C–D–E–F) oluşturur.',
      'Hızlı deşifrede 1. aralık = Fa, 2. aralık = La (440 Hz), 3. aralık = İnce Do (C5), 4. aralık = Mi5 olarak anında tanınmalıdır.',
    ],
    rules: [
      '1. Aralık: F4 · 2. Aralık: A4 (440 Hz) · 3. Aralık: C5 · 4. Aralık: E5.',
    ],
    drillTitle: '4 aralık notasını (Fa–La–Do–Mi) çıkıp inin:',
    midis: [65, 69, 72, 76, 72, 69, 65],
    kind: 'guided',
  },
  {
    id: 'read-4-scale-step',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 12,
    title: '12. Do Majör Diyatonik Merdiveni (T–T–Y–T–T–T–Y)',
    subtitle: 'Majör gamın matematiksel yapısı ve 1 oktav akıcı okuma',
    badge: 'Majör Gam',
    bookRef: 'Dave Benson — Ch. 5 · Schmidt-Jones — Ch. 2.1 (Major Scales)',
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
      'Çıkarken 1–2–3 → (başparmak alttan) 1–2–3–4–5 parmak geçişini kullanın.',
    ],
    drillTitle: 'Do4 → Do5 → Do4 tam oktav merdivenini porteden okuyup çalın:',
    midis: [60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62, 60],
    kind: 'guided',
  },
  {
    id: 'read-5-ledgers',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 13,
    title: '13. Ek Çizgiler (Ledger Lines) & Geniş Aralık Okuma',
    subtitle: 'Dizek sınırları dışındaki kalın (F3–C4) ve ince (G5–C6) bölge',
    badge: 'Ek Çizgiler',
    bookRef: 'Schmidt-Jones — Ch. 1.1 (Ledger Lines)',
    intro:
      '5 çizgilik porte yalnızca E4–F5 (1.1 oktav) bandını kapsar. Casio SA-11’in tam 2.5 oktavlık (F3–C6) aralığını göstermek için dizeğin altına ve üstüne gerektiği kadar kısa ek çizgi eklenir.',
    deepTheory: [
      'Aşağıya doğru ek çizgiler: 1. alt ek çizgi = C4 (Orta Do), 2. alt ek çizgi = A3 (La3), 3. alt ek çizgi = F3 (SA-11’in en sol tuşu!).',
      'Yukarıya doğru ek çizgiler: 1. üst ek çizgi = A5 (La5), 2. üst ek çizgi = C6 (SA-11’in en sağ tuşu!).',
      'Bu 5 ek çizgi çapasını (F3, A3, C4, A5, C6) ezberlediğinizde Casio SA-11’in tüm 32 tuşunu portede anında tanırsınız.',
    ],
    rules: [
      'Alt ek çizgiler: C4 (1), A3 (2), F3 (3) · Üst ek çizgiler: A5 (1), C6 (2).',
    ],
    drillTitle: 'Orta Do, Re4, kalın La3–Fa3 ve üst ek çizgiler La5–Do6 pratiği:',
    midis: [60, 62, 60, 57, 53, 60, 81, 84],
    kind: 'guided',
  },
  {
    id: 'read-6-accidentals',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 14,
    title: '14. Değiştirici İşaretler (♯, ♭, ♮) & Anarmonik Eşdeğerlik',
    subtitle: 'Kromatik değişim, ölçü içi geçerlilik kuralı ve siyah tuşlar',
    badge: 'Kromatik Sistem',
    bookRef: 'Schmidt-Jones — Ch. 1.1.3 (Accidentals) · Dave Benson — Ch. 5',
    intro:
      'Porte yalnızca 7 diyatonik dereceyi temsil eder; aradaki 5 kromatik yarım sesi (siyah tuşları) göstermek için notanın soluna değiştirici işaretler (accidentals) yazılır.',
    deepTheory: [
      'Diyez (♯): Notayı +1 yarım ses (+100 cent) inceltir. Bemol (♭): Notayı −1 yarım ses (−100 cent) kalınlaştırır. Natürel / Bekar (♮): Önceki diyez veya bemol etkisini iptal eder.',
      'Anarmonik Eşdeğerlik: 12-TET eşit temperamanda C♯4 ile D♭4 fiziksel olarak aynı tuş ve aynı frekanstır (277.18 Hz); ancak armonik bağlama (gama) göre farklı yazılırlar.',
      'Ölçü Kuralı: Bir ölçü içinde bir notaya konulan ♯/♭ işareti, aksi ♮ ile belirtilmedikçe o ölçü bitene kadar aynı oktavdaki o nota için geçerli kalır.',
    ],
    rules: [
      '♯ = +1 yarım ses (sağa) · ♭ = −1 yarım ses (sola) · ♮ = iptal.',
    ],
    drillTitle: 'Doğal nota ve hemen ardından diyezini kromatik olarak okuyup çalın:',
    midis: [60, 61, 62, 63, 65, 66, 67, 68, 69, 70],
    kind: 'guided',
  },
  {
    id: 'read-7-intervals',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 15,
    title: '15. Aralıklar (Intervals) & Akustik Konsonans Matematiği',
    subtitle: '2’li, 3’lü, 4’lü, 5’li ve Oktav: Oranlar ve Hızlı Göreceli Okuma',
    badge: 'Aralık & Armoni',
    bookRef: 'Dave Benson — Ch. 4 (Consonance & Dissonance) · Schmidt-Jones — Ch. 4.5',
    intro:
      'İki nota arasındaki mesafeye Aralık (Interval) denir. Hem akustik uyum (konsonans) hem de hızlı deşifre (göreceli okuma) tamamen aralık bilgisine dayanır.',
    deepTheory: [
      'Akustik Konsonans Hiyerarşisi (Helmholtz): İki sesin frekans oranı ne kadar küçük tam sayılardan oluşuyorsa üst harmonikleri o kadar çok örtüşür ve kulağa uyumlu gelir: Oktav (2:1) > Tam Beşli (3:2) > Tam Dörtlü (4:3) > Büyük Üçlü (5:4) > Küçük Üçlü (6:5).',
      'Hızlı Okuma Kuralı: Çizgi → komşu aralık = 2’li (yan beyaz tuş). Çizgi → komşu çizgi (veya aralık → komşu aralık) = 3’lü (1 beyaz tuş atla). Çizgi → 2 üst çizgi = 5’li (3 beyaz tuş atla).',
    ],
    formulaBox: {
      title: 'Temel Aralıkların Yarım Ses & Frekans Oranları',
      equation: 'M3 (4 ys): 5/4=1.25  |  P4 (5 ys): 4/3=1.33  |  P5 (7 ys): 3/2=1.50  |  P8 (12 ys): 2/1',
      explanation: '12-TET değerleri (2^(k/12)) bu doğal tam sayı oranlarına çok yakın kalarak tüm tonlarda akor kurmamızı sağlar.',
    },
    rules: [
      'Notayı tek tek hecelemek yerine bir önceki notaya göre "adım mı, 3’lü mü, 5’li mi?" diye okuyun.',
    ],
    drillTitle: 'Do4 referansından 2’li, 3’lü, 4’lü, 5’li ve Oktav aralıklarını porteden okuyun:',
    midis: [60, 62, 60, 64, 60, 65, 60, 67, 60, 72],
    kind: 'guided',
  },
  {
    id: 'read-8-durations',
    phase: 'Aşama 3 · Porte, Solfej & Armoni Matematiği',
    stepNo: 16,
    title: '16. Nota Süreleri, Noktalı Notalar & Metronom Disiplini',
    subtitle: 'İkili süre ağacı, nokta (+%50 süre) ve gerçek nota başları',
    badge: 'Ritim Teorisi',
    bookRef: 'Schmidt-Jones — Ch. 1.2 (Duration & Dots)',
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
    rules: [
      'Metronomla birlikte önce "Dinle", sonra kendi elinizle süreleri koruyarak çalın.',
    ],
    drillTitle: 'Birlik → İkilik → Dörtlük → Sekizlik ritim dizisini porteden okuyup çalın:',
    midis: [60, 64, 67, 65, 64, 62, 60, 60],
    durations: [4, 2, 2, 1, 1, 0.5, 0.5, 4],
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
    rules: [
      'Adlar Gizli + 3D İpucu Kapalı modunda arka arkaya 3 ölçü tamamlamak hedefinizdir.',
    ],
    drillTitle: '4 notalık canlı ölçüyü soldan sağa kesintisiz çalın:',
    midis: [60, 62, 64, 67],
    kind: 'measure',
  },
  {
    id: 'read-10-quiz',
    phase: 'Aşama 4 · Deşifre & Kulak Sınavı',
    stepNo: 18,
    title: '18. Final Sınavı: Hızlı Deşifre & Kulak Eğitimi (Solfej)',
    subtitle: 'Görsel nota okuma + kulaktan göreceli perde (Relative Pitch) testi',
    badge: 'Final Sınavı',
    bookRef: 'ABRSM Aural Training & Konservatuvar Solfej Sınavı',
    intro:
      'Eğitimin final değerlendirmesi: Hem görsel deşifre hızınızı hem de işitsel (kulaktan) nota ayırt etme yeteneğinizi 4 zorluk seviyesinde test edin.',
    deepTheory: [
      'Gözle Deşifre modu görsel korteks → motor korteks (porte → parmak) yolunu; Kulak Eğitimi modu ise işitsel korteks → motor korteks (frekans → parmak) yolunu güçlendirir. İkisini günde 5’er dakika çalışmak müzikal gelişimi katlar.',
    ],
    rules: [
      'Üst üste 5 doğru seri (streak) yakaladığınızda bu adım tamamlanır.',
    ],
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
      equation: 'Fa Anahtarı 4. Çizgi = F3 (174.6 Hz)  ←  Orta Do (C4 = 261.6 Hz)  →  Sol Anahtarı 2. Çizgi = G4 (392.0 Hz)',
      explanation:
        'Orta Do (C4), hem Sol anahtarının 5. derece altında (G4 → C4 = -7 yarım ses) hem de Fa anahtarının 5. derece üstünde (F3 → C4 = +7 yarım ses) tam simetrik merkezdir.',
    },
    rules: [
      'Fa Anahtarı (𝄢) alttan 4. çizgiyi Fa3 (F3) olarak sabitler.',
      'Orta Do (C4), sağ el (Sol anahtarı) ile sol elin (Fa anahtarı) buluştuğu tam orta noktadır.',
      'Casio SA-11’in en solundaki F3–B3 tuşları sol el eşlikleri için mükemmeldir.',
    ],
    drillTitle: 'Fa (Bas) Anahtarlı portede Casio SA-11 sol el bölgesini (F3 → G3 → A3 → B3 → C4) okuyup çalın:',
    midis: [53, 55, 57, 59, 60, 59, 57, 55, 53],
    clef: 'bass',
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
    kind: 'guided',
    visualCards: [
      { big: 'Am', title: 'Doğal La Minör', sub: 'La–Si–Do–Re–Mi–Fa–Sol–La', midi: 69 },
      { big: 'G♯', title: 'Yeden Ses (Armonik)', sub: 'Sol♯ → La güçlü çekimi', midi: 68 },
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
    drillTitle: 'Sol Majör gamını (Fa yerine Fa♯ siyah tuşuyla!) çalarak 1 diyezli tonu deneyimleyin:',
    midis: [67, 69, 71, 72, 74, 76, 78, 79],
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
    drillTitle: 'Do Majör (C), Do Minör (Cm) ve La Minör (Am) üçlü akorlarını arpejle veya aynı anda 3 tuşa basarak çalışın:',
    midis: [60, 64, 67, 60, 63, 67, 69, 72, 76],
    chordDrills: [
      { symbol: 'C', name: 'Do Majör', midis: [60, 64, 67], hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)' },
      { symbol: 'Cm', name: 'Do Minör', midis: [60, 63, 67], hint: 'Do4 + Mi♭4 + Sol4 (PC: A + E + G)' },
      { symbol: 'Am', name: 'La Minör', midis: [57, 60, 64], hint: 'La3 + Do4 + Mi4 (PC: C + A + D)' },
      { symbol: 'G', name: 'Sol Majör', midis: [67, 71, 74], hint: 'Sol4 + Si4 + Re5 (PC: G + J + L)' },
    ],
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
      equation: 'Tonik (I: C)  →  Pre-Dominant (IV: F / ii: Dm)  →  Dominant (V7: G–B–D–F)  ⇒  Çözülüm (I: C)',
      explanation:
        'G7 akorundaki B–F aralığı (6 yarım ses = triton) akustik gerilim yaratır ve en yakın yarım ses adımlarıyla (B→C, F→E) Do Majör akoruna çözülür.',
    },
    rules: [
      'I (Tonik) = Ev · IV (Subdominant) = Yolculuk · V / V7 (Dominant) = Eve dönüş gerilimi.',
      'V → I geçişi (Sol → Do) müziğin en güçlü bitiş cümlesidir (Tam Kadans).',
      'Üçlü akorun üstüne bir 3’lü daha eklersen Yedili Akor (ör. Cmaj7, G7, Dm7) elde edersin.',
    ],
    drillTitle: 'Temel fonksiyonel kadansı (I: C → IV: F → V: G → I: C arpejle; Akor modunda V7: G7 dahil aynı anda basarak) çalın:',
    midis: [60, 64, 67, 65, 69, 72, 67, 71, 74, 72],
    chordDrills: [
      { symbol: 'I · C', name: 'Tonik (Ev)', midis: [60, 64, 67], hint: 'Do4 + Mi4 + Sol4 (PC: A + D + G)' },
      { symbol: 'IV · F', name: 'Subdominant (Hareket)', midis: [65, 69, 72], hint: 'Fa4 + La4 + Do5 (PC: F + H + K)' },
      { symbol: 'V · G', name: 'Dominant (Gerilim)', midis: [67, 71, 74], hint: 'Sol4 + Si4 + Re5 (PC: G + J + L)' },
      { symbol: 'V7 · G7', name: 'Dominant 7 (Güçlü Çekim)', midis: [55, 59, 62, 65], hint: 'Sol3 + Si3 + Re4 + Fa4 (PC: X + V + S + F)' },
      { symbol: 'I · C', name: 'Tam Kadans Çözülümü', midis: [60, 64, 67], hint: 'Do4 + Mi4 + Sol4 — Eve dönüş!' },
    ],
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
    title: '24. Müzikal İfade (Dinamik, Artikülasyon) & Şarkı Formu',
    subtitle: 'Notaları robot gibi değil müzisyen gibi çalmak + şarkıların mimarisi',
    badge: 'İfade & Form',
    bookRef: 'Andre Mount — Ch. 22 & Part IV (Phrases, Binary/Ternary & Song Form)',
    intro:
      'Artık notaları, ritimleri, gamları ve akorları biliyorsun! Son adım, bunları mekanik bir bilgisayar gibi değil, nefes alan canlı bir müzik gibi çalmayı (İfade) ve büyük şarkıların mimarisini (Form) anlamaktır.',
    deepTheory: [
      'Artikülasyon (Notaları Birbirine Nasıl Bağlarsın?):\n• Legato (Bağlı): Bir tuşu bırakırken diğerine geçerek notaları kesintisiz, şarkı söyler gibi bağlamak.\n• Staccato (Kesik / Noktalı): Nota başının üstünde/altında küçük nokta vardır; tuşa sıcak bir sobaya dokunur gibi kısa ve zıplayarak basıp çekmek.\n• Accent (>): O notayı diğerlerinden biraz daha vurgulu çalmak.',
      'Dinamikler (Ses Gürlüğü Değişimleri): pp (çok hafif) < p (hafif) < mp < mf < f (güçlü) < ff (çok güçlü). Crescendo (<) giderek güçlenmek, Decrescendo (>) giderek yumuşamak demektir.',
      'Müzikal Form (Şarkıların Mimari Planı): Şarkılar harflerle etiketlenen bölümlerden oluşur:\n• İkili Form (A–B): İki farklı tema.\n• Üçlü Form (A–B–A): Başlangıç teması → kontrast orta bölüm → tekrar başlangıç temasına dönüş.\n• Pop Şarkı Formu: Giriş (Intro) – Kıta (Verse) – Nakarat (Chorus) – Köprü (Bridge) – Bitiş (Outro).',
    ],
    formulaBox: {
      title: 'Klasik & Modern Form Şemaları',
      equation: 'Ternary: A – B – A   |   Rondo: A – B – A – C – A   |   Pop: Intro – A (Verse) – B (Chorus) – C (Bridge) – B',
      explanation:
        'Tekrar (A) dinleyiciye aşinalık ve güven verir; kontrast (B, C) ise merakı canlı tutar. Tüm büyük eserler tekrar ile yeniliğin dengesidir.',
    },
    rules: [
      'Legato = Bağlı ve akıcı · Staccato = Kısa, kesik ve zıplak.',
      'Crescendo (<) = Yavaşça sesini yükselt · Decrescendo (>) = Yavaşça yumuşat.',
      'Dinlediğin her şarkıyı artık A (kıta) – B (nakarat) – C (köprü) şeklinde analiz edebilirsin!',
    ],
    drillTitle: 'Üçlü Form (A–B–A) mini melodisini çalın: A (Do–Mi–Sol) → B (Fa–La–Sol–Fa) → A (Do–Mi–Sol–Do):',
    midis: [60, 64, 67, 65, 69, 67, 65, 60, 64, 67, 72],
    kind: 'guided',
    visualCards: [
      { big: 'Legato', title: 'Bağlı Çalım', sub: 'Kesintisiz, şarkı söyler gibi', midi: 60 },
      { big: 'Staccato', title: 'Kesik (Noktalı)', sub: 'Kısa, canlı dokunuş', demoAction: 'dur_sl' },
      { big: 'p → f', title: 'Crescendo (<)', sub: 'Hafiften kuvvetliye yükseliş', demoAction: 'dyn_pf' },
      { big: 'A–B–A', title: 'Üçlü Form', sub: 'Tema → Kontrast → Dönüş', midi: 72 },
    ],
  },
];
