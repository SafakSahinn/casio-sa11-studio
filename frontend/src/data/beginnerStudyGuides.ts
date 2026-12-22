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
      'Aşağıdaki 3 ses kartını (Müzikal Ses, Gürültü, Sessizlik) sırayla dinle ve kulağındaki berraklık farkını hisset.',
      '3D klavyede maviyle işaretlenen tuşa 1 saniye bas, ardından elini kaldırıp 1 saniye tamamen sessiz kal.',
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
          'Düzenli, kendini tekrar eden dengeli bir titreşime sahip olması',
          'Çok yüksek sesle çalınması',
          'Sadece piyano gibi büyük enstrümanlardan çıkması',
        ],
        correctIdx: 0,
        explanation:
          'Düzenli (periyodik) titreşimler kulağımız tarafından belirli bir nota olarak algılanır; düzensiz titreşimler ise gürültüdür.',
      },
      {
        q: 'Müzikte "Es (Sus)" işareti ne anlama gelir?',
        options: [
          'Şarkının tamamen bittiğini',
          'Belirli ve ölçülü bir süre boyunca bilinçli olarak sessiz kalınacağını',
          'İstediğin kadar serbestçe durabileceğini',
        ],
        correctIdx: 1,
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
      'Aynı C4 tuşuna 00 (Piano), 23 (Flute) ve 06 (Organ) tonlarında basarak tını değişimini dinle.',
    ],
    commonMistake:
      'Yeni başlayanlar "yüksek ses" (sesi açmak / gürlük) ile "yüksek nota" (ince/tiz nota) kavramlarını karıştırır. Müzikte "yüksek nota" her zaman daha ince ses demektir.',
    sa11Tip:
      'SA-11 tuşları dokunma hassasiyetli (velocity sensitive) değildir; yani sert de bassan yumuşak da bassan aynı gürlükte çıkar. Gürlüğü üstteki VOLUME − / + tuşlarından kontrol edebilirsin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Pitch & Musical Sound (s. 54–62)',
    conceptCheck: [
      {
        q: 'Piyano ve flüt aynı anda aynı Do notasını çaldığında ikisini ayırt etmemizi sağlayan özellik hangisidir?',
        options: ['Yükseklik (Pitch)', 'Süre (Duration)', 'Tını (Ses Rengi / Timbre)'],
        correctIdx: 2,
        explanation:
          'İki enstrüman aynı notayı çalsa bile her birinin kendine özgü ses rengi (tınısı) vardır.',
      },
      {
        q: 'Müzikte "daha yüksek bir notaya gitmek" klavyede hangi yöne gitmektir?',
        options: ['Sağa doğru (ince / tiz seslere)', 'Sola doğru (kalın seslere)', 'Ses düğmesini açmak'],
        correctIdx: 0,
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
        options: ['Ta-a', 'Ti-Ti', 'Ta'],
        correctIdx: 2,
        explanation:
          '1 vuruş = "Ta", iki yarım vuruş = "Ti-Ti", 2 vuruş = "Ta-a", sessizlik = "Şş" olarak okunur.',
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
        options: ['Fa (F4)', 'Re (D4)', 'La (A4)'],
        correctIdx: 0,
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
        options: ['İncelir (tizleşir)', 'Değişmez', 'Kalınlaşır (pesleşir)'],
        correctIdx: 2,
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
      '3D klavyede üstteki "Nota Adları" butonunu kapatıp sadece siyah tuş gruplarına bakarak Orta Do’yu bulma alıştırması yap!',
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
    commonMistake: 'A harfini Do sanmak! Uluslararası sistemde A = La, C = Do’dur.',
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
        options: ['1 = İşaret, 5 = Başparmak', '1 = Serçe, 5 = Başparmak', '1 = Başparmak, 5 = Serçe parmak'],
        correctIdx: 2,
        explanation: 'Hem sağ hem sol elde başparmak = 1, işaret = 2, orta = 3, yüzük = 4, serçe = 5’tir.',
      },
      {
        q: 'Sağ el "Do Pozisyonu"nda (C4–G4) 3. parmak hangi notanın üzerindedir?',
        options: ['Mi (E4)', 'Re (D4)', 'Fa (F4)'],
        correctIdx: 0,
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
      'Aşağıdaki uygulamada önce Sol4 (2. çizgi) çapasını, ardından hemen altındaki Fa4 (1. boşluk) ve üstündeki La4 (2. boşluk) komşularını çal.',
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
        explanation:
          'Sol anahtarının kıvrımlı merkezi alttan 2. çizgiyi sarar ve o çizgiyi G4 (Sol4) olarak tanımlar.',
      },
      {
        q: 'Portede bir sonraki nota bir öncekine göre daha YUKARIDA çizilmişse klavyede ne yaparsın?',
        options: [
          'Daha uzun basarsın',
          'Daha soldaki (kalın) bir tuşa basarsın',
          'Daha sağdaki (ince) bir tuşa basarsın',
        ],
        correctIdx: 2,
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
        options: [
          '1. çizgi Mi (E4), 3. çizgi Si (B4)',
          '1. çizgi Do, 3. çizgi Mi',
          '1. çizgi Fa, 3. çizgi La',
        ],
        correctIdx: 0,
        explanation: '5 çizgi alttan üste: Mi (E4) – Sol (G4) – Si (B4) – Re (D5) – Fa (F5).',
      },
      {
        q: 'İki komşu çizgi notası (ör. 1. çizgi Mi → 2. çizgi Sol) klavyede birbirinden ne kadar uzaktır?',
        options: ['Hemen yan yana', 'Arada 1 beyaz tuş atlanır', 'Arada 3 beyaz tuş atlanır'],
        correctIdx: 1,
        explanation:
          'Çizgiden çizgiye geçerken aradaki boşluk notası (Fa) atlandığı için klavyede 1 beyaz tuş atlanır.',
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
        options: ['CAFE', 'BEAD', 'FACE (Fa – La – Do – Mi)'],
        correctIdx: 2,
        explanation: '1. boşluk F(Fa4), 2. boşluk A(La4), 3. boşluk C(Do5), 4. boşluk E(Mi5) = FACE.',
      },
      {
        q: 'İnce Do (C5) notası portede tam olarak nerededir?',
        options: ['Alttan 3. boşlukta', '2. çizgide', '5. çizgide'],
        correctIdx: 0,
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
        options: ['Do–Re ve Sol–La', 'Re–Mi ve Fa–Sol', 'Mi–Fa ve Si–Do'],
        correctIdx: 2,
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
      'Her ek çizgi ve boşluk, portenin dikey adım düzenini kesintisiz sürdürür. Casio SA-11’in en kalın tuşu F3 (174.6 Hz) alt 3. ek çizginin tam üzerinde, en ince tuşu C6 (1046.5 Hz) üst 2. ek çizgidedir.',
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
          '1 tam oktav yukarı çıkarsın',
          '1 yarım ses SOLA kayarsın',
          '1 yarım ses (en yakın tuş) SAĞA kayarsın',
        ],
        correctIdx: 2,
        explanation: 'Diyez (♯) notayı yarım ses inceltir; yani hemen sağdaki en yakın tuşa basılır.',
      },
      {
        q: 'C♯ (Do diyez) ile D♭ (Re bemol) klavyede nasıl bir ilişkiye sahiptir?',
        options: ['Tamamen aynı siyah tuştur', 'Farklı iki siyah tuştur', 'Aralarında 1 tam ses vardır'],
        correctIdx: 0,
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
        options: ['2’li aralık', '4’lü aralık', '3’lü aralık'],
        correctIdx: 2,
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
      'Aşağıdaki 7 süre ve es kartının yanındaki Play (▶) butonlarına basarak birlik, noktalı ikilik, ikilik, noktalı dörtlük, dörtlük ve sekizlik farkını duy.',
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
        options: ['3 vuruş', '2.5 vuruş', '4 vuruş'],
        correctIdx: 0,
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
          'Mümkün olan en yüksek hızda çalmak',
          'Mevcut notayı çalarken gözün bir sonraki notayı önceden okuması',
        ],
        correctIdx: 2,
        explanation: 'Gözün 1–2 nota önden gitmesi, beynin parmak hareketini zamanında hazırlamasını sağlar.',
      },
      {
        q: 'Yeni bir 4-notalık ölçüyü çalmadan önce ilk neye bakmalısın?',
        options: [
          'İlk notaya ve diğer notaların yukarı/aşağı genel yönüne',
          'Sadece en son notaya',
          'Ölçüdeki her notanın Hertz frekans değerine',
        ],
        correctIdx: 0,
        explanation:
          'İlk notayı bulup gerisini aralık/yön (yukarı-aşağı hareket) olarak okumak en hızlı yöntemdir.',
      },
    ],
  },

  'read-10-quiz': {
    analogy:
      'Burası senin mezuniyet ve günlük antrenman alanın! İki temel müzik becerini test eder: 1) Gözle Nota Okuma (gördüğünü anında çal), 2) Kulak Eğitimi (duyduğunu klavyede bul). Günde sadece 3 dakika burada pratik yapmak seni birkaç haftada nota okur-yazar yapar.',
    lessonSections: [
      {
        heading: '1. Gözle Deşifre Sınavı (Görsel Refleks)',
        body: 'Portede tek bir nota belirir ve sen klavyede doğru tuşa basarsın. Seviye 1’de 5 temel tuş (Do–Sol), Seviye 2–3’te tam oktav ve tüm beyaz tuşlar, Seviye 4’te diyez/bemol siyah tuşlar, Seviye 5’te Fa (Bas) Anahtarı ve Seviye 6–7’de Sol Majör (1♯) ile Fa Majör (1♭) ton donanımları gelir. Ayrıca 4 sınav modu (Gözle Deşifre, Tek Nota Kulak, Aralık Kulak ve Akor Rengi) ile tüm Aşama 5–8 becerilerini burada ölçebilirsin!',
      },
      {
        heading: '2. Kulak Eğitimi (Duyduğun Sesi Bulmak)',
        body: 'Kulak eğitimi doğuştan gelen gizemli bir yetenek değildir; herkesin çalışarak geliştirebileceği bir beceridir. Sistem sana bir nota çalar ve porteyi gizler. İlk denemende tutturamazsan hiç sorun değil: bastığın tuşun sesi hedeften daha kalın mı yoksa daha ince mi kaldı? Kulağınla yön bularak doğru tuşa yaklaş!',
      },
      {
        heading: '3. Bundan Sonra Ne Yapmalısın?',
        body: 'İlk 18 adımı (Aşama 1–4) tamamladığında artık müzik okuma-yazmanın temel alfabesini biliyorsun! Hemen devamındaki Aşama 5 (Adım 19–25) ile Fa Anahtarı, minör gamlar, Beşliler Çemberi, akorlar ve armoniyi tamamlayabilir; eşzamanlı olarak sol menüdeki "Klavye Eğitimi" sekmesinden 20 meşhur şarkı ile Beyer Op. 101 / Hanon etütlerini çalışabilirsin.',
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
          'Sadece portedeki nota adını ezberlemek',
        ],
        correctIdx: 1,
        explanation:
          'Bir referans sese göre yön ve mesafe karşılaştırmak (göreceli kulak) en sağlıklı öğrenme yöntemidir.',
      },
      {
        q: 'Temel eğitimi bitirdikten sonra en verimli çalışma düzeni hangisidir?',
        options: [
          'Ayda bir kez 4 saat çalışmak',
          'Sadece okuyup klavyeye hiç dokunmamak',
          'Her gün 15–20 dk (kısa ısınma + nota okuma + sevdiğin bir şarkı)',
        ],
        correctIdx: 2,
        explanation: 'Parmak ve kulak hafızası düzenli günlük tekrarlarla ve uyku sırasında pekişir.',
      },
    ],
  },

  'read-11-bass-clef': {
    analogy:
      'Büyük Porte iki katlı bir ev gibidir: Üst katta (Sol Anahtarı) sağ elin ince melodiyi çalar, alt katta (Fa Anahtarı) sol elin kalın eşliği çalar. İki katı birbirine bağlayan merdiven sahanlığı ise tam ortadaki "Orta Do (C4)" tuşudur!',
    lessonSections: [
      {
        heading: '1. Fa (Bas) Anahtarı Neden Var?',
        body: 'Piyanoda iki elimizle çalarız. Kalın (bas) sesleri Sol anahtarında yazmaya kalksaydık aşağıya doğru 6–7 tane ek çizgi çekmemiz gerekirdi ve okunmaz hale gelirdi. Bu yüzden sol elin çaldığı kalın bölge için "Fa Anahtarı (𝄢)" kullanılır. İki noktasının tam ortasından geçen 4. çizgi, Orta Do’nun hemen altındaki Fa3 (F3) notasını gösterir.',
      },
      {
        heading: '2. Orta Do Köprüsü (Büyük Porte)',
        body: 'Piyano notalarında üstteki Sol anahtarı ile alttaki Fa anahtarı soldan bir süslü parantezle birleştirilir; buna "Büyük Porte" (Grand Staff) denir. Sol anahtarının hemen altındaki ek çizgi ile Fa anahtarının hemen üstündeki ek çizgi aynı tuştur: Orta Do (C4). Yani iki porte birbirinin devamıdır!',
      },
      {
        heading: '3. Sol El Bölgesini Tanımak',
        body: 'Casio SA-11’in en solundaki beyaz tuş tam olarak Fa3 (F3)’tür. Fa3 – Sol3 – La3 – Si3 – Do4 tuşlarını sol elinle çalmak, iki elle piyano çalmanın ilk ve en keyifli adımıdır.',
      },
    ],
    lightMathNote:
      'Orta Do (C4 = 261.6 Hz) Büyük Portenin tam simetri merkezidir: 7 yarım ses yukarısında Sol Anahtarının referansı G4 (392 Hz), 7 yarım ses aşağısında ise Fa Anahtarının referansı F3 (174.6 Hz) bulunur.',
    howToStudy: [
      'Sol elini klavyenin en solundaki F3–C4 bölgesine yerleştir (5=Fa3, 4=Sol3, 3=La3, 2=Si3, 1=Do4).',
      'Önce sadece sol elinle F3→G3→A3→B3→C4 çıkıp inerek kalın seslerin tok tınısını hisset.',
      'Kütüphanedeki Beyer Op. 101 kitabını açıp iki porteli sayfalarda üst (sağ el) ve alt (sol el) satırları gözünle incele.',
    ],
    commonMistake:
      'Fa anahtarındaki notaları Sol anahtarı gibi okumak! Fa anahtarında her çizgi/boşluk Sol anahtarına göre 2 nota farklıdır; her zaman 4. çizginin Fa3 olduğunu hatırla.',
    sa11Tip:
      'Sol elinle F3–C4 aralığında tek tek bas notalar tutarken sağ elinle C4–C5 aralığında basit melodiler çalarak SA-11’de iki el pratiği yapabilirsin!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Bass Clef & Grand Staff (s. 58–62)',
    conceptCheck: [
      {
        q: 'Fa (Bas) Anahtarı (𝄢) portede hangi çizgiyi Fa3 (F3) olarak sabitler?',
        options: ['Alttan 4. çizgiyi (iki noktanın arası)', 'Alttan 2. çizgiyi', 'En alttaki 1. çizgiyi'],
        correctIdx: 0,
        explanation:
          'Fa anahtarının iki noktası alttan 4. çizgiyi çevreler ve o çizgiyi F3 (Fa3) olarak tanımlar.',
      },
      {
        q: 'Büyük Portede Sol Anahtarı ile Fa Anahtarını birbirine bağlayan köprü nota hangisidir?',
        options: ['İnce Sol (G5)', 'Orta Do (C4)', 'Kalın Fa (F3)'],
        correctIdx: 1,
        explanation:
          'Orta Do (C4), Sol anahtarının alt 1. ek çizgisi ve Fa anahtarının üst 1. ek çizgisidir.',
      },
    ],
  },

  'read-12-minor-scales': {
    analogy:
      'Majör gam güneşli bir sabah yürüyüşü gibiyse, Minör gam yağmurlu bir akşamüstü pencereden dışarı izlemek gibidir. İkisi de aynı beyaz tuşları kullanabilir ama sadece başlangıç (merkez) notasını Do’dan La’ya kaydırdığında tüm duygusu değişir!',
    lessonSections: [
      {
        heading: '1. Doğal Minör Gam: Hiç Siyah Tuşa Basmadan Hüzünlü Tını',
        body: 'Do’dan başlayıp tüm beyaz tuşları çaldığında neşeli Do Majör çıkıyordu. Şimdi hiçbir şeyi değiştirmeden sadece La’dan başlayıp bir sonraki La’ya kadar beyaz tuşlarla çık (La–Si–Do–Re–Mi–Fa–Sol–La). Duyduğun o derin, hüzünlü ve sinematik ses "Doğal La Minör" gamıdır! Do Majör ile aynı notaları paylaştığı için La Minör’e Do Majör’ün "İlgili Minörü" denir.',
      },
      {
        heading: '2. Armonik Minör: Klasik ve Doğu Müziğinin Dramatik Rengi',
        body: 'Doğal La Minör’de 7. nota olan Sol yerine hemen sağındaki siyah tuş Sol♯ (G♯)’e basarsan, ses bir anda inanılmaz dramatik, gizemli ve klasik/oryantal bir renge bürünür! Buna "Armonik Minör" denir; çünkü Sol♯ sesi kulağı mıknatıs gibi tekrar La’ya (evine) çeker.',
      },
      {
        heading: '3. Melodik Minör: Pürüzsüz Melodiler İçin',
        body: 'Bazen Armonik Minör’deki Fa → Sol♯ atlaması şarkı söylerken biraz sert gelir. Besteciler bunu yumuşatmak için çıkarken hem 6. (Fa♯) hem 7. (Sol♯) notayı yarım ses yükseltir, inerken ise tekrar doğal minöre (Sol–Fa) dönerler. Buna "Melodik Minör" denir.',
      },
    ],
    lightMathNote:
      'Doğal Minör [2, 1, 2, 2, 1, 2, 2], Majör gamın [2, 2, 1, 2, 2, 2, 1] 6. dereceden döngüsel kaydırılmış halidir. Armonik Minördeki 3 yarım seslik (Fa–Sol♯) adım karakteristik gerilimi yaratır.',
    howToStudy: [
      'Önce Do4→Do5 (Majör), hemen ardından La4→La5 (Doğal Minör) çalıp duygusal farkı kulağınla kıyasla.',
      'Şimdi La Minör çıkarken Sol yerine Sol♯ (siyah tuş) basarak Armonik Minör’ün etkileyici rengini duy.',
      'Aşağıdaki uygulamada Doğal La Minör ve Armonik bitişi (Sol♯ → La) sırayla çal.',
    ],
    commonMistake:
      'Minör gamı sadece "siyah tuşlu gam" sanmak! La Minör tamamen beyaz tuşlardan oluşur; bir gamı minör yapan şey siyah tuş sayısı değil, başlangıç notasına göre yarım seslerin yeridir (2–3 ve 5–6 arası yarım ses!).',
    sa11Tip:
      'SA-11’de 23 (Flute) veya 30 (Strings) tonunu seçip Armonik La Minör çalarsan film müziği gibi çok etkileyici bir tını alırsın!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 7 & 16 · Minor Scales & Variants (s. 79, 196)',
    conceptCheck: [
      {
        q: 'Hiç siyah tuşa basmadan sadece beyaz tuşlarla çalınan Doğal Minör gam hangisidir?',
        options: ['Do Minör', 'Sol Minör', 'La Minör'],
        correctIdx: 2,
        explanation: 'La–Si–Do–Re–Mi–Fa–Sol–La dizisi hiç siyah tuş olmadan Doğal La Minör gamını verir.',
      },
      {
        q: 'Doğal La Minör’ü "Armonik La Minör" yapmak için hangi nota yarım ses tizleştirilir?',
        options: ['7. derece olan Sol → Sol♯', '2. derece olan Si → Do', '4. derece olan Re → Re♯'],
        correctIdx: 0,
        explanation:
          'Armonik minörde 7. derece yarım ses tizleştirilerek güçlü bir yeden ses (Sol♯ → La) oluşturulur.',
      },
    ],
  },

  'read-13-circle-fifths': {
    analogy:
      'Beşliler Çemberi, müziğin 12 saatlik duvar saatidir! Saat 12’de hiç işaretsiz Do Majör durur. Saat yönünde her 1 saat ilerlediğinde 1 diyez eklenir (Sol, Re, La...), saat yönünün tersine her 1 saat gittiğinde 1 bemol eklenir (Fa, Si♭, Mi♭...).',
    lessonSections: [
      {
        heading: '1. Ton Donanımı (Key Signature) Neden Var?',
        body: 'Örneğin Sol Majör tonunda bir şarkıda neredeyse bütün Fa notaları Fa♯ çalınır. Her Fa’nın önüne yüzlerce kez ♯ yazmak yerine, besteci en başa (Sol anahtarının hemen yanına) tek bir Fa♯ koyar. Bu bize "Şarkı boyunca tüm Fa’ları Fa♯ çal, tonumuz Sol Majör!" der.',
      },
      {
        heading: '2. Diyez ve Bemollerin Değişmeyen Sırası',
        body: 'Donanıma gelen diyezler ve bemoller asla rastgele gelmez, hep sabit bir sırayı izler:\n• Diyez sırası: Fa – Do – Sol – Re – La – Mi – Si\n• Bemol sırası (tam tersi!): Si – Mi – La – Re – Sol – Do – Fa.\nPratik kural: Donanımdaki EN SON diyezin bir nota yukarısı sana o şarkının majör tonunu anında söyler! (Ör. tek diyez Fa♯ → bir üstü Sol Majör!)',
      },
      {
        heading: '3. Beşliler Çemberi Bestecilerin Pusulasıdır',
        body: 'Çemberde yan yana duran tonlar (ör. C’nin sol komşusu F ve sağ komşusu G) birbirine en yakın akrabalardır. Bir şarkıda hangi akorların birbiriyle harika uyuşacağını bu çemberden tek bakışta görebilirsin!',
      },
    ],
    lightMathNote:
      '7 ile 12 aralarında asal olduğu için 12 notalık sistemde (ℤ₁₂) sürekli +7 yarım ses (Tam Beşli) ekleyerek 12 adımda tüm 12 tonu hiç tekrar etmeden dolaşıp başa dönersin.',
    howToStudy: [
      'Aşağıdaki "Meraklısına" panelini aç ve interaktif Beşliler Çemberi saatinde C, G, D ve F tonlarına tıklayıp komşularını incele.',
      'Önce Do Majör (0 işaret), sonra Sol Majör (Fa yerine Fa♯!) çalıp iki tonun aynı parlak majör yapıyı koruduğunu duy.',
      'Diyez sırasını (Fa–Do–Sol–Re–La–Mi–Si) birkaç kez yüksek sesle tekrarla.',
    ],
    commonMistake:
      'Donanımdaki ♯ işaretini sadece o çizgideki tek bir Fa için geçerli sanmak! Donanım, klavyedeki tüm oktavlardaki Fa notalarını etkiler.',
    sa11Tip:
      'Başlangıçta en çok karşılaşacağın 4 ton: C (işaretsiz), G (1♯: Fa♯), F (1♭: Si♭) ve D (2♯: Fa♯, Do♯). Bunları tanıdığında şarkıların %80’ini çözersin!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 8–10 · Key Signatures & Circle of Fifths (s. 81–104)',
    conceptCheck: [
      {
        q: 'Bir notanın başında sadece 1 adet Diyez (Fa♯) varsa şarkının majör tonu hangisidir?',
        options: ['Do Majör', 'Sol Majör', 'Fa Majör'],
        correctIdx: 1,
        explanation:
          'Son diyezin (Fa♯) yarım ses üstü Sol’dür → 1 diyez = Sol Majör (ve ilgili minörü Mi Minör).',
      },
      {
        q: 'Beşliler Çemberinde saat yönünde her adım kaç yarım ses (hangi aralık) ilerler?',
        options: ['Oktav (+12 yarım ses)', '2’li (+2 yarım ses)', 'Tam Beşli (+7 yarım ses)'],
        correctIdx: 2,
        explanation: 'Saat yönünde her adım Tam Beşli (C → G → D → A → E...) ilerler ve 1 diyez ekler.',
      },
    ],
  },

  'read-14-triads': {
    analogy:
      'Melodi bir resmin kalem çizgisiyse, akorlar o resmi boyayan renklerdir! Klavyede tek bir tuş yerine uyumlu 3 tuşa birden bastığında bir anda tek kişilik orkestra gibi zengin bir ses elde edersin.',
    lessonSections: [
      {
        heading: '1. Üçlü Akor (Triad) Nasıl Kurulur?',
        body: 'En temel akor türü 3 notadan oluşur ve klavyede "bir bas, bir atla, bir bas, bir atla, bir bas" mantığıyla kurulur! Örneğin Do’dan başla: Do (bas) – Re (atla) – Mi (bas) – Fa (atla) – Sol (bas). İşte elinde dünyanın en ünlü akoru: Do Majör (C)!',
      },
      {
        heading: '2. Majör ve Minör Akor Arasındaki Tek Tuşluk Sihir',
        body: 'Do Majör akoruna (Do – Mi – Sol) bas ve neşeli, parlak rengini dinle. Şimdi sadece ortadaki Mi parmağını 1 yarım ses sola, siyah tuşa (Mi♭) kaydır: Do – Mi♭ – Sol! Tek bir parmağın 1 tuş sola kaymasıyla o neşeli akor bir anda hüzünlü ve duygusal "Do Minör (Cm)" akoruna dönüşür!',
      },
      {
        heading: '3. Akor Çevrimleri ve Arpej (Kırık Akor)',
        body: 'Bir akorun 3 notasını aynı anda basabileceğin gibi sırayla tek tek de çalabilirsin — buna "Arpej" denir ve çok zarif duyulur. Ayrıca Do–Mi–Sol yerine Mi–Sol–Do (1. çevrim) basarak elini klavyede zıplatmadan akorlar arasında pürüzsüzce gezebilirsin.',
      },
    ],
    lightMathNote:
      'Kök notayı 0 kabul edersek 4 temel üçlü akor: Majör [0, 4, 7], Minör [0, 3, 7], Eksik (dim) [0, 3, 6] ve Artık (aug) [0, 4, 8] yarım ses kalıplarına sahiptir.',
    howToStudy: [
      'Sağ elinde 1(Do) – 3(Mi) – 5(Sol) parmaklarıyla Do Majör akorunu önce tek tek (arpej), sonra aynı anda bas.',
      'Ortadaki 3. parmağı Mi♭ (siyah tuş) yaparak Do Minör’ü duy; C ve Cm arasındaki duygu değişimini hisset.',
      'Aynı 1-3-5 şeklini La (La–Do–Mi = Am) ve Sol (Sol–Si–Re = G) üzerine kaydırıp arpejle.',
    ],
    commonMistake:
      'Akor basarken 1-2-3 gibi yan yana sıkışık parmaklar kullanmak. Üçlü akorların doğal ve rahat parmak düzeni her zaman 1 – 3 – 5’tir.',
    sa11Tip:
      'Casio SA-11 4 ses polifonilidir (aynı anda 4 tuşa kadar basabilirsin); yani hem 3 sesli üçlü akorları hem 4 sesli yedili akorları rahatlıkla aynı anda tınlatabilirsin!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 13 · Triads & Inversions (s. 134–148)',
    conceptCheck: [
      {
        q: 'Do Majör akorunu (Do – Mi – Sol) "Do Minör" akoruna dönüştürmek için ne yaparsın?',
        options: [
          'Ortadaki Mi notasını yarım ses sola (Mi♭) kaydırırsın',
          'En üstteki Sol notasını La yaparsın',
          'En alttaki Do notasını Re yaparsın',
        ],
        correctIdx: 0,
        explanation:
          'Majör [0,4,7] ile Minör [0,3,7] arasındaki tek fark ortadaki 3’lünün yarım ses pesleşmesidir.',
      },
      {
        q: 'Bir akorun notalarını aynı anda değil de sırayla tek tek çalmaya ne ad verilir?',
        options: ['Staccato', 'Arpej (Kırık Akor)', 'Tempo'],
        correctIdx: 1,
        explanation: 'Akor seslerinin ardışık (kırık) olarak çalınmasına Arpej denir.',
      },
    ],
  },

  'read-15-harmony': {
    analogy:
      'Bir şarkıdaki akorlar bir yolculuk hikayesi gibidir: Tonik (I) = Evde huzurla oturmak, Subdominant (IV) = Evden çıkıp maceraya atılmak, Dominant (V / V7) = Eve dönme özlemi ve gerilimi, ve tekrar Tonik (I) = Kapıyı açıp eve kavuşmak!',
    lessonSections: [
      {
        heading: '1. Akorlar Neden Belirli Bir Sırayla Gider? (3 Temel Görev)',
        body: 'Do Majör tonunda her akorun duygusal bir görevi vardır:\n• I (Do Majör — Tonik): Şarkının evidir, burada durduğunda "bitti" hissi alırsın.\n• IV (Fa Majör — Subdominant): Evden uzaklaşır, müziğe genişlik ve hareket katar.\n• V (Sol Majör veya G7 — Dominant): En güçlü gerilimdir! Sol7 çalıp durursan kulağın rahatsız olur ve "lütfen Do’ya dön!" diye bekler.',
      },
      {
        heading: '2. Kadans: Müziğin Nokta ve Virgülleri',
        body: 'Cümle sonundaki akor kapanışlarına "Kadans" denir. V → I (Sol → Do) geçişi kesin bir nokta (Tam Kadans), IV → I (Fa → Do) geçişi yumuşak bir kapanış ("Amin" / Plagal Kadans), V üzerinde beklemek ise soru işareti gibidir (Yarım Kadans).',
      },
      {
        heading: '3. Yüzlerce Hit Şarkının Sırrı: I – V – vi – IV',
        body: 'Do Majör’de sırasıyla C (Do) → G (Sol) → Am (La Minör) → F (Fa) akorlarını çaldığında tanıdık bir sihir duyacaksın! Dünyadaki yüzlerce ünlü pop, rock ve film müziği tam olarak bu 4 akorluk döngünün üzerine kurulmuştur.',
      },
    ],
    lightMathNote:
      'Dominant 7 (G7: G–B–D–F) akorundaki Si ile Fa arasındaki 6 yarım seslik "Triton" aralığı yüksek akustik gerilim üretir ve en kısa yarım ses yollarıyla (Si→Do, Fa→Mi) Do Majör’e çözülür.',
    howToStudy: [
      'Aşağıdaki uygulamada C (Ev) → F (Yolculuk) → G (Gerilim) → C5 (Eve Dönüş) dizisini çal ve her akordaki duygu değişimini dinle.',
      'Sol Majör (G–B–D) veya G7 (G–B–D–F) çaldıktan sonra 2 saniye bekle: kulağının Do Majör’ü nasıl aradığını fark et!',
      'Kendi başına C – G – Am – F (4 akor döngüsü) çalıp üzerine basit bir melodi mırıldanmayı dene.',
    ],
    commonMistake:
      'Akorları sadece ezberlenecek harfler gibi görmek. Her akoru "Ev (I) – Hareket (IV) – Gerilim (V)" hissiyle dinlediğinde kendi bestelerini bile yapabilirsin!',
    sa11Tip:
      'SA-11’in Music Maker sekmesinde bu 4 akorun (C – G – Am – F) notalarını sırayla dizip üstüne ritim açarak kendi ilk şarkını üretebilirsin!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 18–22 · Seventh Chords, Cadences & Function (s. 210–279)',
    conceptCheck: [
      {
        q: 'Fonksiyonel armonide kulağa en yüksek gerilimi verip "eve (I) dönmek isteyen" akor hangisidir?',
        options: ['Tonik (I)', 'Oktav', 'Dominant (V / V7)'],
        correctIdx: 2,
        explanation:
          'Dominant (V veya V7) en güçlü gerilim akorudur ve kulağı doğrudan Tonik (I) akoruna çeker.',
      },
      {
        q: 'V → I (Do Majör’de Sol → Do) akor geçişi müzikte ne olarak adlandırılır?',
        options: ['Tam Kadans (kesin kapanış)', 'Bona', 'Arpej'],
        correctIdx: 0,
        explanation: 'Dominant’tan Toniğe (V → I) çözülüm müziğin en güçlü bitişi olan Tam Kadanstır.',
      },
    ],
  },

  'read-16-expression-form': {
    analogy:
      'Doğru notalara basmak bir şiiri dümdüz, tek sesle okumak gibidir. Dinamikler (fısıltıdan coşkuya) ve artikülasyon (bağlı veya kesik) ise o şiiri ruhla okumaktır!',
    lessonSections: [
      {
        heading: '1. Legato, Staccato ve Bağ Farkı (Tie vs. Slur)',
        body: 'Notaların üstünde kavisli bir çizgi gördüğünde iki farklı anlama gelir:\n• Uzatma Bağı (Tie): AYNI iki notayı birleştirir — 2. notaya tekrar basma, ilk notayı ikisinin toplam süresi kadar kesintisiz tut!\n• İfade Bağı (Slur / Legato): FARKLI notaları birleştirir — notaları birbirine su gibi bağlı çal.\n• Staccato (Noktalı): Nota başının üstünde/altında küçük nokta vardır; kısa ve zıplayarak çal. Fermata (𝄐) ise notayı müziksel zevkinle biraz uzat demektir.',
      },
      {
        heading: '2. Dinamikler (pp → ff) ve Nefes Alan Cümleler',
        body: 'Ses yüksekliği nefes alır: p (hafif), mf (orta), f (güçlü), "<" (Crescendo: giderek güçlen), ">" (Decrescendo: giderek yumuşa). Bir melodiyi çalarken cümlenin ortasına doğru hafifçe güçlenip sonuna doğru yumuşamak müziğe hemen canlılık katar.',
      },
      {
        heading: '3. Aynı Melodide Duygu Değişimi',
        body: 'Aynı 5 notayı yavaş + p + legato çaldığında hüzünlü bir ninniye, hızlı + f + staccato çaldığında ise neşeli bir dansa dönüşür. Gerçek müzikal ifade, nota doğruluğunun üstüne bu rengi ekleyebilmektir.',
      },
    ],
    lightMathNote:
      'Dinamikler ses dalgasının genliğine (desibel), artikülasyon ise notanın zarf süresine (staccato ≈ %40–50 görev döngüsü, legato ≈ %100) karşılık gelir.',
    howToStudy: [
      'Aşağıdaki 9 notalık cümleyi önce baştan sona "Legato" (birbirine bağlı ve yumuşak) çal.',
      'Aynı cümleyi bir kez de "Staccato" (kısa, kesik ve neşeli) çalıp karakterinin nasıl tamamen değiştiğini duy!',
      'Son tekrarda çıkışta Crescendo (<) yaparak güçlen, inişte Decrescendo (>) yaparak yumuşa (SA-11 tuşları hız duyarlı olmadığından bunu hayalinde veya VOLUME −/+ tuşlarıyla dene).',
    ],
    commonMistake:
      'Uzatma Bağı (Tie) ile İfade Bağını (Slur) karıştırmak! Kavis AYNI iki notayı bağlıyorsa 2. notaya tekrar basılmaz (süre eklenir); FARKLI notaları bağlıyorsa sadece akıcı (legato) çalınır.',
    sa11Tip:
      'SA-11 tuşları hız duyarlı olmasa bile legato (bir tuşu bırakırken diğerine basma) ile staccato (tuşa dokunup hemen çekme) farkını anında duyabilirsin!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 2 & 22 · Dynamics, Articulation & Ties (s. 18)',
    conceptCheck: [
      {
        q: 'Aynı perdedeki iki yan yana notayı (ör. Do4 – Do4) kavisli çizgiyle birleştiren "Uzatma Bağı (Tie)" ne anlama gelir?',
        options: [
          'İki notayı da çok kısa (staccato) kesmek',
          'İkinci notaya tekrar basmadan ilk notayı ikisinin toplam süresi kadar kesintisiz tutmak',
          'Notayı bir oktav tizden çalmak',
        ],
        correctIdx: 1,
        explanation:
          'Tie (Uzatma Bağı) aynı iki notanın süresini toplar; Slur (İfade Bağı) ise farklı notaları legato bağlar.',
      },
      {
        q: 'Nota başının hemen üstünde veya altında küçük bir nokta (Staccato) varsa nasıl çalınır?',
        options: [
          'Normalden iki kat uzun tutularak',
          'Bir yarım ses tizleştirilerek',
          'Kısa, kesik ve zıplayarak',
        ],
        correctIdx: 2,
        explanation: 'Staccato notanın süresini kısaltarak canlı ve zıplayan bir artikülasyon verir.',
      },
    ],
  },

  'read-16b-repeats-form': {
    analogy:
      'Nota yol işaretleri (||: :||, D.C., Coda) bir otoyolun kavşak tabelaları gibidir; şarkı formu (A–B–A) ise bir binanın oda planıdır!',
    lessonSections: [
      {
        heading: '1. Tekrar İşareti (||: … :||), 1./2. Dolap, D.C. ve Coda',
        body: 'Gerçek bir piyano notasını açtığında sayfalarca tekrar yazmak yerine kısa yön işaretleri görürsün:\n• Tekrar (||: … :||) ve 1./2. Dolap: Bölümü bir kez daha çal, 2. turda 1. dolabı atlayıp 2. dolaba geç!\n• D.C. al Fine = En başa dön, "Fine"da bitir.\n• D.S. al Coda = Segno (𝄋) işaretine dön, "To Coda"ya gelince "⊕" bitiş bölümüne atla!',
      },
      {
        heading: '2. Müzikal Form: Şarkılar Nasıl İnşa Edilir?',
        body: 'İyi bir şarkı ne tamamen tekrardan (sıkıcı) ne de tamamen yenilikten (dağınık) oluşur. En klasik mimari A – B – A (Üçlü Form) yapısıdır: önce ana tema (A) duyulur, sonra kontrast bir orta bölüm (B) gelir, ardından eve dönüş hissiyle tekrar (A) çalınır. Pop şarkılarda ise bunu Kıta (Verse) – Nakarat (Chorus) – Köprü (Bridge) olarak duyarız.',
      },
      {
        heading: '3. Gerçek Notada Hızlı Okuma Alışkanlığı',
        body: 'Yeni bir parçaya başlamadan önce 10 saniye boyunca gözünle sayfadaki tekrar çizgilerini (||: :||), 1./2. dolapları ve "Fine" veya "Coda" işaretlerini taramak çalarken hiç kaybolmamanı sağlar.',
      },
    ],
    lightMathNote:
      'Müzikal form simetri ve kontrast dengesidir: A–B–A palindromik simetriye, tekrar işaretleri (||: :||, D.C., D.S.) ise yazılı notasyonda döngü (loop/goto) mantığına karşılık gelir.',
    howToStudy: [
      'Aşağıdaki A–B–A melodisini çalarken ilk 3 notanın (A), ortadaki 4 notanın (B) ve son 4 notanın (A’) farkını kulağınla ayır.',
      'Kütüphanedeki Beyer Op. 101’den bir etüt aç ve sayfadaki tekrar işaretlerini (||: :||) ve dolapları gözünle işaretle.',
      'Sevdiğin bir pop şarkısını dinlerken "Kıta – Nakarat – Köprü" geçişlerini say.',
    ],
    commonMistake:
      '1. ve 2. dolap işaretinde ikinci turda da 1. dolabı çalmak! İkinci turda 1. dolap tamamen atlanır ve doğrudan 2. dolaba geçilir.',
    sa11Tip:
      'Tebrikler! Aşama 1–5 (Temel Müzik Sertifikası bölümü) tamamlandı! Şimdi Aşama 6–8 ile ileri ritim, aksak usuller, çevrimler, modlar, caz/kontrpuan ve kendi bitirme bestene geçebilirsin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Part IV · Repeats, Cadences & Musical Form (s. 270)',
    conceptCheck: [
      {
        q: 'Bir notanın sonunda "D.C. al Fine" (Da Capo al Fine) yazıyorsa müzisyen ne yapar?',
        options: [
          'Parçanın en başına döner ve "Fine" yazan yerde bitirir',
          'Parçayı hemen orada yarıda keser',
          'Sadece son ölçüyü 10 kez tekrarlar',
        ],
        correctIdx: 0,
        explanation:
          'Da Capo = "Baştan"; D.C. al Fine en başa dönüp Fine (Son) işaretine kadar çal demektir.',
      },
      {
        q: 'Üçlü Form (A–B–A) yapısında "B" bölümünün temel görevi nedir?',
        options: [
          'A bölümünü birebir kopyalamak',
          'Ana temaya (A) kontrast oluşturup eve dönüş (tekrar A) hissini güçlendirmek',
          'Parçanın tonunu mutlaka değiştirmek',
        ],
        correctIdx: 1,
        explanation: 'B bölümü kontrast yaratarak A’nın dönüşünü taze ve doyurucu hale getirir.',
      },
    ],
  },

  // === AŞAMA 6: İLERİ RİTİM, AKOR ÇEVRİMLERİ, MODLAR & YEDİLİ ARMONİ ===
  'read-17-meters-syncopation': {
    analogy:
      'Ölçü birimi, müziğin yürüyüş adımıdır: 2/4 asker yürüyüşüdür (SOL–sağ), 3/4 dönen bir valstir (BİR–iki–üç), 6/8 ise beşik/salıncak sallanmasıdır (BİR-2-3 · DÖRT-5-6).',
    lessonSections: [
      {
        heading: '1. Basit Ölçüler: 2/4, 3/4 ve 4/4',
        body: 'Portenin en başındaki kesir gibi görünen iki sayıya "Ölçü Birimi" denir. Üstteki sayı her kutuda kaç vuruş olduğunu söyler: 2/4 marş gibi canlı yürür, 3/4 vals gibi üçlü döner ("BİR–iki–üç"), 4/4 ise pop ve rock müziğin standart nabzıdır. Her bir vuruş doğal olarak ikiye bölünür ("bir-ve, iki-ve").',
      },
      {
        heading: '2. Bileşik Ölçü: 6/8 Salınımı',
        body: '6/8’i 6 ayrı küçük vuruş yerine iki büyük üçlü dalga gibi hissederiz: "BİR-iki-üç · DÖRT-beş-altı". Romantik baladlarda, ninnilerde ve birçok film müziğinde (ör. Karayip Korsanları) bu akıcı 6/8 salınım vardır.',
      },
      {
        heading: '3. 3/4 ile 6/8 Farkını Kulağınla Ayırt Et',
        body: 'İkisinde de ölçü başına 6 sekizlik vardır ama vurgular tamamen farklıdır: 3/4’te "BİR-ve, İKİ-ve, ÜÇ-ve" (3 küçük adım), 6/8’de ise "BİR-2-3, DÖRT-5-6" (2 geniş salınım) duyulur.',
      },
    ],
    lightMathNote:
      '3/4 = 3×2 (üç ikili) ve 6/8 = 2×3 (iki üçlü) aynı toplam 6 sekizliği içerir ama gruplama simetrileri zıttır.',
    howToStudy: [
      'Ayağınla önce "BİR–iki–üç" (3/4 vals), hemen ardından "BİR-2-3 · DÖRT-5-6" (6/8 salınım) sayarak iki hissi kıyasla.',
      'Aşağıdaki Ders-İçi Ritim Pratiği’nde 3/4 Vals ve 6/8 Salınım kalıplarını sırayla vur.',
      '6/8 portedeki akıcı salınım melodisini 1. ve 4. sekizlikleri hafifçe vurgulayarak çal.',
    ],
    commonMistake:
      '3/4 ve 6/8’i aynı sanmak. 3/4’te 3 ana vuruş vardır ("BİR-iki-üç"), 6/8’te ise 2 büyük üçlü salınım ("BİR-2-3 · DÖRT-5-6") hissedilir.',
    sa11Tip:
      'SA-11 klavyesindeki WALTZ (3/4) ritmiyle MARCH (2/4) veya ROCK (4/4) ritmini art arda açıp farkı kulağınla hemen kıyaslayabilirsin!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 3 · Simple & Compound Meter (s. 24–40)',
    conceptCheck: [
      {
        q: 'Vals müziğinin dönen "BİR–iki–üç, BİR–iki–üç" hissi hangi ölçü birimiyle yazılır?',
        options: ['2/4', '4/4', '3/4'],
        correctIdx: 2,
        explanation:
          '3/4 ölçüsünde her ölçüde 3 dörtlük vuruş vardır ve ilk vuruş vurgulu, diğer ikisi hafiftir (Vals).',
      },
      {
        q: '6/8 bileşik ölçüsü kulağa nasıl gruplanarak duyulur?',
        options: [
          'İki büyük üçlü salınım halinde (1-2-3 · 4-5-6)',
          'Dört eşit dörtlük halinde',
          'Yalnızca tek uzun vuruş halinde',
        ],
        correctIdx: 0,
        explanation:
          '6/8 ölçüsünde vurgu 1. ve 4. sekizliktedir; bu da iki büyük üçlü dalga (2×3) hissi yaratır.',
      },
    ],
  },

  'read-17b-aksak-syncopation': {
    analogy:
      'Simetrik ölçüler düz yürüyüşse, 7/8 ve 9/8 Anadolu aksak usulleri son adımda neşeyle uzayan bir halk oyunu adımıdır; senkop ise yürürken dans figürü gibi beklenmedik anda hafifçe zıplamaktır.',
    lessonSections: [
      {
        heading: '1. Anadolu Aksak Usulleri: 7/8 ve 9/8',
        body: 'Türk halk ve sanat müziğinin kalbindeki Aksak (asimetrik) ritimler 2’li ve 3’lü adımları birleştirir:\n• 7/8 (Horon / Türküler): "bir-iki · bir-iki · bir-iki-üç" (2+2+3 = kısa–kısa–uzun).\n• 9/8 (Zeybek / Roman): "bir-iki · bir-iki · bir-iki · bir-iki-üç" (2+2+2+3 = üç kısa + bir uzun)!',
      },
      {
        heading: '2. Üçleme (Triplet) ve Senkop (Groove Sırrı)',
        body: 'Normalde 1 vuruşa 2 sekizlik sığarken içine 3 eşit nota sıkıştırırsan "Üçleme" olur. Vurguyu her zamanki güçlü "1" veya "3" yerine aradaki zayıf "ve" anına kaydırdığında ise "Senkop" doğar. Modern pop, funk ve caz parçalarını yerimizde duramadan dinlememizin sırrı senkoptur.',
      },
      {
        heading: '3. Aksak ve Senkop Çalışma Tekniği',
        body: 'Önce klavyeye dokunmadan yüksek sesle "kısa–kısa–uzun" (7/8) veya "1 · 2-VE · 3-VE · 4" (senkop) diye sayıp elinle dizine vur. Ritim bedene oturduğunda tuşlara aktarmak çok kolaylaşır.',
      },
    ],
    lightMathNote:
      '7/8 (2+2+3) ve 9/8 (2+2+2+3) asimetrik tamsayı bölünmeleridir — son gruptaki +1 sekizlik uzama aksak salınımın matematiksel kaynağıdır.',
    howToStudy: [
      'Ellerinle "1-2 · 1-2 · 1-2-3" (7/8) ve "1-2 · 1-2 · 1-2 · 1-2-3" (9/8) vurup Anadolu aksak ritmini bedeninde hisset!',
      'Aşağıdaki Ders-İçi Ritim Pratiği’nde önce 4/4 Senkop, sonra 7/8 ve 9/8 Aksak kalıplarını seçip Boşluk tuşuyla zamanlamanı ölç.',
      'Portedeki noktalı ve senkoplu melodiyi metronom eşliğinde çal.',
    ],
    commonMistake:
      'Aksak usuldeki son "3"lü grubu acele edip 2 gibi kısaltmak! Son adımın 3 sekizlik (uzun) olduğunu sayarak belirginleştir.',
    sa11Tip:
      '7/8 ve 9/8 kalıplarını düşük tempoda (72–80 BPM) "kısa–kısa–uzun" diye sesli söyleyerek çalışmak ritmi dakikalar içinde oturtur.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 4 · Triplets, Syncopation & Asymmetric Meter (s. 42–55)',
    conceptCheck: [
      {
        q: '7/8 Anadolu aksak usulünün en yaygın gruplaması hangisidir?',
        options: ['4 + 4', '2 + 2 + 3 (kısa–kısa–uzun)', '3 + 3'],
        correctIdx: 1,
        explanation: '7/8 aksak usulü iki kısa (2+2) ve bir uzun (3) adımdan oluşur.',
      },
      {
        q: 'Müzikte "Senkop" ne demektir?',
        options: [
          'Her ölçüyü yalnızca eşit dörtlüklerle çalmak',
          'Tüm notaları sadece kalın tuşlarda çalmak',
          'Vurguyu beklenen güçlü vuruş yerine aradaki zayıf vuruşa kaydırmak',
        ],
        correctIdx: 2,
        explanation:
          'Senkop, aksanı zayıf vuruşa taşıyarak ritme enerjik bir sürpriz ve akıcılık (groove) kazandırır.',
      },
    ],
  },

  'read-18-chord-inversions': {
    analogy:
      'Bir odadaki 3 koltuğu (Do, Mi, Sol) yerlerini değiştirip farklı sırayla dizsen de odada hâlâ aynı 3 koltuk vardır! Akor çevrimi de aynı 3 notayı farklı sırayla basıp elini klavyede boşuna zıplatmaktan kurtulmaktır.',
    lessonSections: [
      {
        heading: '1. Kök Durum, 1. Çevrim ve 2. Çevrim',
        body: 'Do Majör akoru her zaman Do–Mi–Sol notalarından oluşur. En altta Do varsa "Kök Durum" (Do–Mi–Sol), Do’yu bir oktav yukarı alıp en alta Mi koyarsan "1. Çevrim" (Mi–Sol–Do, yazımı: C/E), en alta Sol koyarsan "2. Çevrim" (Sol–Do–Mi, yazımı: C/G) olur. Üçü de hâlâ Do Majör akorudur!',
      },
      {
        heading: '2. Elini Zıplatmadan Pürüzsüz Geçiş (Ses Yönlendirmesi)',
        body: 'Yeni başlayanlar C (Do–Mi–Sol)’den F (Fa–La–Do)’ye geçerken tüm ellerini sağa zıplatır; ses kopar ve hata riski artar. Oysa iki akorda da DO ortak! Başparmağını Do’da sabit tut, diğer iki parmağı sadece 1 beyaz tuş sağa kaydır (Do–Fa–La = F/C). İşte buna "Ses Yönlendirmesi" (Voice Leading) denir.',
      },
      {
        heading: '3. Akor Sembollerindeki "/" (Slash) İşaretini Okumak',
        body: 'Şarkı akorlarında "G/B" veya "F/C" gördüğünde korkma! Soldaki harf akorun adıdır (G = Sol Majör), sağdaki harf ise en kalın/en altta basacağın notadır (B = Si). Yani G/B = Si3 + Re4 + Sol4 demektir.',
      },
    ],
    lightMathNote:
      'Ses yönlendirmesi bir optimizasyon problemidir: iki akor arasındaki toplam yarım ses mesafesini (L₁ normu) minimize eder. C → F kök atlamasında toplam hareket 15 yarım sesken, C → F/C çevriminde yalnızca 3 yarım sestir!',
    howToStudy: [
      'Önce C (Do4–Mi4–Sol4) bas; başparmağını Do4’ten HİÇ kaldırmadan diğer iki parmağı Fa4 ve La4’e kaydırarak F/C’yi duy.',
      'Sonra Do4’ü sadece 1 tuş sola (Si3), Fa4’ü Re4’e ve La4’ü Sol4’e indirerek G/B’ye geç — elinin neredeyse hiç yer değiştirmediğini fark et!',
      'Aşağıda "Akor (Aynı Anda Bas)" modunu açıp C → F/C → G/B → C geçişini akıcı şekilde tamamla.',
    ],
    commonMistake:
      'Akor isimlerinde "F/C" görünce bunu "Fa veya Do akoru" sanmak. Hayır: F akorunu en altta C (Do) notası gelecek şekilde çal demektir.',
    sa11Tip:
      'Casio SA-11’in 32 tuşluk kompakt alanında çevrimler süper güçtür; elini klavyenin ortasında tutup 01 (Elec Piano) veya 30 (Strings) tonuyla çok zengin eşlikler çalabilirsin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 13 & 20 · Triad Inversions & Voice Leading (s. 142)',
    conceptCheck: [
      {
        q: 'Do Majör akoru (Do–Mi–Sol) en altta Mi notası olacak şekilde (Mi–Sol–Do) basılırsa ne ad verilir?',
        options: ['1. Çevrim (C/E)', 'Kök durum', 'Tamamen farklı bir akor'],
        correctIdx: 0,
        explanation: 'Akorun 3’lüsü (Mi) en altta olduğunda buna 1. Çevrim denir ve C/E şeklinde gösterilir.',
      },
      {
        q: 'Pürüzsüz akor geçişi (Voice Leading) için altın kural nedir?',
        options: [
          'Her akorda eli bir oktav sağa zıplatmak',
          'Ortak notaları aynı yerde tutup diğer parmakları en yakın tuşa kaydırmak',
          'Her zaman sadece 2 parmak kullanmak',
        ],
        correctIdx: 1,
        explanation:
          'Ortak sesleri sabit tutup diğer sesleri 1–2 adım kaydırmak hem çalımı kolaylaştırır hem de müziği pürüzsüzleştirir.',
      },
    ],
  },

  'read-19-diatonic-chords': {
    analogy:
      'Bir gamdaki 7 diyatonik akor, aynı renk paletinden seçilmiş 7 boya gibidir: hangisini yan yana getirirsen getir birbiriyle doğal olarak uyumlu bir tablo çıkar.',
    lessonSections: [
      {
        heading: '1. Her Majör Gamdan Doğan 7 Kardeş Akor',
        body: 'Do Majör’ün 7 beyaz tuşunun her birinden "bir atla, bir bas" kuralıyla üçlü akor kurduğunda hiç siyah tuşa basmadan 7 akor çıkar: 1: C (Maj), 2: Dm (min), 3: Em (min), 4: F (Maj), 5: G (Maj), 6: Am (min), 7: Bdim (eksik). Bu büyük-küçük düzeni TÜM majör tonlarda birebir aynıdır!',
      },
      {
        heading: '2. Romen Rakamları Neden Bu Kadar Güçlü?',
        body: 'Büyük Romen rakamları (I, IV, V) Majör akorları, küçük rakamlar (ii, iii, vi) minör akorları, "°" işareti (vii°) ise eksik akoru gösterir. Şarkıyı "C–G–Am–F" yerine "I–V–vi–IV" diye aklında tuttuğunda, aynı şarkıyı 12 farklı tonda anında çalabilirsin.',
      },
      {
        heading: '3. Yüzlerce Hit Şarkının Ortak Formülü: I–V–vi–IV & ii–V–I',
        body: 'C → G → Am → F (I–V–vi–IV) dizisini çaldığında kulağına anında onlarca ünlü pop ve film şarkısı gelecektir! Dm → G → C (ii–V–I) ise caz ve klasik müziğin en temel ve en zarif kadans yürüyüşüdür.',
      },
    ],
    lightMathNote:
      'Diyatonik akor kalitesi (Maj–min–min–Maj–Maj–min–dim) majör gamın asimetrik [2,2,1,2,2,2,1] aralık vektörünün 3’er adımlık alt-kümelerinin (mod 7) doğrudan geometrik sonucudur.',
    howToStudy: [
      'Do Majör’de sadece beyaz tuşlarla I (C), V (G), vi (Am) ve IV (F) akorlarını sırayla basıp o tanıdık pop akışını duy.',
      'Ardından ii (Dm) → V (G) → I (C) üçlüsünü çalıp caz/klasik sıcaklık farkını hisset.',
      'Aşağıdaki "Akor (Aynı Anda Bas)" pratiğinde tüm 5 diyatonik akoru arka arkaya doğru basarak bitir.',
    ],
    commonMistake:
      'Majör bir şarkıda sadece majör akorlar kullanıldığını sanmak. Oysa 2., 3. ve 6. dereceler (ii, iii, vi) doğası gereği minördür ve şarkıya duygusal derinlik katar.',
    sa11Tip:
      'SA-11’de 01 (Elec Piano) veya 36 (Jazz Guitar) tonunu seçip C → G → Am → F akorlarını kendi seçtiğin bir ritimle çalarak ilk şarkı eşliğini hemen üretebilirsin!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 15 & 19 · Diatonic Chords & Roman Numerals (s. 176)',
    conceptCheck: [
      {
        q: 'Herhangi bir Majör gamda hangi dereceler doğal olarak MAJÖR akordur?',
        options: ['ii, iii ve vi', 'Sadece I ve vii°', 'I, IV ve V'],
        correctIdx: 2,
        explanation:
          'Majör gamda 1., 4. ve 5. dereceler (I, IV, V) her zaman Majör; 2., 3. ve 6. dereceler (ii, iii, vi) her zaman minördür.',
      },
      {
        q: 'Do Majör tonunda "I – V – vi – IV" pop akor kalıbı hangi 4 akora karşılık gelir?',
        options: ['C – G – Am – F', 'C – F – G – Dm', 'Am – F – C – Em'],
        correctIdx: 0,
        explanation:
          'Do Majör’de I=C, V=G, vi=Am ve IV=F’dir; bu dörtlü modern müziğin en meşhur akor yürüyüşüdür.',
      },
    ],
  },

  'read-20-seventh-chord-types': {
    analogy:
      'Üçlü akorlar (C, Cm) temel ana renkler gibiyse, 4 sesli yedili akorlar (Cmaj7, C7, Cm7) günbatımı turuncusu, gece mavisi ve lo-fi sıcaklığı gibi ince ara tonlardır.',
    lessonSections: [
      {
        heading: '1. 3 Tuştan 4 Tuşa: Yedili Akor Nasıl Kurulur?',
        body: 'Üçlü bir akorun (1–3–5) en üstüne bir 3’lü daha eklediğinde 7. derece gelir ve 4 sesli Yedili Akor doğar. Casio SA-11’in 4-ses polifonisi tam bu 4 parmaklı akorları temizce çalmak için biçilmiş kaftandır.',
      },
      {
        heading: '2. En Sık Kullanılan 3 Renk: Maj7, Dom7 ve Min7',
        body: '• Cmaj7 (Do–Mi–Sol–Si): Huzurlu, parlak, rüya gibi (lo-fi ve bossa nova).\n• C7 / Dominant 7 (Do–Mi–Sol–Si♭): Sadece Si’yi yarım ses indir! Bir anda blues enerjisi ve "bir sonraki akora git!" gerilimi doğar.\n• Cm7 (Do–Mi♭–Sol–Si♭): Hem 3’lü hem 7’li yarım ses aşağıda; sıcak, yumuşak caz ve R&B duygusu.',
      },
      {
        heading: '3. Gizemli İkili: Yarı-Eksik (Ø7) ve Tam Eksik (°7)',
        body: 'Bm7♭5 (Si–Re–Fa–La) minör şarkılarda gerilimi zarifçe hazırlar. C°7 (Do–Mi♭–Sol♭–La) ise tüm komşu notaları tam 3’er yarım ses uzaklıkta olan kusursuz simetrik bir akordur; film müziklerinde gerilim ve gizem anlarının vazgeçilmezidir.',
      },
    ],
    lightMathNote:
      'Tam eksik 7’li akor (C°7 = [0, 3, 6, 9]) 12-TET çemberini 4 eşit parçaya böler (12 / 4 = 3 yarım ses). Bu yüzden C°7’yi her 3 yarım ses yukarı kaydırdığında aslında yine aynı 4 notanın çevrimini elde edersin!',
    howToStudy: [
      'Önce Cmaj7 (Do–Mi–Sol–Si) bas ve sıcak/rüya gibi sesini dinle; sonra sadece en üstteki Si’yi Si♭’ye indirip C7 gerilimini duy.',
      'Şimdi Mi’yi de Mi♭’ye indirerek Cm7’nin yumuşak caz tınısına geç — sadece birer parmak değişimiyle 3 bambaşka ruh hali!',
      'Aşağıdaki "Akor (Aynı Anda Bas)" modunda 5 temel 4-sesli akorun tamamını basarak tamamla.',
    ],
    commonMistake:
      '"C7" ile "Cmaj7"yi karıştırmak. Müzik yazımında tek başına "7" (C7, G7) her zaman Dominant 7 (küçük 7’li = Si♭) demektir; büyük 7’li (Si) için mutlaka "maj7" yazılır.',
    sa11Tip:
      'SA-11’de 01 (Elec Piano) veya 80 (Vibraphone) tonunu seçip Cmaj7 ve Cm7 akorlarını yavaşça bastığında anında profesyonel bir lo-fi / caz ambiyansı duyarsın!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 18 · Seventh Chords — Quality & Function (s. 210)',
    conceptCheck: [
      {
        q: 'Cmaj7 (Do–Mi–Sol–Si) ile C7 (Do–Mi–Sol–Si♭) arasındaki tek nota farkı nedir?',
        options: [
          'Kök nota değişir',
          'En üstteki 7’li nota Si’den Si♭’ye 1 yarım ses iner',
          '5’li nota Sol’den Fa’ya iner',
        ],
        correctIdx: 1,
        explanation:
          'Cmaj7 büyük 7’li (Si = 11 yarım ses), C7 (Dominant 7) ise küçük 7’li (Si♭ = 10 yarım ses) içerir.',
      },
      {
        q: 'Hangi yedili akor 12 yarım seslik oktavı 3’er yarım seslik 4 eşit parçaya böler?',
        options: ['Majör 7 (Cmaj7)', 'Minör 7 (Cm7)', 'Tam Eksik 7 (C°7)'],
        correctIdx: 2,
        explanation:
          'C°7 [0, 3, 6, 9] tamamen 3’er yarım seslik küçük üçlülerden oluşan simetrik bir akordur.',
      },
    ],
  },

  'read-21-pentatonic-blues': {
    analogy:
      'Pentatonik gam, kenarlarında korkuluk bulunan bir bowling pisti gibidir: topu hangi açıyla atarsan at kanala düşmez! Bu 5 notayla hangi sırayla basarsan bas her zaman kulağa güzel gelen bir melodi çıkar.',
    lessonSections: [
      {
        heading: '1. Neden 7 Yerine 5 Nota? (Pentatonik Sihri)',
        body: 'Do Majör gamındaki 7 notadan birbirine çok sert sürtünen 2 notayı (Fa ve Si — yarım sesli ve tritonlu ikili) çıkardığında geriye 5 saf nota kalır: Do–Re–Mi–Sol–La. Çatışan aralıklar gittiği için doğaçlama (içinden geldiği gibi çalma) inanılmaz kolaylaşır.',
      },
      {
        heading: '2. La Minör Pentatonik ve Siyah Tuş Hilesi',
        body: 'Aynı 5 beyaz tuşu La’dan başlatıp La’da bitirirsen (La–Do–Re–Mi–Sol) rock, pop ve cazın en ünlü solo gamı olan La Minör Pentatonik’i elde edersin! Üstelik klavyedeki sadece 5 siyah tuşa rastgele basmak da otomatik olarak Fa♯ Majör Pentatonik verir.',
      },
      {
        heading: '3. Sihirli 6. Nota: "Blue Note" (Blues Gamı)',
        body: 'La Minör Pentatonik’e (La–Do–Re–Mi–Sol) Re ile Mi arasına giren tek bir siyah tuşu (Re♯ / Mi♭) eklediğinde Blues Gamı doğar! Bu nota ("Blue Note") tek başına bekletilmez; Re’den Mi’ye kayarken bir an dokunulup geçildiğinde büyüleyici bir blues ifadesi verir.',
      },
    ],
    lightMathNote:
      'Pentatonik gam (C–G–D–A–E), Beşliler Çemberi üzerinde art arda gelen 5 komşu notanın (beşli zinciri: 3:2 oranları) tek bir oktava katlanmasıyla oluşur; bu yüzden hiçbir yarım ses veya triton çatışması barındırmaz.',
    howToStudy: [
      'Önce sadece klavyedeki siyah tuşlara (5’li grup) özgürce basarak "yanlış notasız" 30 saniye doğaçlama yap!',
      'Sonra La3–Do4–Re4–Mi4–Sol4–La4 (La Minör Pentatonik) dizisini yukarı-aşağı akıcı çal.',
      'Şimdi aradaki Mi♭4 (♭5 Blue Note / Re♯4) siyah tuşunu ekleyip aşağıdaki La Blues Gamı alıştırmasını ritmik biçimde tamamla.',
    ],
    commonMistake:
      'Blue Note’u (Mi♭4 / ♭5) uzun süre tek başına basıp orada bitirmek. Bu nota en güzel, komşuları olan Re4 veya Mi4’e hızlıca kayarak çözüldüğünde duyulur.',
    sa11Tip:
      'SA-11’de 04 (Jazz Organ) veya 35 (Elec Guitar) tonunu seç, Music Maker’da bir ritim aç ve La Blues gamının 6 tuşuyla kendi ilk canlı solonu at!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 16 · Pentatonic & Blues Scales (s. 192)',
    conceptCheck: [
      {
        q: 'Do Majör gamından hangi 2 nota çıkarıldığında 5 notalık Do Majör Pentatonik elde edilir?',
        options: ['Fa (4.) ve Si (7.)', 'Do ve Sol', 'Re ve Mi'],
        correctIdx: 0,
        explanation:
          '4. derece (Fa) ve 7. derece (Si) çıkarılınca geriye çatışmasız Do–Re–Mi–Sol–La (Majör Pentatonik) kalır.',
      },
      {
        q: 'La Minör Pentatonik (La–Do–Re–Mi–Sol) dizisine hangi "Blue Note" eklenince La Blues Gamı oluşur?',
        options: ['Fa♯', 'Re♯ / Mi♭ (♭5)', 'Si'],
        correctIdx: 1,
        explanation:
          'Re ile Mi arasındaki yarım ses (Re♯ / Mi♭) Blues Gamı’na karakteristik duygusal rengini veren Blue Note’tur.',
      },
    ],
  },

  'read-22-church-modes': {
    analogy:
      'Aynı 7 harfle farklı başlangıç noktalarından başka kelimeler yazmak gibidir: sadece beyaz tuşlara basarak bile "ev" olarak seçtiğin tuşa göre İspanyol Flamenko, caz veya uzay filmi müziği atmosferi kurabilirsin.',
    lessonSections: [
      {
        heading: '1. Mod Nedir? Ev Notasını Değiştirmek!',
        body: 'Beyaz tuşlar Do’dan Do’ya çalınınca mutlu Majör (Ionian), La’dan La’ya çalınınca hüzünlü Minör (Aeolian) duyulur. Peki aynı beyaz tuşları Re’den, Mi’den, Fa’dan veya Sol’den başlatırsan ne olur? Yarım seslerin (Mi–Fa ve Si–Do) merdivendeki sırası değişir ve 7 eşsiz Kilise Modu ortaya çıkar!',
      },
      {
        heading: '2. Film & Dünya Müziklerinin En Ünlü 4 Modu',
        body: '• Dorian (Re→Re beyaz tuşlar): Serin, modern, umutlu minör (caz ve oyun/dizi müzikleri).\n• Phrygian (Mi→Mi beyaz tuşlar): İlk adımda hemen Mi–Fa yarım sesi gelir — Flamenko, Akdeniz ve bizim Kürdi makamı tadı!\n• Lydian (Fa→Fa beyaz tuşlar): 4. adımda Si doğal (artık 4’lü) vardır — rüya gibi, mucizevi sinema hissi (E.T., Star Wars).\n• Mixolydian (Sol→Sol beyaz tuşlar): 7. adımı yarım ses alçak (Fa) olan enerjik rock & Kelt modu.',
      },
      {
        heading: '3. Modları Tek Bakışta Hatırlama Formülü',
        body: 'Her modu sadece tanıdığın Majör veya Minör’den 1 nota değiştirerek de düşünebilirsin: Lydian = Majör ama #4; Mixolydian = Majör ama ♭7; Dorian = Minör ama ♮6; Phrygian = Minör ama ♭2.',
      },
    ],
    lightMathNote:
      '7 diyatonik mod, [2,2,1,2,2,2,1] aralık dizisinin 7 dairesel kaydırmasıdır (cyclic shift). Beşliler çemberindeki parlaklık sırası (Lydian → Ionian → Mixolydian → Dorian → Aeolian → Phrygian → Locrian) her adımda tam 1 notanın yarım ses pesleşmesine karşılık gelir.',
    howToStudy: [
      'Sol elinle (veya kulağında) Mi’yi "ev" gibi düşünerek beyaz tuşlarda Mi→Fa→Sol→La→Sol→Fa→Mi çal — anında Akdeniz/Flamenko rengini duy!',
      'Sonra Fa’yı ev kabul edip Fa→Sol→La→Si→Do çal — Lydian’ın rüya gibi parlaklığını kıyasla.',
      'Aşağıdaki uygulamada Phrygian ve Lydian geçişini art arda çalıp iki zıt atmosferi deneyimle.',
    ],
    commonMistake:
      'Modları sadece beyaz tuşlardan ibaret sanmak. Beyaz tuşlar öğrenmek için en kolay yoldur; aslında her mod (ör. Do Dorian, La Lydian) 12 notanın herhangi birinden kurulabilir.',
    sa11Tip:
      'SA-11’de 23 (Flute) veya 45 (Sitar) tonuyla Phrygian (Mi–Fa–Sol–La–Si) çal, sonra 61 (Fantasy) veya 30 (Strings) tonuyla Lydian (Fa–Sol–La–Si–Do) çal — fark inanılmazdır!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 16 · Diatonic Modes: Ionian – Locrian (s. 198)',
    conceptCheck: [
      {
        q: 'Sadece beyaz tuşlarla Mi’den Mi’ye çalınan ve Mi–Fa yarım adımıyla Flamenko/Kürdi rengi veren mod hangisidir?',
        options: ['Lydian', 'Mixolydian', 'Phrygian'],
        correctIdx: 2,
        explanation:
          'Phrygian modu (Mi→Mi beyaz tuşlar) 1. ve 2. derece arasındaki yarım ses (♭2) sayesinde egzotik Akdeniz/Kürdi tınısı verir.',
      },
      {
        q: 'Sinema müziklerinde sıkça kullanılan, rüya gibi parlak (#4) karaktere sahip mod hangisidir?',
        options: ['Lydian (Fa → Fa)', 'Locrian (Si → Si)', 'Aeolian (La → La)'],
        correctIdx: 0,
        explanation:
          'Lydian modu (Fa→Fa beyaz tuşlar) 4. derecesindeki artık dörtlü (#4) sayesinde hayalperest ve yükselen bir sinematik renk taşır.',
      },
    ],
  },

  // === AŞAMA 7: İLERİ ARMONİ, MODÜLASYON, MATEMATİK & KLAVYE TEKNİĞİ ===
  'read-23-cadences-phrases': {
    analogy:
      'Kadanslar müziğin noktalama işaretleridir: Tam Kadans (V7→I) kesin nokta (.), Yarım Kadans (→V) virgül/soru işareti (?,), Plagal Kadans (IV→I) yumuşak "Amin", Aldatıcı Kadans (V→vi) ise filmdeki beklenmedik ters köşedir (!).',
    lessonSections: [
      {
        heading: '1. Tam Kadans (Nokta) ve Yarım Kadans (Virgül)',
        body: 'Bir müzik cümlesi V7 (G7) → I (C) ile bitiyorsa kulak "hikaye tamamlandı" der; bu Tam Kadans’tır. Cümle V (G) akorunda kalıyorsa havada asılı bir soru gibi duyulur ("devamı gelecek!"); buna da Yarım Kadans denir.',
      },
      {
        heading: '2. Plagal Kadans ("Amin") ve Aldatıcı Kadans (Ters Köşe!)',
        body: 'IV (F) → I (C) geçişi daha yumuşak, dingin ve sıcak bir kapanıştır (Plagal Kadans). En eğlencelisi ise Aldatıcı Kadans’tır (V → vi): G akorunu bastığında kulak %100 C bekler, ama sen birden Am (vi) basarsın! Şarkı bitmek yerine duygusal bir sürprizle yeniden açılır.',
      },
      {
        heading: '3. Soru–Cevap Cümlesi (Müzikal Periyot)',
        body: 'Mozart’tan modern popa kadar çoğu güzel melodi ikiz cümleler kurar: ilk 4 ölçü Yarım Kadans (V) ile soru sorar, sonraki 4 ölçü benzer melodiyle gelip Tam Kadans (V→I) ile kesin cevabı verir.',
      },
    ],
    lightMathNote:
      'Aldatıcı kadansın (G → Am) kulağa "yanlış" değil de "sürpriz" gelmesinin nedeni, beklenen C (Do–Mi–Sol) ile gelen Am (La–Do–Mi) akorlarının 3 notadan 2’sini (Do ve Mi) ortak paylaşmasıdır!',
    howToStudy: [
      'Önce G7 → C (Tam Kadans) çal ve kesin bitiş hissini dinle.',
      'Hemen ardından F → C (Plagal) çal — daha yumuşak, törensel bir kapanış olduğunu fark et.',
      'Son olarak G → Am (Aldatıcı) çal ve kulağının beklediği C yerine Am gelince nasıl şaşırdığını hisset!',
    ],
    commonMistake:
      'Her müzik cümlesini her zaman I (C) akoruyla bitirmek. Ara cümlelerde V (Yarım Kadans) veya vi (Aldatıcı Kadans) kullanmak besteye nefes ve merak katar.',
    sa11Tip:
      'Aşağıdaki "Akor (Aynı Anda Bas)" modunda 3 kadansı (G7→C, F→C, G→Am) 00 (Piano) veya 06 (Pipe Organ) tonuyla art arda çalıp farklarını kulak hafızana kaydet!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 22 & 24 · Cadences, Periods & Phrases (s. 272)',
    conceptCheck: [
      {
        q: 'Do Majör bir parçada G (V) akorundan sonra beklenen C (I) yerine Am (vi) akoruna gidilmesine ne ad verilir?',
        options: ['Tam Kadans', 'Aldatıcı Kadans (Deceptive)', 'Plagal Kadans'],
        correctIdx: 1,
        explanation: 'V → vi (G → Am) geçişi dinleyicinin V → I beklentisini şaşırtan Aldatıcı Kadans’tır.',
      },
      {
        q: 'Yumuşak "Amin" kapanışı olarak da bilinen Plagal Kadans hangi iki akordan oluşur?',
        options: ['ii → V (Dm → G)', 'I → V (C → G)', 'IV → I (F → C)'],
        correctIdx: 2,
        explanation: 'Subdominant’tan Toniğe doğrudan giden IV → I (F → C) geçişi Plagal Kadans’tır.',
      },
    ],
  },

  'read-24-secondary-dominants': {
    analogy:
      'Siyah-beyaz bir fotoğrafta tek bir objenin canlı kırmızı renkte parlaması gibidir: tamamen beyaz tuşlarla giden Do Majör bir şarkıda tek bir siyah tuş (Fa♯ veya La♭) devreye girdiğinde sahne birden sinematik bir derinlik kazanır.',
    lessonSections: [
      {
        heading: '1. İkincil Dominant (V/V): Komşu Akora Mıknatıs Takmak',
        body: 'Do Majör’de normalde 2. akor Dm (Re–Fa–La) minördür. Ama Fa yerine Fa♯ basıp D Majör (Re–Fa♯–La) yaparsan, D akoru Sol (G) akorunun kendi dominantı (V/V) olur! D → G → C çaldığında Sol’e doğru müthiş parlak bir çekim hissedersin.',
      },
      {
        heading: '2. Ödünç Akor (Mode Mixture — Fm → C Büyüsü)',
        body: 'Do Majör’de çalarken paralel kardeşi Do Minör’den tek bir akor ödünç alabilirsin: F Majör (Fa–La–Do) yerine Fm (Fa–La♭–Do) bas ve hemen C’ye dön! La♭’den Sol’e yarım seslik iniş, sinema ve pop tarihinin en dokunaklı nostaljik geçişidir.',
      },
      {
        heading: '3. Modülasyon: Şarkının Ortada Yeni Bir Tona Taşınması',
        body: 'D → G geçip sonra tekrar C’ye dönersen buna geçici renklendirme (tonikleştirme) denir. Ama D7 → G yaptıktan sonra artık yeni evimiz G Majör oluyorsa (artık tüm Fa’lar Fa♯!) şarkı modülasyon yapmış demektir. Final nakaratlarında coşkuyu artırmak için sıkça kullanılır.',
      },
    ],
    lightMathNote:
      'İkincil dominant (V/V), Beşliler Çemberi üzerinde 2 adım saat yönüne (C → G → D) çıkıp ardından beşlilerle eve geri yuvarlanmaktır (D → G → C). Her adımda 7 yarım seslik mükemmel 5’li düşüşü maksimum armonik çekim sağlar.',
    howToStudy: [
      'Önce normal C → Dm → G → C çal; sonra Dm’yi D Majör (Re–Fa♯–La) yapıp C → D → G → C farkını dinle!',
      'Şimdi C → F → Fm → C (La → La♭ → Sol inişi!) çalıp o ünlü film müziği duygusunu kulaklarınla yakala.',
      'Aşağıdaki "Akor (Aynı Anda Bas)" pratiğinde C → D → G → Fm → C yolculuğunu tamamla.',
    ],
    commonMistake:
      'Gam dışından bir siyah tuş görünce "yanlış nota basıldı" sanmak. Müzikte gam dışı notalar (kromatik akorlar) bilinçli kullanıldığında armoniyi zenginleştiren en güçlü baharattır.',
    sa11Tip:
      'SA-11’de 30 (Strings) veya 00 (Piano) tonuyla F → Fm → C geçişini yavaşça basıp tut — o "sinema finali" hissini anında tanıyacaksın!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 26–28 · Secondary Dominants, Mode Mixture & Modulation (s. 350)',
    conceptCheck: [
      {
        q: 'Do Majör tonunda Sol (V) akoruna güçlü şekilde çekilen İkincil Dominant (V/V) akoru hangisidir?',
        options: ['D Majör (Re–Fa♯–La)', 'Dm (Re–Fa–La)', 'Em (Mi–Sol–Si)'],
        correctIdx: 0,
        explanation:
          'Sol Majör’ün 5. derecesi D Majör (Re–Fa♯–La)’dür; içindeki Fa♯ notası Sol’e güçlü yeden ses olarak çekilir.',
      },
      {
        q: 'Do Majör bir şarkıda paralel Do Minör’den ödünç alınan Fm (iv) → C geçişindeki sihirli siyah tuş hangisidir?',
        options: ['Do♯', 'La♭ (Sol♯)', 'Fa♯'],
        correctIdx: 1,
        explanation:
          'Fm akorundaki La♭ (G♯), C akorundaki Sol’e yarım ses inerek çok dokunaklı bir çözülüm yaratır.',
      },
    ],
  },

  'read-25-counterpoint-melody': {
    analogy:
      'Akorlar bir köprünün taşıyıcı ayaklarıysa, akor dışı sesler (geçit ve süspansiyon) o ayakları birbirine zarifçe bağlayan kemerlerdir. Süspansiyon ise çözülmeyi bir saniye geciktirip dinleyiciyi meraklandırmaktır.',
    lessonSections: [
      {
        heading: '1. Akor Dışı Süs Sesleri: Geçit & Komşu Notaları',
        body: 'Do Majör akoru çalarken sadece Do–Mi–Sol basarsan melodi robotik kalır. Do ile Mi arasına Re koyarsan "Geçit Sesi" (Do–Re–Mi) melodiyi akıtır; Sol’den La’ya çıkıp tekrar Sol’e dönersen "Komşu Sesi" tatlı bir kıvrım verir.',
      },
      {
        heading: '2. Süspansiyon Büyüsü: Csus4 → C (4 → 3 Çözülümü)',
        body: 'Do Majör’de (Do–Mi–Sol) 3’lü olan Mi yerine 4’lü olan Fa’yı bas: Do–Fa–Sol (Csus4). Kulak hafif bir askıda kalma gerilimi duyar; ardından sadece Fa’yı 1 beyaz tuş indirip Mi’ye (C) çözdüğünde muazzam bir ferahlama olur! Hem Bach korallerinde hem modern pop baladlarında en sevilen numaradır.',
      },
      {
        heading: '3. Kontrpuan: İki Melodinin Çarpışmadan Dansı',
        body: 'İki farklı melodi aynı anda çalarken (sağ el & sol el), biri yukarı çıkarken diğeri aşağı inerse ("Ters Hareket / Contrary Motion") iki ses birbirini gölgelemeden kristal gibi ayrı duyulur.',
      },
    ],
    lightMathNote:
      'Csus4 ([0, 5, 7]) içinde 3’lü aralık yoktur (majör/minör cinsiyeti belirsizdir); 5 → 4 (Fa → Mi) hareketi belirsizliği giderip 5:4 majör üçlü konsonansına kilitlenir.',
    howToStudy: [
      'Csus4 (Do4–Fa4–Sol4) basıp 1 saniye bekle, sonra sadece Fa4’ü Mi4’e indirip C (Do4–Mi4–Sol4) çözülümünün ferahlığını duy.',
      'Aynısını Gsus4 (Sol3–Do4–Re4) → G (Sol3–Si3–Re4) ile tekrarla.',
      'Aşağıdaki "Akor (Aynı Anda Bas)" pratiğinde her iki süspansiyon çözümünü temizce uygula.',
    ],
    commonMistake:
      'Sus4 akorunu basıp hiç çözmeden bırakmak (istisna bir modern efekt amaçlanmıyorsa). 4’lü sesin 3’lüye inmesi süspansiyonun asıl ödülüdür.',
    sa11Tip:
      'SA-11’de 06 (Pipe Organ) veya 00 (Piano) ile Csus4 → C → Gsus4 → G çaldığında anında kilise koralı ve modern piyano baladı havasını yakalarsın!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 21 & 23 · Non-Chord Tones, Suspensions & Counterpoint (s. 255)',
    conceptCheck: [
      {
        q: 'Csus4 (Do–Fa–Sol) akoru klasik 4–3 süspansiyonuyla C Majör’e çözülürken hangi nota hareket eder?',
        options: ['Do → Re', 'Sol → La', 'Fa → Mi (1 adım aşağı)'],
        correctIdx: 2,
        explanation:
          '4. derece olan Fa, 3. derece olan Mi’ye 1 adım inerek Csus4’ü Do Majör’e (Do–Mi–Sol) çözer.',
      },
      {
        q: 'Kontrpuanda iki bağımsız melodinin biri çıkarken diğerinin inmesine ne ad verilir?',
        options: ['Ters Hareket (Contrary Motion)', 'Aynı Ses (Unison)', 'Senkop'],
        correctIdx: 0,
        explanation:
          'Ters hareket (Contrary Motion), iki sesin bağımsızlığını koruyarak en berrak armonik dengeyi kurar.',
      },
    ],
  },

  'read-26-math-z12-plr': {
    analogy:
      'Rubik Küpü’nde tek bir yüzü bir tık çevirerek yepyeni bir desen açmak gibidir: Prof. Thomas Fiore’nin kitabındaki PLR yöntemiyle, bastığın 3 tuştan SADECE BİR PARMAĞINI oynatarak film müziği gibi epik akor geçişleri yaparsın!',
    lessonSections: [
      {
        heading: '1. Müzik Saati: 12 Nota = 0’dan 11’e Saat Kadranı (Z₁₂)',
        body: 'Bir saat nasıl 12’den sonra başa dönüyorsa, müzikteki 12 nota da (Do=0, Do♯=1, …, Si=11) bir çember üzerinde döner. Bir melodideki tüm notaları aynı sayıda adım kaydırmaya "Transpozisyon" (Tₙ), bir eksene göre simetrisini almaya ise "İnversiyon" (Iₙ) denir.',
      },
      {
        heading: '2. Tek Parmakla 3 Sihirli Akor: P, R ve L!',
        body: 'Do Majör (Do–Mi–Sol) basılı tut ve sadece TEK bir parmağını oynat:\n• P (Paralel): Mi → Mi♭ (1 yarım ses aşağı) = Cm (hüzünlü dönüşüm).\n• R (İlgili): Sol → La (2 yarım ses yukarı) = Am (sıcak kardeş akor).\n• L (Yeden): Do → Si (1 yarım ses aşağı) = Em (rüya gibi sinematik geçiş)!',
      },
      {
        heading: '3. Film Müziklerinin Gizli Motoru: PLR Zincirleri',
        body: 'Klasik müzik I–IV–V–I kullanırken, modern sinema bestecileri (Hans Zimmer, John Williams, Star Wars, Yüzüklerin Efendisi) bu tek-parmaklı P–L–R dönüşümlerini zincirleyerek (ör. C → Em → G → Bm veya C → Ab → Em) şaşırtıcı ve destansı atmosferler yaratır!',
      },
    ],
    lightMathNote:
      'Thomas Fiore’nin "Music and Mathematics" kitabında ispatlandığı gibi, P, L ve R operatörleri 24 majör/minör triad üzerinde 24 elemanlı dihedral grup D₁₂’ye izomorfik bir "PLR Grubu" üretir ve T/I grubunun tam dualidir (dual group action).',
    howToStudy: [
      'C (Do4–Mi4–Sol4) bas; sadece orta parmağını Mi♭4’e kaydırarak P(C)=Cm değişimini duy.',
      'Tekrar C’ye dön; sadece Sol4’ü La3/La4’e taşıyarak R(C)=Am, sonra C’den Do4’ü Si3’e indirerek L(C)=Em’nin büyüleyici geçişini dinle.',
      'Aşağıdaki "Akor (Aynı Anda Bas)" pratiğinde C merkezinden tek parmaklı C → P(Cm) → C → R(Am) → C → L(Em) → C dönüşümlerini uygula ve Meraklısına panelindeki ℤ₁₂ saatinde canlı dene!',
    ],
    commonMistake:
      'Grup teorisi adını görünce bunun sadece kağıt üstü matematik olduğunu sanmak. Oysa P, L, R klavyede fiziksel olarak mümkün olan en kolay (tek parmaklı!) akor hareketleridir.',
    sa11Tip:
      'SA-11’de 30 (Strings) veya 31 (Warm Strings) tonunu açıp C → L(Em) → R(G) → P(Gm) veya C → P(Cm) → C → R(Am) → C → L(Em) geçişlerini yavaşça çal — anında epik bir film sahnesi duyacaksın!',
    recommendedBookId: 'fiore-math-music',
    bookChapterHint: 'Sections 1–4 · Z₁₂, Transposition/Inversion & PLR Group (s. 1–28)',
    conceptCheck: [
      {
        q: 'Neo-Riemannian PLR dönüşümlerinde C Majör (Do–Mi–Sol) akorundan sadece Do’yu 1 yarım ses aşağı (Si) kaydırınca hangi akor elde edilir?',
        options: ['Cm (Do Minör)', 'Em (Mi Minör — L dönüşümü)', 'F Majör'],
        correctIdx: 1,
        explanation:
          'Do → Si (1 yarım ses aşağı) hareketi Do–Mi–Sol’ü Si–Mi–Sol’e (Em — Leading-Tone / L dönüşümü) dönüştürür.',
      },
      {
        q: 'P, L ve R dönüşümlerinin ortak temel özelliği nedir?',
        options: [
          'Her seferinde tüm 3 notayı birden değiştirmeleri',
          'Sadece siyah tuşlarda çalışmaları',
          'İki ortak notayı koruyup yalnızca tek bir notayı 1 veya 2 yarım ses oynatmaları',
        ],
        correctIdx: 2,
        explanation:
          'P, L ve R "parsimonious" (minimum hareketli) dönüşümlerdir: 2 nota ortak kalır, tek bir nota 1–2 yarım ses hareket eder.',
      },
    ],
  },

  'read-27-beyer-two-hands': {
    analogy:
      'Bisiklet sürerken ayakların sabit pedal çevirir, ellerin ise direksiyonla yolu çizer! Piyanoda da sol elin (Alberti Bası) sabit ve dengeli bir motor gibi eşlik ederken, sağ elin melodiyi özgürce şarkı söyler gibi çalar.',
    lessonSections: [
      {
        heading: '1. Mozart’ın Favori Eşliği: Alberti Bası (Alt – Üst – Orta – Üst)',
        body: 'Sol elde üç tuşa aynı anda küt diye basmak yerine akoru dalga gibi sırayla çalmaya "Alberti Bası" denir: En Alt (5. parmak) → En Üst (1. parmak) → Orta (3. parmak) → En Üst (1. parmak). Fa Majör’de bu kalıp "Fa3 – Do4 – La3 – Do4" olur ve parçaya anında canlılık katar.',
      },
      {
        heading: '2. Beyer Op. 101’in Altın İki-El Kuralı: "Önce Ayrı, Sonra Yavaş!"',
        body: 'Ferdinand Beyer Op. 101 kitabının 170 yıldır işe yaramasının sırrı şudur: İki eli aynı anda zorlama! Önce sadece sol eli hiç düşünmeden çalacak kadar otomatikleştir (gerekirse konuşurken bile çalabil), sonra sağ eli çalış, en son yarı hızda birleştir.',
      },
      {
        heading: '3. Denge Kuralı: Sol El Fısıldar, Sağ El Şarkı Söyler',
        body: 'Müzikte melodi neredeyse her zaman sağ eldedir. Sol el eşlik olduğu için bileğini kasmadan hafif ve eşit tut; böylece sağ eldeki melodi pırıl pırıl öne çıkar.',
      },
    ],
    lightMathNote:
      'İki el koordinasyonu beyinde motor şablon birleştirme (chunking) sürecidir: sol elin periyodik [5–1–3–1] döngüsü otomatik belleğe (bazal gangliya) aktarıldığında bilinçli dikkat tamamen sağ el melodisine serbest kalır.',
    howToStudy: [
      'Aşağıdaki Fa Anahtarı portesinde sol elinin 5. (Fa3), 3. (La3) ve 1. (Do4) parmaklarını yerleştir.',
      'Metronomu 66 BPM açıp Fa3–Do4–La3–Do4 kalıbını bileğini hafifçe sağa-sola salarak pürüzsüz çal.',
      'Sol elin rahatladıktan sonra kütüphanedeki Beyer Op. 101 (Hızlı Başlangıç) kitabından 2-elli ilk etütleri açıp dene!',
    ],
    commonMistake:
      'Sol el parmaklarını düz ve gergin tutarak tuşlara sert vurmak. Parmakları yumuşakça kavisli tut ve başparmak–serçe arasında bileğini hafifçe yuvarla.',
    sa11Tip:
      'SA-11’de 00 (Piano) veya 03 (Harpsichord) tonuyla bu Alberti Bası kalıbını çaldığında anında klasik dönem Mozart/Beyer atmosferini duyacaksın!',
    recommendedBookId: 'beyer-op101',
    bookChapterHint: 'Part II · İki El Koordinasyonu & Eşlik Etütleri (s. 24–55)',
    conceptCheck: [
      {
        q: 'Klasik sol el eşlik kalıbı "Alberti Bası" hangi sırayla çalınır?',
        options: [
          'En Alt – En Üst – Orta – En Üst (5–1–3–1)',
          'Sadece en alt notayı 4 kez tekrar etmek',
          'Üç notaya aynı anda sertçe basmak',
        ],
        correctIdx: 0,
        explanation:
          'Alberti Bası bir üçlü akoru Alt – Üst – Orta – Üst şeklinde dalgalandırarak akıcı bir eşlik oluşturur.',
      },
      {
        q: 'Beyer Op. 101 metoduna göre iki elli bir parçayı öğrenmenin en hızlı ve doğru yolu nedir?',
        options: [
          'İlk denemeden itibaren iki eli hızlıca birlikte çalmak',
          'Önce her eli ayrı ayrı otomatikleştirip sonra çok yavaş tempoda birleştirmek',
          'Sadece sağ eli çalışıp sol eli atlamak',
        ],
        correctIdx: 1,
        explanation:
          'Önce elleri ayrı ayrı ("Hands Separate") akıcı hale getirip sonra yavaş tempoda birleştirmek hata kas hafızasını önler.',
      },
    ],
  },

  'read-28-hanon-technique': {
    analogy:
      'Sporcular nasıl maça çıkmadan 5 dakika esneme ve ısınma yaparsa, piyanistler de parmaklarını eşitlemek ve elini özgürleştirmek için Hanon ısınması ve başparmak geçişi yapar.',
    lessonSections: [
      {
        heading: '1. 5 Parmakla 8+ Nota: Başparmak Altından Geçiş (Thumb-Under)',
        body: 'Do Majör gamını kesintisiz 1 oktav çıkmak için 5 parmak yetmez! Sır şudur: Do(1) – Re(2) – Mi(3) bastıktan sonra, 3. parmağın ALTINDAN başparmağını (1) Fa tuşuna kaydır ve kalanı Sol(2)–La(3)–Si(4)–Do5(5) diye bitir! İnerken de 5–4–3–2–1 gelip 3. parmağı başparmağın ÜSTÜNDEN Mi’ye aşır.',
      },
      {
        heading: '2. Ünlü Hanon Etüt #1 (4. ve 5. Parmak Güçlendirici)',
        body: 'İnsan elinde başparmak, işaret ve orta parmak doğal olarak güçlüdür; yüzük (4.) ve serçe (5.) parmak ise daha tembeldir. Kütüphanemizdeki Hanon Etüt #1 (Do–Mi–Fa–Sol–La–Sol–Fa–Mi → Re–Fa–Sol–La–Si...) 5 parmağın tamamını eşit çevikliğe ve ritmik dengeye kavuşturur.',
      },
      {
        heading: '3. 20 Dakikalık Günlük Teknik Rutinin!',
        body: 'Artık temel tekniğin hazır! Günde sadece 20 dakika ayırarak hızla gelişebilirsin: 5 dk Hanon/Gam ısınması + 10 dk Beyer Op. 101 veya Klavye Eğitimi’ndeki 20 eser + 5 dk son aşamadaki (Aşama 8) büyük formlar, caz armonisi ve kendi besten!',
      },
    ],
    lightMathNote:
      'Başparmak geçişi (1–2–3 | 1–2–3–4–5), 7 notalık diyatonik oktavı 3 + 4 = 7 simetrik alt-bloklara bölerek sonsuz oktav boyunca periyodik parmaklama (3+4+3+4…) sağlar.',
    howToStudy: [
      'Önce sağ elinle Do4–Re4–Mi4 (1–2–3) çal, Mi’deyken başparmağını alttan Fa4’e geçirip Do5’e kadar (1–2–3–4–5) pürüzsüz çık.',
      'Aşağıdaki Hanon Etüt #1 desenini metronom 60 BPM’de tüm notalar kristal gibi eşit ses verecek şekilde yavaşça çal.',
      'Hazır olduğunda son aşama olan Aşama 8’de büyük formlar, caz armonisi, kontrpuan, Türk müziği makam köprüsü ve kendi bitirme bestene geç!',
    ],
    commonMistake:
      'Hanon etüdünü ilk günden çok hızlı çalmaya çalışıp bileği kasmak. Hız hedef değil sonuçtur; omuz ve bilek tamamen gevşekken yavaş ve eşit çalmak parmakları hızla geliştirir.',
    sa11Tip:
      'Parmakların artık özgür! Aşama 8’de (Adım 39–44) öğreneceğin son 6 ileri konuyla tüm konservatuvar müfredatını tamamlayıp kendi parçanı besteleyeceksin.',
    recommendedBookId: 'hanon-virtuoso',
    bookChapterHint: 'Part I · Exercise No. 1–20 (Parmak Çevikliği & Eşitlik, s. 2–21)',
    conceptCheck: [
      {
        q: 'Sağ elde 1 oktav Do Majör gamını çıkarken başparmak (1) hangi parmaktan hemen sonra ALTTAN geçerek Fa tuşuna basar?',
        options: ['2. parmaktan sonra', '5. parmaktan sonra', '3. parmaktan (Mi) sonra'],
        correctIdx: 2,
        explanation:
          'Sağ el çıkış parmak sırası 1–2–3–[1]–2–3–4–5’tir; 3. parmak Mi’deyken başparmak alttan Fa’ya geçer.',
      },
      {
        q: 'Hanon Etüt #1’in en temel amacı nedir?',
        options: [
          'Özellikle zayıf olan 4. ve 5. parmaklar dahil tüm 5 parmağa eşit güç ve bağımsızlık kazandırmak',
          'Sadece tek parmakla çok sert basmak',
          'Sadece akor ezberlemek',
        ],
        correctIdx: 0,
        explanation:
          'Hanon Part I etütleri tüm parmakları eşit hız, güç ve ritmik dengeye getirmek için tasarlanmıştır.',
      },
    ],
  },

  // === AŞAMA 8: MÜZİK FORMLARI, CAZ/POP ARMONİ, KONTRPUAN & MAKAM KÖPRÜSÜ ===
  'read-29-musical-forms': {
    analogy:
      'Bir romanın giriş–gelişme–sonuç bölümleri ya da bir binanın kat planı neyse, müzikte "Form" da odur! Dinleyici tanıdık temayı (A) duyunca güvende hisseder, yeni bölümü (B, C) duyunca heyecanlanır, tekrar A’ya dönünce "evet, bütün hikâye tamamlandı!" der.',
    lessonSections: [
      {
        heading: '1. İkili (A–B) ve Üçlü (A–B–A) Formlar',
        body: 'En sade büyük yapı İkili Formdur (A–B): A bölümü seni evden çıkarıp merak uyandırır, B bölümü hikâyeyi kapatır. Üçlü Formda (A–B–A) ise ortada bambaşka ruh halinde bir B bölümü gelir ve sonunda tanıdık A teması geri dönerek güzel bir çerçeve çizer.',
      },
      {
        heading: '2. Rondo (A–B–A–C–A): Sevilen Nakarat Hep Geri Döner!',
        body: 'Beethoven’ın ünlü "Für Elise" eserini düşün: o akılda kalan ana tema (A) önce aydınlık bir B bölümüne gider, sonra tekrar A döner, sonra dramatik bir C bölümüne girer ve yine A ile biter! İşte bu A–B–A–C–A yapısına Rondo denir.',
      },
      {
        heading: '3. Sonat-Allegro: Klasik Müziğin 3 Perdelik Filmi',
        body: 'Mozart ve Beethoven senfonilerinin 1. bölümleri genelde Sonat Formundadır:\n• Sergi: İki zıt karakter (1. Tema ve 2. Tema) sahneye çıkar.\n• Gelişme: İki tema farklı tonlarda çatışır, maceraya atılır.\n• Yeniden Sergi: İki tema da artık ana tonda barışarak eseri kapatır!',
      },
    ],
    lightMathNote:
      'Müzik formları, bilgi teorisindeki sıkıştırma/tekrar (redundancy) ile yenilik (entropy) dengesinin doğrudan bir örneğidir: %100 tekrar sıkıcıdır, %100 rastgelelik anlaşılmazdır.',
    howToStudy: [
      'Aşağıdaki Rondo (A–B–A–C–A) melodisinde A motifinin (Do–Mi–Sol) B ve C bölümleri arasında nasıl geri döndüğünü kulağınla takip et.',
      'Sevdiğin bir pop veya klasik şarkıyı açıp kâğıda bölümlerini A, B, C harfleriyle çıkarmayı dene.',
      'Kütüphanedeki Andre Mount kitabının Form bölümüne (s. 590+) göz atıp gerçek partisyon örneklerini incele.',
    ],
    commonMistake:
      'Bir şarkıda harflerin (A, B, C) sadece nota adları olduğunu sanmak! Form analizinde büyük harfler tüm bir bölümü (ör. Kıta = A, Nakarat = B) temsil eder.',
    sa11Tip:
      'Klavye Eğitimi sekmesindeki "Für Elise" şarkısını açtığında onun A–B–A–C–A Rondo formunun ilk bölümünü çaldığını artık hemen fark edeceksin!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Part VI · Binary, Ternary, Rondo & Sonata Form (s. 590)',
    conceptCheck: [
      {
        q: 'Beethoven’ın "Für Elise" eserinde olduğu gibi ana temanın farklı bölümler arasında tekrar geri döndüğü (A–B–A–C–A) form hangisidir?',
        options: ['Binary (İkili) Form', 'Rondo Formu', 'Sadece tek ölçülük tekrar'],
        correctIdx: 1,
        explanation:
          'Rondo formu (A–B–A–C–A), ana nakaratın (A) kontrast bölümler (B, C) arasında yeniden dönmesiyle kurulur.',
      },
      {
        q: 'Sonat-Allegro formunun 3 ana perdesi sırasıyla hangileridir?',
        options: [
          'Tema A → Kontrast B → Tema A (Üçlü Form)',
          'Giriş (Intro) → Nakarat (Chorus) → Coda',
          'Sergi (Exposition) → Gelişme (Development) → Yeniden Sergi (Recapitulation)',
        ],
        correctIdx: 2,
        explanation:
          'Sonat-Allegro: Sergi (temaların tanıtımı) → Gelişme (çatışma/modülasyon) → Yeniden Sergi (ana tonda çözülüm).',
      },
    ],
  },

  'read-30-jazz-pop-ii-v-i': {
    analogy:
      'Klasik üçlü akorlar (C, F, G) güneşli sade bir gün ışığı gibiyse, caz ve pop uzantıları (Dm7, Cmaj7, Cadd9, D♭7) akşam gün batımındaki sıcak turuncu-mor renk paletidir! Aynı 4 parmakla ses bir anda sinematik ve lo-fi hale gelir.',
    lessonSections: [
      {
        heading: '1. Cazın En Ünlü 3’lüsü: Dm7 → G7 → Cmaj7 (ii7–V7–Imaj7)',
        body: 'Neredeyse bütün caz standartlarının ve lo-fi beat’lerin omurgası bu 3 akordur! Dm7 sıcak bir hazırlık yapar, G7 gerilimi yükseltir, Cmaj7 ise klasik C’den çok daha yumuşak ve rüya gibi bir huzurla kapanır.',
      },
      {
        heading: '2. Cadd9 ve C6 ile Anında Modern Pop/Caz Rengi',
        body: 'Do Majör (Do–Mi–Sol) basarken araya 2. nota olan Re’yi sıkıştırırsan (Do–Re–Mi–Sol) modern pop baladların o parlak "Cadd9" rengini alırsın. Sol’ün yanına La eklersen (Do–Mi–Sol–La) eski filmlerden tanıdığın sıcacık "C6" caz kapanışı çıkar!',
      },
      {
        heading: '3. Sihirli Kısa Yol: Triton İkamesi (G7 yerine D♭7!)',
        body: 'Dm7’den Cmaj7’ye giderken ortadaki G7 yerine, C’nin sadece yarım ses üstündeki D♭7 (Re♭–Fa–La♭–Si) akorunu bas! Bas notası Re → Re♭ → Do diye ipek gibi yarımşar ses kayar ve kulağa anında profesyonel caz piyanisti tınısı verir.',
      },
    ],
    lightMathNote:
      'G7’nin tritonu {B, F} = {11, 5} ile D♭7’nin tritonu {F, C♭/B} = {5, 11} mod 12’de özdeştir (6 yarım ses = 12/2 simetrisi). Bu yüzden triton ikamesi gerilimi korurken bası kromatikleştirir!',
    howToStudy: [
      'Önce Akor Modu’nda Dm7 → G7 → Cmaj7 yürüyüşünü yavaşça çalıp 7’li akorların yumuşak akışını dinle.',
      'Sonra aynı geçişi G7 yerine D♭7 (Triton İkamesi) ile dene ve kromatik bas kaymasını (Re→Re♭→Do) hisset.',
      'Meraklısına panelini açıp Ses Yönlendirmesi (Voice Leading) çizgesinde Dm7 → G7 → Cmaj7 seslerinin nasıl 1’er adım kaydığını gör!',
    ],
    commonMistake:
      '4-sesli caz akorlarını basarken tüm parmakları sertçe vurmak. Caz ve lo-fi akorları ne kadar yumuşak ve dengeli basılırsa o kadar profesyonel duyulur.',
    sa11Tip:
      'SA-11’de 01 (Elec Piano), 04 (Jazz Organ) veya 80 (Vibraphone) tonunu seçip Dm7 → D♭7 → Cmaj7 çal — anında gerçek bir gece caz kulübü atmosferi oluşur!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Ch. 18 & 25 · Seventh Chords, Extensions & Substitutions (s. 210)',
    conceptCheck: [
      {
        q: 'Do Majör tonunda caz ve lo-fi müziğin en ünlü 3 akorlu "ii7 – V7 – Imaj7" yürüyüşü hangisidir?',
        options: ['Dm7 → G7 → Cmaj7', 'C → F → G', 'Am → Em → Dm'],
        correctIdx: 0,
        explanation: 'Do Majör’de ii7 = Dm7, V7 = G7 ve Imaj7 = Cmaj7 şeklindedir.',
      },
      {
        q: 'Do Majör’de G7 yerine kullanılıp kromatik bas (Re → Re♭ → Do) sağlayan "Triton İkamesi" akoru hangisidir?',
        options: ['Fmaj7', 'D♭7 (Re♭–Fa–La♭–Si)', 'Am7'],
        correctIdx: 1,
        explanation:
          'D♭7 akoru G7 ile aynı triton çekirdeğini (Fa ve Si) paylaştığı için G7 yerine geçebilir.',
      },
    ],
  },

  'read-31-counterpoint-species': {
    analogy:
      'Akor eşliği bir solistin arkasında duran fon perdesi gibidir; Kontrpuan ise iki zeki insanın birbirini kesmeden, biri sorarken diğerinin cevap verdiği harika bir sohbetidir! Biri yukarı çıkarken diğeri aşağı inince iki ses de kristal gibi ayrı duyulur.',
    lessonSections: [
      {
        heading: '1. Kontrpuan Nedir? (Melodi × Melodi)',
        body: 'Bugüne kadar hep "sağ elde melodi + sol elde akor" düşündük. Bach ve Rönesans ustaları ise iki ayrı melodiyi aynı anda örerek hem yatayda (her melodi tek başına güzel) hem dikeyde (çarpıştıkları anlar uyumlu) kusursuz bir doku kurar.',
      },
      {
        heading: '2. En Güçlü Silah: Ters Hareket (Contrary Motion)',
        body: 'İki ses aynı yöne giderse kulak onları tek bir kalabalık ses gibi algılamaya başlar. Ama üstteki melodi yukarı tırmanırken alttaki bas aşağı inerse (Ters Hareket), insan beyni iki melodiyi anında iki ayrı karakter olarak net biçimde takip eder!',
      },
      {
        heading: '3. Paralel 5’li ve 8’li Neden Yasaktır?',
        body: '3’lüler ve 6’lılar yan yana çok sıcak yürür. Ama Tam Beşli (3:2) ve Oktav (2:1) akustik olarak o kadar güçlü birleşir ki, arka arkaya paralel yürüdüklerinde iki melodi birbirine yapışır ve kontrpuanın büyüsü bozulur.',
      },
    ],
    lightMathNote:
      'Akustik füzyon: Oktav (2:1) ve Tam Beşli’nin (3:2) harmonikleri büyük ölçüde çakışır; iki ses aynı yönde (Δf₁ = Δf₂) hareket ettiğinde işitsel sahne ayrıştırması (Bregman’s Auditory Scene Analysis) onları tek kaynak olarak birleştirir.',
    howToStudy: [
      'Aşağıdaki Çift Portede (Grand Staff) üst sesin ve alt sesin birbirine zıt yönlerde nasıl dans ettiğini incele ve notalara tıklayıp dinle.',
      'Önce üst sesi (sağ el) porte üzerinde tamamla, sonra alt sesi (sol el: Fa3–Sol3–La3...) ayrı ayrı çal.',
      'Son ölçümdeki "Sol3 + Mi4 (6’lı) → Fa3 + Fa4 (Oktav)" ters yönlü kapanışı (Clausula Vera) iki elinle yavaşça dene!',
    ],
    commonMistake:
      'İki elin de sürekli aynı yöne aynı aralıkla gitmesi. Bir el yükselirken diğerini sabit tutmak veya ters yöne indirmek müziği anında zenginleştirir.',
    sa11Tip:
      'SA-11’de 03 (Harpsichord / Klavsen) veya 06 (Pipe Organ) tonunu seçip bu Çift Porte örneğini çaldığında doğrudan Johann Sebastian Bach dönemine ışınlanırsın!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Species Counterpoint & Voice Independence (s. 240)',
    conceptCheck: [
      {
        q: 'Kontrpuanda iki melodiyi kulağa en bağımsız ve net şekilde duyuran hareket türü hangisidir?',
        options: [
          'Paralel Oktavlarla yürümek',
          'İkisinin de sürekli aynı notayı basması',
          'Ters Hareket (biri çıkarken diğerinin inmesi)',
        ],
        correctIdx: 2,
        explanation: 'Ters hareket (Contrary Motion) iki sesin birbirinden ayrışmasını maksimize eder.',
      },
      {
        q: 'Klasik kontrpuan kurallarında arka arkaya paralel yürütülmesi yasaklanan iki aralık hangisidir?',
        options: ['Tam 5’liler ve Oktavlar (8’liler)', '3’lüler ve 6’lılar', '2’liler ve 7’liler'],
        correctIdx: 0,
        explanation:
          'Paralel 5’li ve paralel 8’liler akustik olarak aşırı kaynaşıp iki sesin bağımsızlığını yok ettiği için yasaktır.',
      },
    ],
  },

  'read-32-chromatic-harmony': {
    analogy:
      'Diyatonik akorlar (sadece beyaz tuşlar) gündelik sakin bir sohbet gibidir; Kromatik akorlar (C♯°7, Neapolitan D♭/F) ise filmin en kritik sahnesinde müzik bir anda devleşip tüyleri diken diken ettiğinde devreye giren sinematik baharattır!',
    lessonSections: [
      {
        heading: '1. İpek Gibi Köprü: Eksik Yedili Geçiş Akoru (C♯°7)',
        body: 'Do Majör’den Re Minör’e (Dm) geçerken direkt atlamak yerine tam araya Do♯–Mi–Sol–Si♭ (C♯°7) koy! En alttaki nota Do → Do♯ → Re diye yarımşar ses tırmanır ve dinleyiciyi tatlı bir gerilimle Dm’ye taşır.',
      },
      {
        heading: '2. Film Müziklerinin Gizli Silahı: Neapolitan Altılısı (D♭/F)',
        body: 'Do Majör içindeyken bir anda Fa – La♭ – Re♭ (D♭/F) akoruna bastığında oda bir anda derin, epik ve dramatik bir havaya bürünür! Beethoven "Ay Işığı Sonatı"nda ve modern film bestecileri zirve anlarında bu rengi bayılarak kullanır.',
      },
      {
        heading: '3. Kromatik Akorların Altın Kuralı: Çıkış Yolu Şarttır!',
        body: 'Kromatik bir akor ne kadar dışarıdan gelirse gelsin, ardından mutlaka tanıdık bir akora (ör. C♯°7 → Dm, D♭/F → G → C) pürüzsüzce çözülür. İşte o "sürpriz gerilim + huzurlu dönüş" kulağı büyüler.',
      },
    ],
    lightMathNote:
      'Tam Eksik 7’li akor [0, 3, 6, 9], ℤ₁₂ çemberini 4 eşit parçaya bölen tam bir karedir (T₃ simetrisi). Bu yüzden tüm 12 tonda aslında yalnızca 3 farklı eksik yedili kümesi vardır ve her biri 4 farklı tona çözülüp sürpriz modülasyon yapabilir!',
    howToStudy: [
      'Akor Modu’nda önce C → C♯°7 → Dm geçişini çalıp Do → Do♯ → Re bas tırmanışını duy.',
      'Ardından Dm → D♭/F (Neapolitan) → G → C dizisini yavaşça çalıp sinematik dramı hisset.',
      'Meraklısına panelini açıp Ses Yönlendirmesi çizgesinde yarım seslik akıcı geçişleri incele.',
    ],
    commonMistake:
      'Kromatik akorları rastgele ve her ölçüde kullanmak. Bu akorlar bir cümlenin doruk noktasında kullanıldığında en güçlü duygusal etkiyi verir.',
    sa11Tip:
      'SA-11’de 30 (Strings) veya 31 (Warm Strings) tonunu seçip C → C♯°7 → Dm → D♭/F → G → C çal — doğrudan sinema orkestrası gibi duyulur!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Part V · Diminished 7th, Neapolitan 6th & Chromatic Harmony (s. 480)',
    conceptCheck: [
      {
        q: 'Do Majör tonunda Neapolitan Altılısı (N6 = ♭II6) hangi notalardan oluşur?',
        options: ['Do – Mi – Sol (C)', 'Fa – La♭ – Re♭ (D♭/F)', 'Sol – Si – Re (G)'],
        correctIdx: 1,
        explanation:
          'Neapolitan 6’lısı pesleştirilmiş 2. derece (D♭) üzerine kurulan 1. çevrim majör akordur: Fa–La♭–Re♭.',
      },
      {
        q: 'C ile Dm arasına yerleştirilen C♯°7 (Do♯–Mi–Sol–Si♭) akorunun temel görevi nedir?',
        options: [
          'Şarkıyı hemen bitirmek',
          'Sadece ritmi hızlandırmak',
          'Do → Do♯ → Re kromatik yürüyüşüyle Dm akoruna güçlü gerilimli bir geçiş köprüsü kurmak',
        ],
        correctIdx: 2,
        explanation:
          'C♯°7, Dm’nin ikincil eksik yedilisi (vii°7/ii) olarak kromatik çekim yaratıp Dm’ye çözülür.',
      },
    ],
  },

  'read-33-turkish-makam-bridge': {
    analogy:
      'Batı piyanosu bir merdivende yalnızca 12 sabit basamağa basabilir; ud, ney ve kemençe gibi Türk müziği çalgıları ise o basamakların arasındaki ince "koma" aralıklarına da basabilen kaygan bir rampa gibidir. Yine de Hicaz, Kürdi ve Nihavend’in ana ruhunu SA-11’de hemen tanıyıp çalabilirsin!',
    lessonSections: [
      {
        heading: '1. Koma vs. 12-TET: Mühendislik Gözüyle Net Fark',
        body: 'Batı klavyelerinde 1 oktav 12 eşit yarım sese (her yarım ses = 100 cent) bölünür. Klasik Türk müziği kuramında ise 1 oktav 53 "koma"ya (1 koma ≈ 22.6 cent) bölünür. Bu yüzden piyanoda veya Casio SA-11’de komalı mikrotonlar birebir basılamaz, ancak makamların en yakın 12-TET melodik iskeletleri çalınabilir.',
      },
      {
        heading: '2. Anadolu’nun İmzası: Re Hicaz Ailesi (Hümayun Dizisi)!',
        body: 'Klavyede şu 4 tuşa sırayla bas: Re4 – Mi♭4 (siyah) – Fa♯4 (siyah) – Sol4! Mi♭’den Fa♯’e yapılan o 3 yarım seslik geniş atlama (Artık İkili), saniyeler içinde o tanıdık ve dokunaklı Hicaz rengini ortaya çıkarır. Devamı: La4 – Si♭4 – Do5 – Re5 (Arel-Ezgi-Uzdilek kuramında bu Si♭’li dizi Hicaz ailesinden Hümayun makamına, Batı’da Phrygian Dominant moduna karşılık gelir)!',
      },
      {
        heading: '3. Kürdi, Nihavend ve "Seyir" Kavramı',
        body: 'Re Kürdi (Re–Mi♭–Fa–Sol–La–Si♭–Do–Re) Batı’daki Phrygian moduyla aynı tuşları kullanır; Nihavend ise minör gama çok yakındır. Unutma: Makam sadece bir dizi değil, "seyir"dir (hangi perdeden başlayıp nerede dinlenip karar sesine ineceğinin yol haritası).',
      },
    ],
    lightMathNote:
      '53-TET (Holdrian Koma), 3/2 (Tam Beşli) doğal oranını 2^(31/53) ≈ 1.49994 ile 0.07 cent hatayla yakalar (12-TET’te hata 1.96 cent’tir). Bu yüzden 53’lü bölme matematiksel olarak olağanüstü isabetli bir akort sistemidir!',
    howToStudy: [
      'Aşağıdaki Re Hicaz dizisini yavaşça çıkıp inerken özellikle Mi♭4 → Fa♯4 (siyah tuştan siyah tuşa!) sıçramasını kulağına yerleştir.',
      'Bolahenk akortta duyulan perde karşılığıyla Sol4 (Neva) etrafında küçük doğaçlamalar yapıp sonunda mutlaka Re4 (Dügah / karar) tuşuna inerek gerçek makam seyri hisset.',
      'Aynı Re4 kararından sadece Fa♯ yerine beyaz Fa4 basarak Re Hicaz ↔ Re Kürdi renk farkını anında kıyasla!',
    ],
    commonMistake:
      'Batı klavyesinde çalınan Hicaz dizisinin ud/ney ile %100 aynı frekansta olduğunu sanmak. Klavye harika bir 12-TET yaklaşıklığı verir; koma nüansları perdesiz çalgılara özgüdür.',
    sa11Tip:
      'SA-11’de 45 (Sitar), 19 (Clarinet) veya 23 (Flute) tonunu seçip Re Hicaz çal — Anadolu ve Doğu melodilerinin karakteri anında canlanır!',
    recommendedBookId: 'fiore-math-music',
    bookChapterHint: 'Temperament, Ratios & Pitch Systems (s. 4–12)',
    conceptCheck: [
      {
        q: 'Re Hicaz dizisine karakteristik Anadolu/Doğu rengini veren 3 yarım seslik (Artık İkili) aralık hangi iki nota arasındadır?',
        options: ['Mi♭ – Fa♯', 'Re – Mi', 'Sol – La'],
        correctIdx: 0,
        explanation: 'Re–Mi♭–Fa♯–Sol dörtlüsündeki Mi♭→Fa♯ (3 yarım ses) sıçraması Hicaz’ın imzasıdır.',
      },
      {
        q: 'Klasik Türk müziği kuramında 1 oktav yaklaşık kaç "koma"ya bölünür?',
        options: ['12 koma', '53 koma (1 koma ≈ 22.6 cent)', '7 koma'],
        correctIdx: 1,
        explanation:
          'Arel-Ezgi-Uzdilek / 53-TET sisteminde 1 oktav 53 komaya bölünür; Batı klavyesi ise 12 eşit yarım ses (12-TET) kullanır.',
      },
    ],
  },

  'read-34-capstone-composition': {
    analogy:
      '44 adım boyunca alfabeyi, kelimeleri, dil bilgisini ve şiir sanatını öğrendin — şimdi kalemi eline alıp kendi ilk kısa hikâyeni yazma zamanı! 8 ölçülük kendi parçan, artık sadece dinleyici değil üretici bir müzisyen olduğunun belgesidir.',
    lessonSections: [
      {
        heading: '1. 8 Ölçülük Parçanın İskeleti (Soru + Cevap)',
        body: 'Harika bir ilk beste için karmaşık kurallara gerek yok: 4 ölçü "Soru" (C → Am üzerinde merak uyandıran yükselen melodi) + 4 ölçü "Cevap" (Dm7 → G7 ile doruğa çıkıp Cmaj7’de huzurla eve dönen melodi).',
      },
      {
        heading: '2. Melodiyi Akorlara Giydirme Kuralı',
        body: 'Her akorun güçlü 1. vuruşunda o akorun kendi notalarından birini bas (ör. C üstünde Do, Mi veya Sol), arada ise yan tuşlardan geçit notalarıyla akıcı köprüler kur. Birkaç tekrar motifi eklersen şarkın anında akılda kalıcı olur!',
      },
      {
        heading: '3. Parçanı Hayata Geçir: Music Maker + Kayıt Stüdyosu!',
        body: 'Bu final akorlarını ve kendi melodini oturtunca sol menüden:\n• "Music Maker"a geçip 16-adımlı davul + melodi olarak kaydedebilir,\n• "Kayıt Stüdyosu"nda Casio SA-11’inden canlı kaydedip sıfır-fazlı stüdyo filtresiyle tertemiz WAV dosyası olarak bilgisayarına indirebilirsin!',
      },
    ],
    lightMathNote:
      '44 adımın tamamında kat ettiğin sistem: Fiziksel akustik (Fourier & harmonikler) → 12-TET & ℤ₁₂ cebiri → Porte & ritim zamanlaması → Fonksiyonel & kromatik armoni → Çift el motor tekniği → Özgün sinyal/beste üretimi!',
    howToStudy: [
      'Önce aşağıdaki Akor Modu’nda final yürüyüşünü (C → Am → Dm7 → G7 → Cmaj7) akıcı ve duygulu biçimde tamamla.',
      'Sonra Arpej moduna geçip final melodisini çal; ardından aynı akorlar üzerinde kendi 8 ölçülük özgün melodini doğaçla.',
      'En sonunda sol menüden "Music Maker" veya "Kayıt Stüdyosu"na geçip kendi ilk parçanı WAV olarak dışa aktar!',
    ],
    commonMistake:
      'İlk bestenin hemen Mozart senfonisi kadar karmaşık olmasını beklemek. Tarihin en unutulmaz melodilerinin çoğu sadece 4–5 nota ve sade bir 4 akorluk yürüyüş üzerine kuruludur!',
    sa11Tip:
      '44/44 Tamamlandı! Artık "Klavye Eğitimi"ndeki 20 eser, "Kütüphane"deki 4 eksiksiz kitap, "Music Maker" ve "Kayıt Stüdyosu" ile müzik yolculuğun tamamen senin elinde!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Tüm 4 Kitap Özeti · Kendi Besteni Kur (s. 1–820)',
    conceptCheck: [
      {
        q: '8 ölçülük dengeli bir ilk bestede (Period formu) 1–4. ölçüler ile 5–8. ölçüler nasıl bir ilişki kurar?',
        options: [
          '1–4. ölçülerde yalnızca akor, 5–8. ölçülerde yalnızca ritim kullanılır',
          'İki yarının birbiriyle hiçbir melodik veya armonik ilgisi olmamalıdır',
          '1–4. ölçüler "Soru" (merak/yarım kapanış), 5–8. ölçüler "Cevap" (tam kadansla eve dönüş)',
        ],
        correctIdx: 2,
        explanation:
          'Soru (Antecedent) + Cevap (Consequent) cümle dengesi dinleyiciye hem merak hem tatmin verir.',
      },
      {
        q: 'Kendi melodini bir akor yürüyüşünün üzerine yazarken en güvenilir ve uyumlu başlangıç kuralı nedir?',
        options: [
          'Güçlü vuruşlarda o anki akorun kendi seslerine (chord tones) oturup araları komşu geçit notalarıyla bağlamak',
          'Her zaman akorda olmayan siyah tuşları seçmek',
          'Akorları tamamen görmezden gelmek',
        ],
        correctIdx: 0,
        explanation:
          'Güçlü vuruşlarda akor seslerine oturmak armoniyle uyumu garantiler; aradaki geçit notaları melodiyi akıcılaştırır.',
      },
    ],
  },
};
