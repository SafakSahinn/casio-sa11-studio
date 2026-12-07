// Sıfırdan Başlayanlar İçin Kapsamlı Konu Anlatımı, Çalışma Rehberi & Mini Kavram Kontrolü
// Herkesin (hiç müzik veya mühendislik bilgisi olmadan) keyifle anlayabileceği sıcak, detaylı anlatım
// + her adım için hafif ve anlaşılır "Meraklısına: Fizik & Matematik Notu".

export interface ConceptQuestion {
  q: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface LessonSection {
  heading: string;
  body: string;
}

export interface BeginnerStudyGuide {
  analogy: string;
  lessonSections: LessonSection[];
  lightMathNote: string;
  howToStudy: [string, string, string];
  commonMistake: string;
  sa11Tip: string;
  recommendedBookId: 'mount-fundamentals' | 'fiore-math-music' | 'beyer-op101' | 'hanon-virtuoso';
  bookChapterHint: string;
  conceptCheck: ConceptQuestion[];
}

export const BEGINNER_STUDY_GUIDES: Record<string, BeginnerStudyGuide> = {
  'read-0-0-sound-silence': {
    analogy:
      'Müzikal ses düzenli bir kalp atışı veya rüzgar çanının berrak tınlaması gibidir. Gürültü ise alkış, yağmur ya da televizyon karıncalanması gibi düzensizdir. Sessizlik (es) ise konuşurken koyduğumuz nokta ve virgül gibidir; nefes olmadan cümle anlaşılmaz.',
    lessonSections: [
      {
        heading: '1. Müzikal Ses ile Gürültü Arasındaki Fark Nedir?',
        body: 'Gün içinde yüzlerce ses duyarız ama bunların hepsi müzik değildir. Bir kapının çarpması veya suyun şırıltısı kulağımıza düzensiz ulaşır; bu yüzden o sesle bir şarkı mırıldanamayız. Buna "gürültü" denir. Piyano tuşuna bastığımızda veya bir keman teline dokunduğumuzda ise hava son derece düzenli ve dengeli titreşir. Kulağımız bu düzeni anında yakalar ve ona belirli bir nota (Do, Re, Mi gibi) olarak anlam verir.',
      },
      {
        heading: '2. Sessizlik Neden Müziğin Yarısıdır?',
        body: 'Müziği sadece seslerden ibaret sanmak en yaygın yanılgıdır. Oysa sessizlik (müzikteki adıyla "Es" veya "Sus"), melodiyi nefes aldıran, gerilimi yükselten ve notaları birbirinden ayıran çerçevedir. Beethoven’ın ünlü 5. Senfonisi ("Da-da-da-daaa!") bile ilk vuruşundaki kısacık bir sessizlikle başlar. İyi bir müzisyen sadece ne zaman basacağını değil, ne zaman susacağını da bilir.',
      },
      {
        heading: '3. İlk Dinleme ve Tuşa Dokunma Alışkanlığı',
        body: 'Enstrüman çalmaya başlarken ilk kazanacağın alışkanlık "dinleyerek çalmaktır". Bir tuşa bastığında sesin nasıl başladığını, havada nasıl asılı kaldığını ve elini çektiğinde nasıl bittiğini takip et. Bu farkındalık seni sıradan tuş basan birinden gerçek bir müzik icracısına dönüştürür.',
      },
    ],
    lightMathNote:
      'Fiziksel olarak müzikal ses düzenli tekrar eden (periyodik) bir dalgadır; örneğin standart akort notası La (A4), saniyede tam 440 kez titreşir (440 Hz). Gürültü ise düzensiz ve rastgele titreşimlerin karışımıdır.',
    howToStudy: [
      'Aşağıdaki 3 ses kartını (Müzikal Ses, Beyaz Gürültü, Sessizlik) sırayla dinle ve kulağındaki berraklık farkını hisset.',
      'Casio SA-11’de Orta Do (C4) tuşuna 1 saniye bas, ardından elini kaldırıp 1 saniye tamamen sessiz kal.',
      'Aynı hareketi 3 kez tekrarla; amacın hem sesi hem sessizliği bilinçli olarak ölçebilmek.',
    ],
    commonMistake:
      'Yeni başlayanlar sessizlikleri (es) "boş zaman" sanıp aceleyle bir sonraki notaya atlar. Oysa sessizlik de nota kadar değerlidir ve ritimle birlikte sayılır.',
    sa11Tip:
      'SA-11’de 00 (Piano) tonunu seç ve tek bir tuşa bastıktan sonra sesin yavaşça sönümlenmesini sonuna kadar dinle.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Part I · Introduction & Pitch (s. 15–56)',
    conceptCheck: [
      {
        q: 'Bir sesin "müzikal nota" olarak duyulabilmesi için temel özelliği nedir?',
        options: [
          'Çok yüksek sesle çalınması',
          'Düzenli, kendini tekrar eden dengeli bir titreşime sahip olması',
          'Sadece piyano gibi büyük enstrümanlardan çıkması',
        ],
        correctIdx: 1,
        explanation:
          'Düzenli (periyodik) titreşimler kulağımız tarafından belirli bir nota olarak algılanır; düzensiz titreşimler ise gürültüdür.',
      },
      {
        q: 'Müzikte "Es (Sus)" işareti ne anlama gelir?',
        options: [
          'Şarkının tamamen bittiğini',
          'İstediğin kadar serbestçe durabileceğini',
          'Belirli ve ölçülü bir süre boyunca bilinçli olarak sessiz kalınacağını',
        ],
        correctIdx: 2,
        explanation:
          'Her notanın bir süresi olduğu gibi her sus işaretinin de kesin bir vuruş süresi vardır; zaman akmaya devam eder.',
      },
    ],
  },

  'read-0-0b-four-properties': {
    analogy:
      'Duyduğun her müzikal sesi 4 temel özellikle tarif edebilirsin: 1) İnce mi kalın mı? (Yükseklik), 2) Kısa mı uzun mu? (Süre), 3) Kısık mı gür mü? (Gürlük), 4) Hangi enstrüman çalıyor? (Tını).',
    lessonSections: [
      {
        heading: '1. Yükseklik (İnce – Kalın) ve Süre (Kısa – Uzun)',
        body: 'Yükseklik, sesin ne kadar kalın (pes) ya da ne kadar ince (tiz) olduğudur. Bir çellonun sesi kalın, bir flütün sesi incedir. Süre ise sesin ne kadar uzadığıdır: bir tuşa dokunup hemen çekersen kısa, basılı tutarsan uzun bir nota elde edersin. Melodiyi oluşturan temel iskelet, bu iki özelliğin (hangi nota + ne kadar süre) birleşimidir.',
      },
      {
        heading: '2. Gürlük (Hafif – Kuvvetli) Müziğe Duygu Katar',
        body: 'Bir hikayeyi hep aynı ses tonuyla okursan sıkıcı olur; fısıldadığın ve sesini yükselttiğin yerler hikayeyi canlandırır. Müzikte de buna "gürlük" (nüans) denir. İtalyanca "piano (p)" hafif/yumuşak, "forte (f)" ise güçlü/kuvvetli çalmak demektir. Hatta piyanonun adı da (pianoforte) hem hafif hem güçlü çalabilmesinden gelir!',
      },
      {
        heading: '3. Tını (Sesin Rengi ve Karakteri)',
        body: 'Gözün kapalıyken annenin sesini arkadaşının sesinden, ya da aynı Do notasını çalan bir piyanoyu bir gitardan hemen ayırt edersin. İşte aynı notayı çalan iki farklı kaynağın kendine özgü ses rengine "Tını" denir. Casio SA-11’in içindeki 100 farklı ton, aslında sana 100 farklı tını rengi sunar.',
      },
    ],
    lightMathNote:
      'Bu 4 özellik fizikte sırasıyla temel frekans (Hz), zaman (saniye), ses şiddeti (dB) ve üst harmonik dağılımı (spektrum) ile eşleşir. Kulağımız hem ses şiddetini hem de ince-kalın farkını logaritmik olarak algılar.',
    howToStudy: [
      'Aşağıdaki 4 ses kartına sırayla tıkla ve her kartta sesin hangi özelliğinin değiştiğini kulağınla ayırt et.',
      'SA-11’de en soldaki beyaz tuşa (F3 - kalın), ortadaki Do’ya (C4) ve ince Do’ya (C5) basarak yükseklik farkını hisset.',
      'Aynı C4 tuşuna 00 (Piano), 14 (Flute) ve 06 (Organ) tonlarında basarak tını değişimini dinle.',
    ],
    commonMistake:
      'Yeni başlayanlar "yüksek ses" (sesi açmak / gürlük) ile "yüksek nota" (ince/tiz nota) kavramlarını karıştırır. Müzikte "yüksek nota" her zaman daha ince ses demektir.',
    sa11Tip:
      'SA-11 tuşları dokunma hassasiyetli (velocity sensitive) değildir; yani sert de bassan yumuşak da bassan aynı gürlükte çıkar. Gürlüğü üstteki ses sürgüsünden (Volume) kontrol edebilirsin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Pitch & Musical Sound (s. 54–62)',
    conceptCheck: [
      {
        q: 'Piyano ve flüt aynı anda aynı Do notasını çaldığında ikisini ayırt etmemizi sağlayan özellik hangisidir?',
        options: ['Yükseklik (Pitch)', 'Tını (Ses Rengi / Timbre)', 'Süre (Duration)'],
        correctIdx: 1,
        explanation:
          'İki enstrüman aynı notayı çalsa bile her birinin kendine özgü ses rengi (tınısı) vardır.',
      },
      {
        q: 'Müzikte "daha yüksek bir notaya gitmek" klavyede hangi yöne gitmektir?',
        options: ['Sola doğru (kalın seslere)', 'Sağa doğru (ince / tiz seslere)', 'Ses düğmesini açmak'],
        correctIdx: 1,
        explanation:
          'Klavyede sağa gidildikçe ses incelir; müzik dilinde buna perde yüksekliğinin artması denir.',
      },
    ],
  },

  'read-0-0c-pulse-kodaly': {
    analogy:
      'Nabız (vuruş), yürürken attığın eşit adımlar veya bir duvar saatinin düzenli tik-takları gibidir. Şarkının sözleri ve melodisi değişse bile alttaki o düzenli yürüyüş ritmi hiç şaşmaz.',
    lessonSections: [
      {
        heading: '1. Nabız (Pulse) ve Tempo (BPM) Nedir?',
        body: 'Sevdiğin bir şarkıyı dinlerken farkında olmadan ayağınla yere tempo tutarsın; işte ayağının vurduğu o eşit aralıklara "nabız" (beat) denir. Şarkının hızlı mı yavaş mı aktığını ise "Tempo" belirler ve dakikadaki vuruş sayısı (BPM) ile ölçülür. Yavaş bir ninni 60–70 BPM civarındayken, hareketli bir pop şarkısı 110–125 BPM civarındadır.',
      },
      {
        heading: '2. Ölçü Nedir? Neden 1-2-3-4 Diye Sayarız?',
        body: 'Müzikte vuruşlar sonsuza kadar tekdüze gitmez; genellikle 2’şerli, 3’erli veya 4’erli paketlere ayrılır. Bu paketlere "Ölçü" (Bar) denir. Dünyadaki şarkıların büyük çoğunluğu 4/4’lük ölçüdedir: her pakette 4 vuruş vardır ve 1. vuruş hafifçe daha güçlü hissedilir (BİR-iki-üç-dört, BİR-iki-üç-dört). Valsler ise 3/4’lüktür (BİR-iki-üç).',
      },
      {
        heading: '3. Bona ve Ritim Heceleri (Kodály Yöntemi)',
        body: 'Yeni başlarken hem notanın adını hem sesini hem ritmini aynı anda düşünmek zordur. Bu yüzden müzik okullarında önce sadece ritmi konuşarak okuma ("Bona") çalışılır. 1 vuruşluk notaya "Ta", yarımşar vuruşluk iki hızlı notaya "Ti-Ti", 2 vuruşluk uzun notaya "Ta-a", sessizliğe ise "Şş" demek ritmi anında içselleştirmeni sağlar.',
      },
    ],
    lightMathNote:
      'Tempo ile vuruş süresi ters orantılıdır: T = 60 / BPM saniye. Yani 60 BPM’de her vuruş tam 1 saniye, 120 BPM’de ise tam yarım saniye (0.5 sn) sürer.',
    howToStudy: [
      'Üstteki Metronomu 72 BPM hızında aç ve klavyeye dokunmadan önce masaya 1-2-3-4 diye eşlik et.',
      'Şimdi her metronom tıklamasında "Ta" diyerek Orta Do (C4) tuşuna tam vuruş anında bas.',
      'Kendini rahat hissedince 84 BPM’e çık; önemli olan hızlı çalmak değil, vuruşların arasını eşit tutmaktır.',
    ],
    commonMistake:
      'Kolay yerlerde hızlanıp zor yerlerde yavaşlamak! Müziği kulağa hoş ve profesyonel getiren şey hız değil, sabit bir nabız tutmaktır.',
    sa11Tip:
      'Metronomdaki 1. vuruş (kırmızı ışık) ölçünün başıdır; içinden hep "BİR-iki-üç-dört" diye sayarak çalmak ritmini hızla oturtur.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 1–2 · Rhythm, Meter & Beat Division (s. 19–41)',
    conceptCheck: [
      {
        q: '60 BPM temposunda her bir dörtlük vuruş kaç saniye sürer?',
        options: ['0.5 saniye', '1.0 saniye', '2.0 saniye'],
        correctIdx: 1,
        explanation: 'BPM dakikadaki vuruş sayısıdır. 60 saniyede 60 vuruş = her vuruş tam 1 saniye.',
      },
      {
        q: 'Kodály ritim hecelerinde 1 vuruşluk dörtlük nota nasıl okunur?',
        options: ['Ta', 'Ti-Ti', 'Ta-a'],
        correctIdx: 0,
        explanation: '1 vuruş = "Ta", iki yarım vuruş = "Ti-Ti", 2 vuruş = "Ta-a", sessizlik = "Şş" olarak okunur.',
      },
    ],
  },

  'read-0-0d-sol-mi': {
    analogy:
      'Çocukların sokakta söylediği "Guguk" kuşu sesi veya "Yağmur yağıyor, seller akıyor" tekerlemesinin ilk iki sesi tam olarak Sol–Mi aralığıdır! İnsan kulağının doğuştan en kolay yakaladığı ilk melodik mesafe budur.',
    lessonSections: [
      {
        heading: '1. İlk Melodimiz Neden Sadece 2 Notadan Başlıyor?',
        body: 'Dünyaca ünlü müzik eğitimcisi Zoltán Kodály, farklı kültürlerdeki çocuk şarkılarını incelediğinde neredeyse hepsinin "Sol" ve "Mi" notaları arasındaki o tatlı inişle başladığını keşfetti. Sıfırdan başlarken 7 notanın tamamını birden öğrenmeye çalışmak yerine önce bu iki dost notanın sesini kulağa yerleştirmek çok daha sağlam bir temel atar.',
      },
      {
        heading: '2. "Aralık" (Mesafe) Kavramıyla İlk Tanışma',
        body: 'Müzikte iki nota arasındaki yükseklik mesafesine "aralık" denir. Sol’den Mi’ye inerken hemen yanındaki tuşa değil, aradaki Fa tuşunu atlayarak 1 tuş öteye geçeriz. Kulağın bu sıçramayı duyduğunda hafif yumuşak, tanıdık ve melodik bir his alır — buna "Küçük Üçlü" aralığı denir.',
      },
      {
        heading: '3. Kulağınla Çalmaya İlk Adım',
        body: 'Sol (G4) ve Mi (E4) tuşlarını çalarken sadece parmaklarına değil, çıkan iki sesin arasındaki mesafeye odaklan. Önce yüksekten alçağa (Sol → Mi), sonra alçaktan yükseğe (Mi → Sol) çal. Bu basit çalışma, ileride duyduğun şarkıları kulaktan çıkarabilmenin ilk adımıdır.',
      },
    ],
    lightMathNote:
      'Sol (G4 ≈ 392 Hz) ile Mi (E4 ≈ 329.6 Hz) arasında 3 yarım ses vardır ve frekans oranları kulağa uyumlu gelen 6:5 oranına çok yakındır.',
    howToStudy: [
      'Önce "Önce Dinle" butonuna bas ve Sol → Mi geçişinin melodik rengini kulağına yerleştir.',
      'SA-11’de sağ elinin 3. parmağını (orta) Mi (E4), 5. parmağını (serçe) Sol (G4) üzerine koy.',
      'Önce bakarak Sol–Mi–Sol–Mi çal, ardından gözünü kapatıp sadece kulağınla tekrar et.',
    ],
    commonMistake:
      'Sol ile Mi arasında 1 beyaz tuş (Fa / F4) atlamayı unutmak. İki nota yan yana değil, aralarında Fa tuşu boş bırakılır.',
    sa11Tip:
      'Sol–Mi sesini her duyduğunda içinden "Gu-guk" diye kodla; kulağın bu aralığı ömür boyu unutmaz.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 11 · Intervals (s. 107–115)',
    conceptCheck: [
      {
        q: 'Sol (G4) ve Mi (E4) tuşlarını çalarken arada hangi beyaz tuş atlanır?',
        options: ['Re (D4)', 'Fa (F4)', 'La (A4)'],
        correctIdx: 1,
        explanation: 'Notalar sırayla Do–Re–Mi–Fa–Sol’dür; Mi ile Sol arasında Fa tuşu bulunur.',
      },
      {
        q: 'Sol (G4) notasından Mi (E4) notasına giderken ses nasıl değişir?',
        options: ['İncelir (yukarı çıkar)', 'Kalınlaşır (aşağı iner)', 'Aynı kalır'],
        correctIdx: 1,
        explanation: 'Sol daha sağda (ince), Mi daha solda (kalın) olduğu için Sol → Mi iniş hareketidir.',
      },
    ],
  },

  'read-0-1-low-high': {
    analogy:
      'Klavyeyi soldan sağa doğru giden bir merdiven gibi düşün: En sol basamak kalın ve tok (büyük davul veya erkek bas sesi gibi), en sağ basamak ince ve parlak (kuş cıvıltısı veya flüt gibi).',
    lessonSections: [
      {
        heading: '1. Klavyenin Yön Haritası: Sol = Kalın, Sağ = İnce',
        body: 'Piyano ve org ailesindeki tüm klavyelerde değişmeyen tek bir yön kuralı vardır: Sola doğru gittikçe sesler kalınlaşır (pesleşir), sağa doğru gittikçe sesler incelir (tizleşir). Genellikle sol el klavyenin sol tarafındaki kalın eşlik seslerini, sağ el ise sağ tarafındaki ince melodiyi çalar.',
      },
      {
        heading: '2. Oktav Nedir? Neden Notalar Tekrar Ediyor?',
        body: 'Klavyede sağa doğru 7 beyaz tuş ilerlediğinde tekrar aynı isimli notaya (örneğin bir Do’dan bir sonraki Do’ya) gelirsin. İkinci Do daha incedir ama kulağa ilk Do’nun "ablası/kardeşi" gibi tamamen uyumlu gelir. Bir notadan bir sonraki aynı isimli notaya kadar olan bu 8 seslik mesafeye "Oktav" denir.',
      },
      {
        heading: '3. Casio SA-11’in Ses Genişliğini Tanı',
        body: 'Büyük kuyruklu piyanolar 88 tuşlu (7 oktavdan fazla) iken, senin Casio SA-11 klavyen taşınabilir 32 tuşlu (yaklaşık 2.5 oktav) bir yapıdadır. En solda kalın Fa (F3) ile başlar, ortada Orta Do (C4) yer alır ve en sağda ince Do (C6) ile biter. Çoğu başlangıç ve orta seviye melodiyi rahatlıkla çalmaya yeterlidir.',
      },
    ],
    lightMathNote:
      'Bir oktav yukarı çıktığında sesin titreşim sayısı (frekansı) tam 2 katına çıkar (ör. C4 = 261.6 Hz → C5 = 523.3 Hz). Klavyedeki her 12 yarım seslik adım bir tam oktavdır.',
    howToStudy: [
      'Sol elinle en soldaki beyaz tuşa (F3), sağ elinle en sağdaki beyaz tuşa (C6) basıp ses sınırlarını tanı.',
      'Soldan sağa doğru beyaz tuşları sırayla çıkarak sesin adım adım incelişini dinle.',
      'Aşağıdaki uygulamada kalın → orta → ince sırasıyla hedef tuşlara bas.',
    ],
    commonMistake:
      'İnce notaları solda aramak. Unutma: klavyede SOL her zaman kalın (aşağı), SAĞ her zaman incedir (yukarı).',
    sa11Tip:
      'SA-11’in tam ortasına yakın duran Orta Do (C4) tuşunu pusula gibi benimse; tüm melodilerin referans merkezi orasıdır.',
    recommendedBookId: 'fiore-math-music',
    bookChapterHint: 'Section 1–2 · Pitch & Octaves',
    conceptCheck: [
      {
        q: 'Klavyede sağdan sola doğru ilerlediğinde ses nasıl değişir?',
        options: ['İncelir (tizleşir)', 'Kalınlaşır (pesleşir)', 'Değişmez'],
        correctIdx: 1,
        explanation: 'Sola gittikçe sesler kalınlaşır (pesleşir), sağa gittikçe incelir (tizleşir).',
      },
      {
        q: 'Bir notadan bir sonraki aynı isimli ince notaya (ör. Do4 → Do5) kadar olan mesafeye ne ad verilir?',
        options: ['Oktav', 'Tempo', 'Tını'],
        correctIdx: 0,
        explanation: 'Aynı isimli iki nota arasındaki 8 beyaz tuşluk mesafeye Oktav denir.',
      },
    ],
  },

  'read-0-2-black-groups': {
    analogy:
      'Siyah tuşlar klavyenin "adres tabelalarıdır". Eğer tüm tuşlar sadece beyaz olsaydı hangisinin Do olduğunu asla anlayamazdın. Ama siyah tuşlar 2’li ve 3’lü gruplar halinde dizildiği için, gözün kapalı dokunarak bile istediğin notayı 1 saniyede bulabilirsin!',
    lessonSections: [
      {
        heading: '1. Klavyedeki Gizli Desen: 2’li ve 3’lü Siyah Gruplar',
        body: 'Klavyene yakından bak: siyah tuşlar rastgele dizilmemiştir. İki siyah tuş yan yana durur, sonra küçük bir boşluk gelir, ardından üç siyah tuş yan yana durur. Bu "2’li – 3’lü – 2’li – 3’lü" desen klavye boyunca hiç bozulmadan tekrar eder.',
      },
      {
        heading: '2. Hayat Kurtaran İki Altın Kural (DO ve FA)',
        body: 'Bu 2’li ve 3’lü gruplar sayesinde sadece iki kural ezberleyerek tüm klavyeyi çözersin:\n• Her 2’li siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş DO (C)’dir.\n• Her 3’lü siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş FA (F)’dir.\nBu ikisini bulduğun anda diğer tüm notalar zaten sırayla dizilidir!',
      },
      {
        heading: '3. Etiketlere Bağımlı Kalmadan Özgürleşmek',
        body: 'Tuşların üzerine kağıt yapıştırmak ilk gün rahatlatıcı görünse de aslında öğrenmeni yavaşlatır çünkü gözün hep yazıyı arar. Bunun yerine siyah tuş gruplarına bakarak Do ve Fa’yı bulmaya alışırsan, hayatında ilk kez oturduğun herhangi bir piyanoda bile anında doğru tuşları bulursun.',
      },
    ],
    lightMathNote:
      'Her oktavda 7 beyaz + 5 siyah = 12 tuş bulunur. Siyah tuşların 2+3 şeklinde bölünmesi, beyaz tuşlar arasındaki doğal yarım ses boşluklarının (Mi–Fa ve Si–Do) görsel haritasıdır.',
    howToStudy: [
      'SA-11 klavyesine bak ve 2’li ile 3’lü siyah tuş gruplarını parmağınla dokunarak hisset.',
      '2’li siyah grubun hemen solundaki tüm DO (C4, C5, C6) tuşlarını tek tek bulup bas.',
      '3’lü siyah grubun hemen solundaki tüm FA (F3, F4, F5) tuşlarını tek tek bulup bas.',
    ],
    commonMistake:
      '2’li ve 3’lü grubun sağındaki tuşu Do veya Fa sanmak. Kural net: İkisi de grubun hemen SOLUNDAKİ beyaz tuştur.',
    sa11Tip:
      '3D klavyede üstteki "Etiketleri Gizle" butonunu kapatıp sadece siyah tuş gruplarına bakarak Orta Do’yu bulma alıştırması yap!',
    recommendedBookId: 'beyer-op101',
    bookChapterHint: 'İlk Sayfalar · Klavye Tanıtımı (s. 1–6)',
    conceptCheck: [
      {
        q: '2’li siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş hangisidir?',
        options: ['Fa (F)', 'Do (C)', 'Sol (G)'],
        correctIdx: 1,
        explanation: 'Her 2’li siyah tuş grubunun hemen solundaki beyaz tuş her zaman DO (C)’dir.',
      },
      {
        q: '3’lü siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş hangisidir?',
        options: ['Do (C)', 'Mi (E)', 'Fa (F)'],
        correctIdx: 2,
        explanation: 'Her 3’lü siyah tuş grubunun hemen solundaki beyaz tuş her zaman FA (F)’dir.',
      },
    ],
  },

  'read-0-3-seven-notes': {
    analogy:
      'Müzikte aslında sadece 7 temel nota ismi vardır — tıpkı haftanın 7 günü gibi! Pazar bittiğinde tekrar Pazartesi başlar; müzikte de Do–Re–Mi–Fa–Sol–La–Si biter ve hemen tekrar Do başlar.',
    lessonSections: [
      {
        heading: '1. Yedi Kardeş Nota: Do – Re – Mi – Fa – Sol – La – Si',
        body: 'Dünyadaki bütün o karmaşık senfoniler, film müzikleri ve pop şarkıları aslında sadece bu 7 temel ismin (ve aralarındaki 5 ara sesin) farklı yükseklik ve ritimlerde bir araya gelmesiyle oluşur. Do’dan başlayıp sağa doğru 7 beyaz tuş saydığında tekrar yeni bir Do’ya ulaşırsın.',
      },
      {
        heading: '2. Uluslararası Harf Sistemi (C – D – E – F – G – A – B)',
        body: 'İnternette akor bakarken, piyano uygulamalarında veya SA-11 ekranında "Do, Re, Mi" yerine sıklıkla harfler görürsün. Bu sistemde alfabetik sıra La’dan (A) başlar:\n• C = Do · D = Re · E = Mi · F = Fa · G = Sol · A = La · B = Si.\nEn kolay ezber yolu: "C = Do" ve "A = La" ikilisini aklında tutmaktır; gerisi alfabe sırasıyla gelir!',
      },
      {
        heading: '3. Geriye Doğru Sayabilmenin Gücü',
        body: 'Herkes ileriye doğru "Do-Re-Mi-Fa-Sol-La-Si" diyebilir ama bir melodi aşağı indiğinde "Si-La-Sol-Fa-Mi-Re-Do" diye tersten hızlıca söyleyebilmek gerekir. Günde birkaç kez hem ileri hem geri saymak nota okuma hızını katlar.',
      },
    ],
    lightMathNote:
      '7 doğal nota döngüsel (mod 7), siyah tuşlarla birlikte tüm 12 nota ise saat kadranı gibi mod 12 yapısındadır. Her 12 yarım seste bir nota adı bir üst oktavda yenilenir.',
    howToStudy: [
      'Önce eşleşmeyi tekrarla: C=Do, D=Re, E=Mi, F=Fa, G=Sol, A=La, B=Si.',
      'Orta Do (C4)’ten başlayıp her beyaz tuşa basarken hem Türkçe hem harf adını sesli söyle.',
      'Şimdi Do5’ten geriye doğru Do–Si–La–Sol–Fa–Mi–Re–Do diye inerek tuşlara bas.',
    ],
    commonMistake:
      'A harfini Do sanmak! Uluslararası sistemde A = La, C = Do’dur.',
    sa11Tip:
      'Bu uygulamada 3D klavye etiketlerini açtığında her tuşun üzerinde hem "Do" hem "C4" yazar; birkaç gün içinde ikisini otomatik eşleştireceksin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Pitch Naming & Keyboard (s. 54–60)',
    conceptCheck: [
      {
        q: 'Uluslararası harf sisteminde "G" ve "A" harfleri hangi notalara karşılık gelir?',
        options: ['G = Sol, A = La', 'G = Fa, A = Do', 'G = Si, A = Mi'],
        correctIdx: 0,
        explanation: 'C=Do, D=Re, E=Mi, F=Fa, G=Sol, A=La, B=Si.',
      },
      {
        q: 'Si (B4) notasından bir beyaz tuş sağa gittiğinde hangi notaya ulaşırsın?',
        options: ['La (A5)', 'Tekrar Do (C5)', 'Fa (F5)'],
        correctIdx: 1,
        explanation: '7 nota döngüseldir: Si’den sonra yeni oktavın Do’su başlar.',
      },
    ],
  },

  'read-0-4-fingers': {
    analogy:
      'İki elini avuçların sana bakacak şekilde yan yana tut: her iki elde de başparmak 1, işaret parmağı 2, orta parmak 3, yüzük parmağı 4, serçe parmak 5 numaradır. Elinin içinde küçük bir elma tutuyormuş gibi hafif yuvarlak durması en sağlıklı piyano duruşudur.',
    lessonSections: [
      {
        heading: '1. Parmak Numaraları Neden Önemlidir?',
        body: 'Klavyede tek bir işaret parmağıyla basmak ilk başta kolay görünür ama iki ölçü sonra parmağın yetişmez ve melodi kesilir. Doğru parmak numaralarını baştan öğrenmek, elini hiç germeden ve tuşlara bakmaya gerek kalmadan akıcı çalabilmeni sağlar. Nota kitaplarında notaların üstündeki küçük 1–5 sayıları hangi parmakla basacağını gösterir.',
      },
      {
        heading: '2. "Do Pozisyonu" (5 Parmak Evi)',
        body: 'Başlangıçta sağ elinin 5 parmağını yan yana 5 beyaz tuşun üzerine yerleştiririz: 1 = Do (C4), 2 = Re (D4), 3 = Mi (E4), 4 = Fa (F4), 5 = Sol (G4). Bu pozisyonda elini hiç sağa sola kaydırmadan yüzlerce başlangıç melodisini rahatlıkla çalabilirsin.',
      },
      {
        heading: '3. Zayıf Parmakları (4 ve 5) Güçlendirmek',
        body: 'Günlük hayatta başparmak ve işaret parmağımızı çok kullandığımız için güçlüdürler; ama 4. (yüzük) ve 5. (serçe) parmak daha zayıftır. Bu yüzden alıştırmalarda her parmağın eşit güçte ve eşit sürede ses çıkarmasına özen göster. Kütüphanedeki Hanon etütleri tam olarak bu amaçla yazılmıştır.',
      },
    ],
    lightMathNote:
      'El ve bileğin klavye hizasında düz, parmakların hafif kemerli durması kuvveti parmak eklemlerinden dikey olarak tuşa aktarır ve bilek yorgunluğunu önler.',
    howToStudy: [
      'Sağ elini C4–G4 (Do–Re–Mi–Fa–Sol) üzerine yerleştir: her parmak kendi beyaz tuşunun üstünde dursun.',
      'Parmaklarını düzleştirmeden, uçlarıyla sırayla 1-2-3-4-5 ve geri 5-4-3-2-1 bas.',
      'Omuzlarını ve bileğini serbest bırak; her tuşa basarken diğer parmakların havaya kalkmamasına çalış.',
    ],
    commonMistake:
      'Tek parmakla tüm tuşlara basmak veya parmakları tamamen düz uzatmak. Hafif yuvarlak 5 parmak duruşu doğru kas hafızasının temelidir.',
    sa11Tip:
      'SA-11 mini tuşlu olduğu için parmaklarını hafifçe daha toplu tutmak komşu tuşlara yanlışlıkla çarpmamanı sağlar.',
    recommendedBookId: 'hanon-virtuoso',
    bookChapterHint: 'Hanon Part I · Exercise 1 (s. 2)',
    conceptCheck: [
      {
        q: 'Piyano notasyonunda 1 ve 5 numaralı parmaklar hangileridir?',
        options: ['1 = İşaret, 5 = Başparmak', '1 = Başparmak, 5 = Serçe parmak', '1 = Serçe, 5 = Başparmak'],
        correctIdx: 1,
        explanation: 'Hem sağ hem sol elde başparmak = 1, işaret = 2, orta = 3, yüzük = 4, serçe = 5’tir.',
      },
      {
        q: 'Sağ el "Do Pozisyonu"nda (C4–G4) 3. parmak hangi notanın üzerindedir?',
        options: ['Re (D4)', 'Mi (E4)', 'Fa (F4)'],
        correctIdx: 1,
        explanation: '1=Do(C4), 2=Re(D4), 3=Mi(E4), 4=Fa(F4), 5=Sol(G4).',
      },
    ],
  },

  'read-1-staff-clef': {
    analogy:
      'Porte (dizek), müziğin haritasıdır! Soldan sağa doğru okuduğunda zaman ilerler (hangi nota önce çalınacak), yukarıdan aşağıya baktığında ise sesin inceliği-kalınlığı değişir (yukarıdaki notalar ince, aşağıdakiler kalın).',
    lessonSections: [
      {
        heading: '1. Porte (Dizek) Nedir? 5 Çizgi ve 4 Boşluk',
        body: 'Notaları kağıda dökmek için üst üste çizilmiş 5 paralel yatay çizgi kullanılır; buna "Porte" (veya Dizek) denir. Bu 5 çizginin arasında da 4 boşluk (aralık) oluşur. Çok önemli bir kural: çizgiler ve boşluklar HER ZAMAN AŞAĞIDAN YUKARIYA doğru sayılır. En alttaki 1. çizgi, en üstteki 5. çizgidir.',
      },
      {
        heading: '2. Sol Anahtarı (𝄞) Neden En Başta Durur?',
        body: '5 çizgi tek başına hangi çizginin hangi nota olduğunu söylemez. Portenin en soluna konulan o süslü "Sol Anahtarı (𝄞)" işareti bir kilit açıcı gibidir: kıvrımlı göbeği tam olarak alttan 2. çizgiyi sarar ve bize der ki "Bu 2. çizgi SOL (G4) notasıdır!". Bir çizginin adını bildiğimiz anda, diğer tüm çizgi ve boşlukların adı otomatik olarak ortaya çıkar.',
      },
      {
        heading: '3. Porteden Klavyeye Bağlantı',
        body: 'Portede notalar yukarı doğru tırmanıyorsa klavyede SAĞA (ince seslere), aşağı doğru iniyorsa klavyede SOLA (kalın seslere) gideceksin. Bir nota çizgiden hemen üstündeki boşluğa geçerse klavyede hemen yanındaki beyaz tuşa geçersin.',
      },
    ],
    lightMathNote:
      'Porte aslında 2 boyutlu bir grafik gibidir: yatay eksen zamanı, dikey eksen ise nota yüksekliğini (logaritmik frekansı) gösterir. Sol anahtarı dikey eksenin referans noktasını G4 (392 Hz) olarak sabitler.',
    howToStudy: [
      'Portedeki 5 çizgiyi parmağınla ekranda AŞAĞIDAN YUKARIYA 1-2-3-4-5 diye say.',
      'Sol anahtarının göbeğinin 2. çizgiyi sardığını gör → 2. çizgi = Sol (G4).',
      'Aşağıdaki uygulamada önce Sol4 (2. çizgi) ve Orta Do (alt ek çizgi) notalarına basarak iki ana çıpayı tanı.',
    ],
    commonMistake:
      'Çizgileri yukarıdan aşağıya saymak. Müzikte çizgiler ve boşluklar her zaman alttan üste doğru numaralanır.',
    sa11Tip:
      'SA-11’deki neredeyse tüm melodiler Sol Anahtarı ile yazılır; bu anahtarı öğrendiğinde internetteki binlerce piyano notasını okuyabilirsin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · The Staff & Treble Clef (s. 56–61)',
    conceptCheck: [
      {
        q: 'Sol Anahtarı (𝄞) portede hangi çizgiyi "Sol (G4)" olarak sabitler?',
        options: ['En üstteki 5. çizgiyi', 'Alttan 2. çizgiyi', 'Ortadaki 3. çizgiyi'],
        correctIdx: 1,
        explanation: 'Sol anahtarının kıvrımlı merkezi alttan 2. çizgiyi sarar ve o çizgiyi G4 (Sol4) olarak tanımlar.',
      },
      {
        q: 'Portede bir sonraki nota bir öncekine göre daha YUKARIDA çizilmişse klavyede ne yaparsın?',
        options: ['Daha sağdaki (ince) bir tuşa basarsın', 'Daha soldaki (kalın) bir tuşa basarsın', 'Daha uzun basarsın'],
        correctIdx: 0,
        explanation: 'Portede yukarı çıkmak = daha ince (tiz) ses = klavyede sağa gitmek demektir.',
      },
    ],
  },

  'read-2-lines': {
    analogy:
      'Portenin 5 çizgisi üzerindeki notalar birer basamak atlayarak yukarı çıkar: 1. çizgi Mi, 2. çizgi Sol, 3. çizgi Si, 4. çizgi Re, 5. çizgi Fa. Akılda tutmak için "Mi – Sol – Si – Re – Fa" tekerlemesini 3 kez söyle!',
    lessonSections: [
      {
        heading: '1. Çizgi Notası Nasıl Tanınır?',
        body: 'Bir notanın "çizgi notası" olduğunu anlamak çok kolaydır: yatay çizgi, nota yuvarlağının tam ortasından şiş gibi geçer. Sol anahtarında 5 çizgi notası alttan üste sırayla: 1. çizgi Mi (E4), 2. çizgi Sol (G4), 3. çizgi Si (B4), 4. çizgi Re (D5), 5. çizgi Fa (F5).',
      },
      {
        heading: '2. Neden Birer Nota Atlayarak Gidiyorlar?',
        body: 'Çünkü her iki çizginin arasında bir "boşluk" (aralık) notası vardır! Örneğin 1. çizgi Mi, 2. çizgi Sol’dür; ikisinin arasındaki 1. boşlukta ise Fa oturur. Bu yüzden klavyede bir çizgi notasından bir üstteki çizgi notasına geçerken her zaman 1 beyaz tuş atlarsın.',
      },
      {
        heading: '3. Hızlı Ezber İpuçları',
        body: 'Hepsini tek tek saymak yerine 3 kilit noktayı aklında tut: En alt çizgi = Mi, Sol anahtarının çizgisi (2. çizgi) = Sol, tam ortadaki çizgi (3. çizgi) = Si, en üst çizgi (5. çizgi) = Fa. Bu 4 çıpayı bildiğinde portede hiç kaybolmazsın.',
      },
    ],
    lightMathNote:
      'Çizgi notaları diyatonik dizide tek sayılı adımları (1, 3, 5, 7, 9) oluşturur; bu yüzden iki komşu çizgi arası her zaman bir "3’lü aralık"tır.',
    howToStudy: [
      'Aşağıdaki uygulamada önce "Adlar Açık" modda Mi–Sol–Si–Re–Fa’yı alttan üste ve üstten alta çal.',
      'Her notaya basarken çizgi numarasını sesli söyle: "1 Mi, 2 Sol, 3 Si, 4 Re, 5 Fa".',
      'Sonra "Adlar Gizli" butonuna bas ve sadece çizgi yerine bakarak ezberden çal!',
    ],
    commonMistake:
      'Çizgi ile boşluğu karıştırmak. Çizgi notasında yatay çizgi yuvarlağın TAM ORTASINDAN geçer.',
    sa11Tip:
      'Klavyede çizgiden çizgiye geçerken her seferinde arada 1 beyaz tuş atla: Mi → [Fa atla] → Sol → [La atla] → Si.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Reading the Treble Staff (s. 58–62)',
    conceptCheck: [
      {
        q: 'Sol anahtarında alttan 1. çizgi ve 3. çizgi hangi notalardır?',
        options: ['1. çizgi Do, 3. çizgi Mi', '1. çizgi Mi (E4), 3. çizgi Si (B4)', '1. çizgi Fa, 3. çizgi La'],
        correctIdx: 1,
        explanation: '5 çizgi alttan üste: Mi (E4) – Sol (G4) – Si (B4) – Re (D5) – Fa (F5).',
      },
      {
        q: 'İki komşu çizgi notası (ör. 1. çizgi Mi → 2. çizgi Sol) klavyede birbirinden ne kadar uzaktır?',
        options: ['Hemen yan yana', 'Arada 1 beyaz tuş atlanır', 'Arada 3 beyaz tuş atlanır'],
        correctIdx: 1,
        explanation: 'Çizgiden çizgiye geçerken aradaki boşluk notası (Fa) atlandığı için klavyede 1 beyaz tuş atlanır.',
      },
    ],
  },

  'read-3-spaces': {
    analogy:
      '4 boşluk (aralık) notasını ezberlemek müziğin en meşhur kısayoludur: Alttan üste İngilizce harfleri tam olarak "FACE" (Yüz) kelimesini yazar! F (Fa) – A (La) – C (Do) – E (Mi).',
    lessonSections: [
      {
        heading: '1. Boşluk Notası Nasıl Görünür?',
        body: 'Boşluk notası iki yatay çizginin arasına sıkışır; içinden çizgi geçmez. Alttan üste 4 boşluğumuz vardır:\n• 1. boşluk = Fa (F4)\n• 2. boşluk = La (A4)\n• 3. boşluk = İnce Do (C5)\n• 4. boşluk = İnce Mi (E5).',
      },
      {
        heading: '2. FACE Kısayolu ve Güzel Bir Sürpriz',
        body: 'Harfleri alt alta yazdığında F–A–C–E (FACE) çıkar. Daha da güzeli: klavyede bu 4 tuşa (Fa4 – La4 – Do5 – Mi5) aynı anda basarsan, kulağa son derece sıcak ve caz tınılı bir "Fa Majör 7" akoru duyarsın!',
      },
      {
        heading: '3. Çizgi ve Boşlukları Birleştirmek',
        body: 'Artık 5 çizgiyi (Mi-Sol-Si-Re-Fa) ve 4 boşluğu (Fa-La-Do-Mi) biliyorsun. İkisini iç içe geçirdiğinde portenin içindeki 9 notanın tamamı kesintisiz sırayla dizilir: Mi–Fa–Sol–La–Si–Do–Re–Mi–Fa!',
      },
    ],
    lightMathNote:
      'Boşluk notaları çizgilerin arasındaki çift sayılı diyatonik adımları doldurur ve birlikte çalındıklarında Fmaj7 (Fa–La–Do–Mi) dört sesli akorunu oluşturur.',
    howToStudy: [
      '4 boşluğu alttan üste "F-A-C-E / Fa-La-Do-Mi" diye 3 kez tekrarla.',
      'Aşağıdaki uygulamada önce Adlar Açık, sonra Adlar Gizli şekilde Fa4–La4–Do5–Mi5 çıkıp in.',
      'Son olarak 4 boşluk notasına aynı anda basıp ortaya çıkan sıcak akoru dinle.',
    ],
    commonMistake:
      '3. boşluktaki İnce Do (C5) ile portenin altındaki Orta Do (C4)’ü karıştırmak. C5 portenin içinde (3. boşluk), C4 portenin altındadır.',
    sa11Tip:
      'Gözün bir notaya baktığında ilk soracağın soru "çizgide mi, boşlukta mı?" olsun; bu ayrım nota okumayı çok hızlandırır.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Treble Clef Spaces (s. 58–62)',
    conceptCheck: [
      {
        q: 'Sol anahtarındaki 4 boşluk alttan üste hangi kelimeyi oluşturur?',
        options: ['CAFE', 'FACE (Fa – La – Do – Mi)', 'BEAD'],
        correctIdx: 1,
        explanation: '1. boşluk F(Fa4), 2. boşluk A(La4), 3. boşluk C(Do5), 4. boşluk E(Mi5) = FACE.',
      },
      {
        q: 'İnce Do (C5) notası portede tam olarak nerededir?',
        options: ['2. çizgide', 'Alttan 3. boşlukta', '5. çizgide'],
        correctIdx: 1,
        explanation: 'F(1. boşluk) – A(2. boşluk) – C(3. boşluk) = Do5 (C5).',
      },
    ],
  },

  'read-4-scale-step': {
    analogy:
      'Do Majör gamı bir merdiven gibidir ama basamakların hepsi aynı boyda değildir! 3→4 (Mi–Fa) ve 7→8 (Si–Do) basamakları yarım boydur çünkü aralarında siyah tuş yoktur. Bu özel dizilim, majör gamın neşeli ve parlak duygusunu yaratır.',
    lessonSections: [
      {
        heading: '1. Gam (Dizi) Nedir? Do Majör Neden En Ünlü Gamdır?',
        body: 'Belirli bir kurala göre kalın sesten ince sese (veya tersi) sıralanan nota ailesine "Gam" (Scale) denir. Do’dan başlayıp hiç siyah tuşa basmadan sadece beyaz tuşlarla bir sonraki Do’ya kadar çıktığında "Do Majör Gamı"nı çalmış olursun. Neredeyse tüm popüler şarkılar belirli bir gamın notaları içinden yazılır.',
      },
      {
        heading: '2. Tam Ses ve Yarım Ses Farkı',
        body: 'Klavyede birbirine en yakın iki komşu tuş arasındaki mesafe "Yarım Ses"tir. Arada 1 siyah tuş varsa (ör. Do→Re) bu mesafe "Tam Ses" olur. Klavyeye dikkatlice bak: Mi–Fa ile Si–Do arasında siyah tuş yoktur, yani bu ikisi doğal olarak "Yarım Ses"tir. Böylece Majör gamın altın formülü ortaya çıkar: Tam – Tam – Yarım – Tam – Tam – Tam – Yarım.',
      },
      {
        heading: '3. Piyanist Gibi 1 Oktav Çıkmak (Başparmak Geçişi)',
        body: 'Elimizde 5 parmak var ama 1 oktavda 8 nota var! Elini zıplatmadan pürüzsüz çalmak için piyanistler "başparmak geçişi" yapar: 1(Do) – 2(Re) – 3(Mi) çaldıktan sonra 1. parmağını (başparmak) 3. parmağının altından geçirip Fa’ya basarsın ve 1(Fa)–2(Sol)–3(La)–4(Si)–5(Do5) ile bitirirsin.',
      },
    ],
    lightMathNote:
      'Majör gamın adım vektörü yarım ses cinsinden [2, 2, 1, 2, 2, 2, 1] şeklindedir ve toplamı 12 yarım ses (1 tam oktav) eder. Herhangi bir tuştan bu formülü uygularsan o tonun majör gamını elde edersin.',
    howToStudy: [
      'Portede notaların çizgi → boşluk → çizgi → boşluk şeklinde adım adım tırmandığını izle.',
      'Önce "Önce Dinle" ile Do4→Do5→Do4 merdiveninin parlak sesini duy.',
      '1-2-3-(1 alttan geç)-2-3-4-5 parmak düzeniyle yavaş ve akıcı şekilde çıkıp in.',
    ],
    commonMistake:
      '5 parmak bitince elini havaya kaldırıp zıplatmak. 3. parmaktan (Mi) sonra başparmağı alttan Fa’ya geçirmek pürüzsüz çalmanın sırrıdır.',
    sa11Tip:
      'Bu gamı önce 66 BPM gibi sakin bir tempoda eşit vuruşlarla çal; elin alıştıkça hız kendiliğinden gelecektir.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 6 · Major Scales (s. 69–78)',
    conceptCheck: [
      {
        q: 'Majör gamın evrensel aralık formülü (T = Tam, Y = Yarım) nedir?',
        options: ['T – Y – T – T – Y – T – T', 'T – T – Y – T – T – T – Y', 'T – T – T – Y – T – T – Y'],
        correctIdx: 1,
        explanation: 'Tüm majör gamlar T–T–Y–T–T–T–Y kalıbını izler.',
      },
      {
        q: 'Do Majör gamında arada siyah tuş bulunmayan iki doğal nota çifti hangisidir?',
        options: ['Do–Re ve Sol–La', 'Mi–Fa ve Si–Do', 'Re–Mi ve Fa–Sol'],
        correctIdx: 1,
        explanation: 'Klavyede Mi–Fa ve Si–Do arasında siyah tuş yoktur; ikisi doğal yarım sestir.',
      },
    ],
  },

  'read-5-ledgers': {
    analogy:
      'Defterde satır bittiğinde kenara minik bir çizgi çekip yazmaya devam etmek gibi: portenin 5 çizgisinin dışına taşan çok kalın veya çok ince notalar için sadece o notanın hizasına kısa "ek çizgiler" konur.',
    lessonSections: [
      {
        heading: '1. Ek Çizgi (Ledger Line) Neden Var?',
        body: 'Porteye 5 yerine 15 çizgi koysaydık gözümüz karışır, hangi çizginin hangisi olduğunu seçemezdik. Bu yüzden 5 çizgi sabit tutulur; 1. çizginin (Mi4) daha altına inen veya 5. çizginin (Fa5) daha üstüne çıkan notalar için yalnızca o notanın boyu kadar küçük ek çizgiler çizilir.',
      },
      {
        heading: '2. En Önemli 3 Çapa Nota',
        body: 'Ek çizgileri her seferinde tek tek saymak yerine şu 3 referans noktasını ezberlemek işi çok kolaylaştırır:\n• Alt 1. ek çizgi = Orta Do (C4) — en sık göreceğin ek çizgili nota!\n• Üst 1. ek çizgi = İnce La (A5)\n• Üst 2. ek çizgi = Çok İnce Do (C6).',
      },
      {
        heading: '3. Komşuluk Yöntemiyle Kolay Okuma',
        body: 'Örneğin portenin hemen altında çizgisiz asılı duran nota, 1. çizgi Mi4’ün bir adım altı yani Re4’tür. Orta Do (C4)’ün hemen altındaki boşluk ise kalın Si (B3)’tür. Çapa notalardan 1 adım yukarı veya aşağı sayarak tüm SA-11 klavyesini (F3’ten C6’ya) okuyabilirsin.',
      },
    ],
    lightMathNote:
      'Her ek çizgi ve boşluk, portenin dikey adım düzenini kesintisiz sürdürür. Casio SA-11’in en kalın tuşu F3 (174.6 Hz) alt 3. ek çizginin altında, en ince tuşu C6 (1046.5 Hz) üst 2. ek çizgidedir.',
    howToStudy: [
      'Önce Orta Do (alt 1. ek çizgi) ve Re4 (1. çizginin hemen altı) ikilisini portede tanı.',
      'Üst tarafta Sol5 (5. çizginin hemen üstü), La5 (üst 1. ek çizgi) ve Do6 (üst 2. ek çizgi) konumlarına bak.',
      'Aşağıdaki alıştırmada kalın ve ince ek çizgili notaları sırayla çal.',
    ],
    commonMistake:
      'Ek çizgileri her seferinde baştan tek tek saymak. Orta Do (C4) ve Üst La (A5) çapalarını ezberlemek hızını ikiye katlar.',
    sa11Tip:
      'Bu adımı bitirdiğinde artık Casio SA-11’in en solundan en sağına kadar tüm 32 tuşunun portede nerede durduğunu biliyor olacaksın!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Ledger Lines (s. 57–60)',
    conceptCheck: [
      {
        q: 'Sol anahtarında portenin hemen altındaki 1. ek çizgide hangi nota bulunur?',
        options: ['Orta Do (C4)', 'Mi (E4)', 'Sol (G4)'],
        correctIdx: 0,
        explanation: 'Orta Do (C4) portenin altındaki ilk kısa ek çizginin tam ortasında durur.',
      },
      {
        q: 'Portenin üstündeki 1. ek çizgi hangi notayı gösterir?',
        options: ['Fa5 (F5)', 'La5 (A5)', 'Do6 (C6)'],
        correctIdx: 1,
        explanation: '5. çizgi Fa5, üstündeki boşluk Sol5, üst 1. ek çizgi ise La5 (A5)’tir.',
      },
    ],
  },

  'read-6-accidentals': {
    analogy:
      'Diyez (♯) bir asansörün "1 kat yukarı" (+yarım ses / sağa) tuşu, Bemol (♭) "1 kat aşağı" (-yarım ses / sola) tuşu, Natürel (♮) ise "zemin kata dön" (normal beyaz tuşa dön) tuşudur.',
    lessonSections: [
      {
        heading: '1. Siyah Tuşların Adı Nereden Gelir? Diyez (♯) ve Bemol (♭)',
        body: 'Beyaz tuşların kendi isimleri (Do–Si) vardır; aralarındaki siyah tuşlar ise komşu beyaz tuşlardan isim alır. Bir notanın önüne Diyez (♯) gelirse, o tuştan yarım ses SAĞA (yukarı) kayarsın — örneğin Do’nun hemen sağındaki siyah tuş "Do Diyez (C♯)"dir. Bemol (♭) gelirse yarım ses SOLA (aşağı) kayarsın — örneğin Re’nin hemen solundaki siyah tuş "Re Bemol (D♭)"dür.',
      },
      {
        heading: '2. Aynı Tuşun İki İsmi Olabilir! (Anarmonik Eşdeğerlik)',
        body: 'Dikkat ettiysen Do’nun sağındaki siyah tuş (C♯) ile Re’nin solundaki siyah tuş (D♭) aslında klavyede TAMAMEN AYNI siyah tuştur! Müzikte aynı sese şarkının tonuna göre farklı isim verilebilir (tıpkı bir kavşağa iki farklı caddeden tarif vermek gibi).',
      },
      {
        heading: '3. Ölçü Kuralı ve Natürel (♮) İşareti',
        body: 'Bir ölçü çizgisi içinde bir notaya diyez veya bemol konulduğunda, o ölçü bitene kadar aynı notanın tekrarları da değiştirilmiş olarak çalınır. Ölçü içinde bu etkiyi iptal etmek için "Natürel / Bekar (♮)" işareti konur. Yeni ölçü çizgisi geçildiğinde ise işaretler kendiliğinden sıfırlanır.',
      },
    ],
    lightMathNote:
      'Modern piyanoda (12-TET eşit temperaman) her yarım seslik kayma frekansı sabit 2^(1/12) ≈ 1.0595 kat değiştirir; bu yüzden C♯ ile D♭ tam olarak aynı frekanstadır.',
    howToStudy: [
      'Önce C4 → C♯4, F4 → F♯4, G4 → G♯4 geçişlerini çalarak doğal ve diyezli ses arasındaki gergin renk farkını duy.',
      'Portede ♯ işaretinin notanın SOLUNA yazıldığını (okurken önce işareti, sonra notayı görürsün) fark et.',
      'Aşağıdaki kromatik alıştırmayı sakin tempoda çal.',
    ],
    commonMistake:
      'Diyezi her zaman siyah tuş sanmak! Örneğin Mi diyez (E♯), Mi’nin hemen sağındaki tuş olduğu için aslında beyaz Fa tuşudur.',
    sa11Tip:
      'Siyah tuşlara basarken elini biraz klavyenin içine doğru yaklaştır ki parmakların rahat ulaşsın ve bileğin bükülmesin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Accidentals & Enharmonic Notes (s. 63–68)',
    conceptCheck: [
      {
        q: 'Bir notanın önüne Diyez (♯) geldiğinde klavyede ne yaparsın?',
        options: [
          '1 yarım ses (en yakın tuş) SAĞA kayarsın',
          '1 yarım ses SOLA kayarsın',
          '1 tam oktav yukarı çıkarsın',
        ],
        correctIdx: 0,
        explanation: 'Diyez (♯) notayı yarım ses inceltir; yani hemen sağdaki en yakın tuşa basılır.',
      },
      {
        q: 'C♯ (Do diyez) ile D♭ (Re bemol) klavyede nasıl bir ilişkiye sahiptir?',
        options: [
          'Farklı iki siyah tuştur',
          'Tamamen aynı siyah tuştur',
          'Aralarında 1 tam ses vardır',
        ],
        correctIdx: 1,
        explanation: 'Do’nun yarım ses sağı ile Re’nin yarım ses solu klavyede aynı siyah tuştur.',
      },
    ],
  },

  'read-7-intervals': {
    analogy:
      'Kitap okurken harfleri tek tek "A-R-A-B-A" diye hecelemezsin, kelimenin şeklini bir bakışta tanırsın. Nota okurken de tek tek isim saymak yerine iki nota arasındaki MESAFEYİ (aralığı) şekil olarak tanımak okumanı ışık hızına çıkarır!',
    lessonSections: [
      {
        heading: '1. Aralık (Interval) Nedir ve Nasıl Sayılır?',
        body: 'İki nota arasındaki mesafeye "aralık" denir. Sayarken başlangıç notasını HER ZAMAN 1 sayarız: Do(1)–Re(2) = 2’li aralık; Do(1)–Re(2)–Mi(3) = 3’lü aralık; Do(1)–Sol(5) = 5’li aralık; Do4–Do5 = 8’li (Oktav).',
      },
      {
        heading: '2. Portede Şekilden Hızlı Okuma',
        body: '• 2’li Aralık: Çizgiden hemen komşu boşluğa (yanındaki beyaz tuş).\n• 3’lü Aralık: Çizgiden çizgiye veya boşluktan boşluğa (1 beyaz tuş atla).\n• 5’li Aralık: Çizgiden iki çizgi yukarıya (elinin 1. parmağı ile 5. parmağı arası — Do ve Sol gibi!).\nBu şekilleri gözün tanıdığında artık her notanın adını tek tek çözmek zorunda kalmazsın.',
      },
      {
        heading: '3. Aralıkların Duygusal Rengi (Uyum ve Gerilim)',
        body: 'Bazı aralıklar kulağa çok açık, güçlü ve huzurlu gelir (ör. 5’li Do–Sol ve Oktav Do–Do). 3’lü aralıklar (Do–Mi) sıcak ve melodiktir. 2’li aralıklar (Do–Re) ise yan yana oldukları için hafif bir sürtünme ve hareket hissi verir. Akorlar da bu aralıkların üst üste dizilmesiyle kurulur!',
      },
    ],
    lightMathNote:
      'Kulağa en uyumlu (konsonant) gelen aralıklar basit tam sayı frekans oranlarına sahiptir: Oktav 2:1, Tam Beşli 3:2, Tam Dörtlü 4:3, Büyük Üçlü 5:4.',
    howToStudy: [
      'Do4’ü sabit tutup sırayla 2’li (Re), 3’lü (Mi), 4’lü (Fa), 5’li (Sol) ve Oktav (Do5) aralıklarını çal.',
      'Her aralığın ses karakterini dinle: 5’linin ne kadar güçlü, 3’lünün ne kadar sıcak duyulduğunu hisset.',
      'Portede iki nota arasındaki görsel açıklığı elindeki parmak açıklığıyla eşleştir.',
    ],
    commonMistake:
      'Aralık sayarken ilk notayı 0 saymak! Müzikte başlangıç notası daima 1 sayılır: Do(1)–Re(2)–Mi(3) = 3’lü.',
    sa11Tip:
      'Do–Mi–Sol üçlüsüne (1., 3. ve 5. parmakla) aynı anda bas: işte dünyanın en temel akoru olan Do Majör Akoru!',
    recommendedBookId: 'fiore-math-music',
    bookChapterHint: 'Intervals & Consonance Ratios',
    conceptCheck: [
      {
        q: 'Do4 ile Sol4 arasındaki aralığın adı nedir?',
        options: ['Tam 4’lü', 'Tam 5’li', 'Büyük 3’lü'],
        correctIdx: 1,
        explanation: 'Do(1)-Re(2)-Mi(3)-Fa(4)-Sol(5) = Tam 5’li aralıktır.',
      },
      {
        q: 'Portede bir nota çizgide, sonraki nota hemen bir üstteki çizgideyse bu hangi aralıktır?',
        options: ['2’li aralık', '3’lü aralık', '4’lü aralık'],
        correctIdx: 1,
        explanation: 'Çizgiden çizgiye (veya boşluktan boşluğa) geçişler her zaman 3’lü aralıktır.',
      },
    ],
  },

  'read-8-durations': {
    analogy:
      'Nota sürelerini bir pizzayı ikiye bölmek gibi düşün: 1 bütün pizza = Birlik nota (4 vuruş), yarım pizza = İkilik nota (2 vuruş), çeyrek pizza = Dörtlük nota (1 vuruş), sekizde bir dilim = Sekizlik nota (yarım vuruş).',
    lessonSections: [
      {
        heading: '1. Notaların Şekli Bize Süresini Söyler',
        body: 'Portede notanın dikey yeri hangi tuşa basacağını, şekli ise o tuşa NE KADAR SÜRE basılı tutacağını gösterir:\n• Birlik (𝅝): İçi boş, sapsız → 4 vuruş boyunca tut.\n• İkilik (𝅗𝅥): İçi boş, saplı → 2 vuruş tut.\n• Dörtlük (♩): İçi dolu, saplı → 1 vuruş.\n• Sekizlik (♪): İçi dolu, çengelli → yarım vuruş (1 vuruşa iki tane sığar).',
      },
      {
        heading: '2. Noktalı Nota Kuralı (+%50 Süre)',
        body: 'Bazen bir notanın hemen sağında küçük bir nokta görürsün. Bu nokta sihirli bir uzatıcıdır: notanın süresine kendi değerinin YARISINI ekler! Örneğin İkilik nota 2 vuruştur; yanına nokta gelince 2 + 1 = 3 vuruş olur. Dörtlük nota 1 vuruştur; noktalı olunca 1.5 vuruş olur.',
      },
      {
        heading: '3. Sesli Sayarak Ritim Okuma',
        body: 'Dörtlüklerde "1 – 2 – 3 – 4", sekizliklerde ise aralara "ve" koyarak "1 ve 2 ve 3 ve 4 ve" diye saymak, en karmaşık ritimleri bile zahmetsizce çalmanı sağlar.',
      },
    ],
    lightMathNote:
      'Nota süreleri tam bir ikili bölme (1, 1/2, 1/4, 1/8, 1/16) sistemidir. Noktalı nota ise süreyi 1.5 katına (T × 3/2) çıkarır.',
    howToStudy: [
      'Aşağıdaki 5 süre kartının yanındaki Play (▶) butonlarına basarak 4, 2, 1 ve yarım vuruş farkını duy.',
      'Metronomu 72 BPM aç: Birlik notada 4 tık boyunca tuşu bırakma, İkilikte 2 tık tut.',
      'Sekizliklerde "1-ve-2-ve" diye sayarak her vuruşa iki eşit nota sığdır.',
    ],
    commonMistake:
      'Birlik veya ikilik notaya basıp hemen elini çekmek! İçi boş notalarda parmağın tuşta beklemelidir.',
    sa11Tip:
      'Hızlı görsel kural: İçi BOŞ notalar uzun (4 veya 2 vuruş), içi DOLU notalar kısadır (1 veya yarım vuruş).',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 1–3 · Note Values, Dots & Meters (s. 19–47)',
    conceptCheck: [
      {
        q: 'Noktalı ikilik nota (𝅗𝅥.) toplam kaç vuruş sürer?',
        options: ['2.5 vuruş', '3 vuruş', '4 vuruş'],
        correctIdx: 1,
        explanation: 'İkilik nota = 2 vuruş; nokta kendi yarısını (+1) ekler → 2 + 1 = 3 vuruş.',
      },
      {
        q: '4/4’lük bir ölçüde 2 adet dörtlük nota çaldıysan, ölçüyü tamamlamak için kaç vuruş kalır?',
        options: ['1 vuruş', '2 vuruş', '4 vuruş'],
        correctIdx: 1,
        explanation: '4/4 ölçüde toplam 4 dörtlük vuruş vardır: 4 − 2 = 2 vuruş kalır.',
      },
    ],
  },

  'read-9-measure': {
    analogy:
      'Araba sürerken kaputun hemen dibine değil, yolun ilerisine bakarsın. Nota okurken de (deşifre) elin 1. notaya basarken gözün şimdiden 2. notaya bakmalıdır; böylece müzik hiç takılmadan akar!',
    lessonSections: [
      {
        heading: '1. Deşifre (Sight-Reading) Nedir?',
        body: 'Bir müzik parçasını daha önce hiç ezberlemeden, notasına bakarak ilk görüşte çalabilmeye "Deşifre" denir. Tıpkı yeni bir kitabı ilk kez sesli okumak gibidir. Bu beceri geliştikçe istediğin herhangi bir şarkının notasını açıp dakikalar içinde çalabilirsin.',
      },
      {
        heading: '2. İleri Okuma (Look-Ahead) Tekniği',
        body: 'Başlangıçta herkes notaya bakar → kafayı eğip tuşu arar → basar → tekrar porteye döner ve kaldığı yeri kaybeder. Bunun yerine sağ elini Do pozisyonuna (C4–G4) yerleştir, eline BAKMADAN gözünü portede tut. 1. notaya basarken gözün çoktan 2. notanın yukarı mı aşağı mı gittiğini görmüş olsun.',
      },
      {
        heading: '3. Hata Yapınca Durma, Akışı Koru',
        body: 'Gerçek müzikte en önemli kural akıştır. Küçük bir yanlış tuşa bastığında panikleyip başa dönmek yerine sakin bir tempoda devam etmeyi öğren. Aşağıdaki sonsuz 4-notalık ölçü üreteci her turda sana taze bir ölçü vererek bu refleksi kazandırır.',
      },
    ],
    lightMathNote:
      'Bilişsel müzik psikolojisinde "Eye-Hand Span" (göz-el aralığı), gözün elin çaldığı notadan ortalama 1–2 vuruş önde gitmesiyle akıcı performansın oluştuğunu gösterir.',
    howToStudy: [
      'Önce "Seviye 1 (5 Tuş)" seç, sağ elini C4–G4 üzerine koy ve mümkün olduğunca eline bakmadan porteyi izle.',
      'Çalmaya başlamadan önce 4 notanın yönüne 1 saniye göz gezdir (çıkıyor mu, iniyor mu?).',
      'Sakin bir hızda art arda 3 ölçüyü kesintisiz bitirmeye çalış.',
    ],
    commonMistake:
      'Her notadan sonra kafayı indirip klavyeye bakmak ve portede kaldığı yeri kaybetmek. 5 parmak pozisyonunda dokunma hissine güven!',
    sa11Tip:
      'Önce "3D İpucu Açık" ile 2 tur çalış, sonra "3D İpucu Kapalı" ve "Adlar Gizli" modda gerçek deşifre refleksini dene.',
    recommendedBookId: 'beyer-op101',
    bookChapterHint: 'Beyer Op. 101 · Başlangıç Etütleri (İlk 28 Sayfa)',
    conceptCheck: [
      {
        q: 'Akıcı nota okumanın altın kuralı "İleri Okuma (Look-Ahead)" ne demektir?',
        options: [
          'Şarkıyı tamamen ezberleyip notaya hiç bakmamak',
          'Mevcut notayı çalarken gözün bir sonraki notayı önceden okuması',
          'Mümkün olan en yüksek hızda çalmak',
        ],
        correctIdx: 1,
        explanation: 'Gözün 1–2 nota önden gitmesi, beynin parmak hareketini zamanında hazırlamasını sağlar.',
      },
      {
        q: 'Yeni bir 4-notalık ölçüyü çalmadan önce ilk neye bakmalısın?',
        options: [
          'İlk notaya ve diğer notaların yukarı/aşağı genel yönüne',
          'Sadece en son notaya',
          'Metronomun rengine',
        ],
        correctIdx: 0,
        explanation: 'İlk notayı bulup gerisini aralık/yön (yukarı-aşağı hareket) olarak okumak en hızlı yöntemdir.',
      },
    ],
  },

  'read-10-quiz': {
    analogy:
      'Burası senin mezuniyet ve günlük antrenman alanın! İki temel müzik becerini test eder: 1) Gözle Nota Okuma (gördüğünü anında çal), 2) Kulak Eğitimi (duyduğunu klavyede bul). Günde sadece 3 dakika burada pratik yapmak seni birkaç haftada nota okur-yazar yapar.',
    lessonSections: [
      {
        heading: '1. Gözle Deşifre Sınavı (Görsel Refleks)',
        body: 'Portede tek bir nota belirir ve sen klavyede doğru tuşa basarsın. Seviye 1’de sadece 5 temel tuş (Do–Sol), Seviye 2’de tam 1 oktav, Seviye 3’te tüm SA-11 beyaz tuşları ve Seviye 4’te diyezli siyah tuşlar gelir. Hedefin önce yavaş ama %90+ doğrulukla art arda 5 doğru seri (streak) yakalamak!',
      },
      {
        heading: '2. Kulak Eğitimi (Duyduğun Sesi Bulmak)',
        body: 'Kulak eğitimi doğuştan gelen gizemli bir yetenek değildir; herkesin çalışarak geliştirebileceği bir beceridir. Sistem sana bir nota çalar ve porteyi gizler. İlk denemende tutturamazsan hiç sorun değil: bastığın tuşun sesi hedeften daha kalın mı yoksa daha ince mi kaldı? Kulağınla yön bularak doğru tuşa yaklaş!',
      },
      {
        heading: '3. Bundan Sonra Ne Yapmalısın?',
        body: 'Bu 18 adımı tamamladığında artık müzik okuma-yazmanın bütün temel alfabesini biliyorsun! Sol menüdeki "Klavye Eğitimi" sekmesine geçip 20 meşhur şarkıyı çalmaya başlayabilir, kütüphanedeki Beyer Op. 101 ve Hanon PDF’leriyle her gün 15 dakika çalışarak tekniğini ilerletebilirsin.',
      },
    ],
    lightMathNote:
      'Göreceli perde (Relative Pitch), iki ses arasındaki frekans oranını tanıma yetisidir. Günlük kısa tekrarlar (spaced repetition), motor ve işitsel hafızayı en hızlı kalıcı hale getiren yöntemdir.',
    howToStudy: [
      'Önce "Gözle Deşifre · Seviye 1" ile art arda 5 doğru seri (streak) yakala.',
      'Rahatlayınca "İpucu Kapalı" yapıp Seviye 2’ye (1 tam oktav) geç.',
      'Ardından "Kulak Eğitimi" moduna geçip duyduğun sesleri kulağınla klavyede bulmaya çalış.',
    ],
    commonMistake:
      'Kulak eğitiminde ilk yanlışta vazgeçmek. Bastığın tuş ile hedef ses arasındaki ince/kalın farkını dinleyerek yaklaşmak kulağı eğitmenin en doğru yoludur.',
    sa11Tip:
      'Her gün sadece 15 dakika (5 dk Hanon ısınma + 5 dk buradaki sınav/Beyer + 5 dk sevdiğin bir şarkı) düzenli çalışmak, haftada bir 3 saat çalışmaktan çok daha hızlı geliştirir.',
    recommendedBookId: 'beyer-op101',
    bookChapterHint: 'Beyer Op. 101 & Hanon Part I Günlük Pratik',
    conceptCheck: [
      {
        q: 'Kulak eğitiminde çalınan bir notayı bulmanın en etkili yolu nedir?',
        options: [
          'Rastgele tüm tuşlara hızlıca basmak',
          'Bastığın bir referans sese göre duyduğun notanın daha ince mi kalın mı olduğunu karşılaştırmak',
          'Sadece sesi sonuna kadar açmak',
        ],
        correctIdx: 1,
        explanation: 'Bir referans sese göre yön ve mesafe karşılaştırmak (göreceli kulak) en sağlıklı öğrenme yöntemidir.',
      },
      {
        q: 'Temel eğitimi bitirdikten sonra en verimli çalışma düzeni hangisidir?',
        options: [
          'Ayda bir kez 4 saat çalışmak',
          'Her gün 15–20 dk (kısa ısınma + nota okuma + sevdiğin bir şarkı)',
          'Sadece okuyup klavyeye hiç dokunmamak',
        ],
        correctIdx: 1,
        explanation: 'Parmak ve kulak hafızası düzenli günlük tekrarlarla ve uyku sırasında pekişir.',
      },
    ],
  },
};
