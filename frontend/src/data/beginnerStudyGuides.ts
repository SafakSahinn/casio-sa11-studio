// Sıfırdan Başlayanlar İçin Adım Adım Çalışma Rehberi & Mini Kavram Kontrolü
// Her bir 18 adım için: Günlük hayat analojisi, 3 adımlı çalışma planı, sık yapılan hata,
// SA-11 pratik ipucu, ilgili PDF kitap eşleştirmesi ve anında açıklamalı 2 kavram sorusu.

export interface ConceptQuestion {
  q: string;
  options: string[];
  correctIdx: number;
  explanation: string;
}

export interface BeginnerStudyGuide {
  analogy: string;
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
      'Müzikal ses düzenli bir kalp atışı veya motorun sabit devirde çalışması gibidir (tekrar eden periyot). Gürültü ise televizyon karıncalanması veya alkış gibi düzensizdir. Sessizlik (es) ise cümledeki nokta ve virgül gibidir; o olmadan müzik anlaşılmaz.',
    howToStudy: [
      'Aşağıdaki 3 akustik kartı (Müzikal Ses, Beyaz Gürültü, Sessizlik) sırayla dinle ve kulağındaki netlik farkını hisset.',
      'Casio SA-11’de Orta Do (C4) tuşuna 1 saniye bas, 1 saniye elini kaldırıp tamamen sessiz kal.',
      'Aynı hareketi 4 kez tekrarla; amacın sadece sesi değil, sessizliği de bilinçli ölçebilmek.',
    ],
    commonMistake:
      'Yeni başlayanlar sessizlikleri (es) "boş zaman" sanıp aceleyle bir sonraki notaya atlar. Oysa sessizlik de nota kadar değerlidir ve metronomla sayılır.',
    sa11Tip:
      'SA-11’de 00 (Piano) tonunu seç ve tek bir tuşa bastıktan sonra sesin nasıl yavaşça sönümlendiğini (decay) sonuna kadar dinle.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Part I · Introduction & Chapter 5 (Pitch, s. 54)',
    conceptCheck: [
      {
        q: 'Bir sesin "müzikal perdeye" (nota) sahip olması için fiziksel olarak ne gerekir?',
        options: [
          'Çok yüksek ses şiddeti (dB)',
          'Düzenli, kendini tekrar eden periyodik bir dalga formu',
          'Sadece piyano gibi telli bir enstrümandan çıkması',
        ],
        correctIdx: 1,
        explanation:
          'Periyodik titreşimler (temel frekans f₀ ve tam katları) kulağımız tarafından belirli bir nota (perde) olarak algılanır; düzensiz titreşimler ise gürültüdür.',
      },
      {
        q: 'Müzikte "Es (Sus)" işareti ne anlama gelir?',
        options: [
          'Şarkının tamamen bittiğini',
          'İstediğin kadar serbestçe dinlenebileceğini',
          'Belirli ve ölçülü bir süre boyunca bilinçli olarak sessiz kalınacağını',
        ],
        correctIdx: 2,
        explanation:
          'Her notanın bir süresi olduğu gibi her sus (es) işaretinin de kesin bir vuruş süresi vardır; zaman akmaya devam eder.',
      },
    ],
  },

  'read-0-0b-four-properties': {
    analogy:
      'Bir sesi 4 ayar düğmeli bir cihaz gibi düşün: 1) Yükseklik = ince/kalın (frekans), 2) Süre = tuşa ne kadar basılı tuttuğun, 3) Gürlük = sesin yüksekliği (volume), 4) Tını = aynı notayı piyano mu yoksa flüt mü çalıyor farkı.',
    howToStudy: [
      '4 interaktif ses kartına sırayla tıkla ve her kartta hangi parametrenin değiştiğini yüksek sesle adlandır.',
      'SA-11’de önce en soldaki beyaz tuşa (F3 - kalın), sonra ortadaki Do’ya (C4), sonra ince Do’ya (C5) bas.',
      'Aynı C4 tuşuna bir kez çok kısa (dokun-çek), bir kez de 3 saniye basılı tutarak süre farkını hisset.',
    ],
    commonMistake:
      'Yeni başlayanlar "yüksek ses" (gürlük/volume) ile "yüksek perde" (ince nota/frekans) kavramlarını karıştırır. Müzikte "yüksek nota" = ince/tiz nota demektir.',
    sa11Tip:
      'SA-11’in 100 tonundan 00 (Piano), 14 (Flute) ve 06 (Pipe Organ) arasında geçiş yapıp hep aynı C4 tuşuna bas: frekans aynı kalır ama TINI (harmonik spektrum) tamamen değişir!',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Pitch & Acoustic Properties (s. 54–62)',
    conceptCheck: [
      {
        q: 'Piyano ve flüt aynı anda Orta Do (261.6 Hz) çaldığında ikisini ayırt etmemizi sağlayan parametre hangisidir?',
        options: ['Yükseklik (Pitch)', 'Tını (Timbre / Harmonik Spektrum)', 'Süre (Duration)'],
        correctIdx: 1,
        explanation:
          'Temel frekans (261.6 Hz) aynıdır; ancak her enstrümanın ürettiği üst harmoniklerin (2f₀, 3f₀, 4f₀...) oranları farklıdır. Buna Tını denir.',
      },
      {
        q: 'Müzikte "daha yüksek bir notaya gitmek" klavyede hangi yöne gitmektir?',
        options: ['Sola doğru (kalın seslere)', 'Sağa doğru (ince / tiz seslere)', 'Sesi açma düğmesini yükseltmek'],
        correctIdx: 1,
        explanation:
          'Klavyede sağa gidildikçe frekans (Hz) artar ve ses incelir; buna perde yüksekliğinin artması denir.',
      },
    ],
  },

  'read-0-0c-pulse-kodaly': {
    analogy:
      'Nabız (Pulse), bir saatin saniye tik-takı veya yürürken attığın eşit adımlar gibidir. Şarkı hızlanıp yavaşlamadan o sabit tik-takın üstüne oturur. Metronom, kulağının bu saati şaşırmaması için kullanılan eğitim tekerleğidir.',
    howToStudy: [
      'Yukarıdaki Metronomu 72 BPM hızında aç ve klavyeye dokunmadan önce sadece elinle masaya 1-2-3-4 diye eşlik et.',
      'Şimdi her metronom tıklamasında "Ta" diyerek Orta Do (C4) tuşuna tam vuruş anında bas.',
      'Kendini rahat hissedince metronom hızını 84 BPM’e çıkar ve vuruşların arasının hiç bozulmamasına odaklan.',
    ],
    commonMistake:
      'Kolay yerlerde hızlanıp zor yerlerde yavaşlamak! Müziği profesyonel yapan şey hızlı çalmak değil, sabit bir nabız (steady pulse) tutmaktır.',
    sa11Tip:
      'SA-11’de 1. vuruşu (kırmızı yanan) hafifçe daha belirgin hissedip 1-2-3-4 şeklinde içinden saymak ritim duygunu çok hızlı oturtur.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 1–2 · Rhythm, Meter & Beat Division (s. 19–41)',
    conceptCheck: [
      {
        q: '60 BPM temposunda her bir dörtlük vuruş kaç saniye sürer?',
        options: ['0.5 saniye', '1.0 saniye', '2.0 saniye'],
        correctIdx: 1,
        explanation: 'BPM = dakikadaki vuruş sayısıdır. T = 60 / 60 = 1.0 saniye. Yani 60 BPM tam saat saniyesidir.',
      },
      {
        q: 'Kodály metodunda 1 vuruşluk dörtlük nota hangi heceyle okunur?',
        options: ['Ta', 'Ti-Ti', 'Ta-a'],
        correctIdx: 0,
        explanation: 'Dörtlük (1 vuruş) = "Ta", iki sekizlik (½+½) = "Ti-Ti", ikilik (2 vuruş) = "Ta-a" olarak okunur.',
      },
    ],
  },

  'read-0-0d-sol-mi': {
    analogy:
      'Çocukların bahçede oynarken söylediği "Na-na-na-na-naa" veya "Guguk" kuşu sesi tam olarak Sol–Mi aralığıdır! İnsan kulağının doğuştan en kolay yakaladığı ilk müzikal mesafe budur.',
    howToStudy: [
      'Önce "Dinle" butonuna bas ve Sol (G4) → Mi (E4) geçişinin melodik rengini kulağına yerleştir.',
      'SA-11’de sağ elinin 3. parmağını (orta) Mi (E4), 5. parmağını (serçe) Sol (G4) üzerine koy.',
      'Gözünle tuşlara bakarak Sol-Mi-Sol-Mi çal, ardından gözünü kapatıp sadece kulağınla tekrar et.',
    ],
    commonMistake:
      'İki nota arasındaki 1 beyaz tuşu (Fa / F4) atlamayı unutmak. Sol ile Mi arasında Fa tuşu boş bırakılır (arada 3 yarım ses vardır).',
    sa11Tip:
      'Sol–Mi aralığını her duyduğunda "Gu-guk" diye kodla; bu, kulak eğitiminin (Relative Pitch) ilk yapı taşıdır.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 11 · Intervals (s. 107–115)',
    conceptCheck: [
      {
        q: 'Sol (G4) ile Mi (E4) arasında kaç yarım ses (semitone) vardır?',
        options: ['2 yarım ses', '3 yarım ses (Küçük Üçlü)', '5 yarım ses'],
        correctIdx: 1,
        explanation: 'G4 (MIDI 67) → E4 (MIDI 64) = 3 yarım seslik mesafedir; buna Küçük Üçlü (Minor 3rd) denir.',
      },
      {
        q: 'Sol (G4) ve Mi (E4) çalarken hangi beyaz tuş arada atlanır?',
        options: ['Re (D4)', 'Fa (F4)', 'La (A4)'],
        correctIdx: 1,
        explanation: 'Notalar sırayla Do–Re–Mi–Fa–Sol’dür; Mi ile Sol arasında Fa tuşu bulunur.',
      },
    ],
  },

  'read-0-1-low-high': {
    analogy:
      'Klavyeyi soldan sağa giden bir sayı doğrusu (X ekseni) gibi düşün: Sol taraf = küçük frekanslar (kalın/bas sesler, büyük çello gibi), Sağ taraf = büyük frekanslar (ince/tiz sesler, küçük flüt gibi).',
    howToStudy: [
      'Sol elinle klavyenin en soluna (F3), sağ elinle en sağına (C6) dokunup ses genişliğini tanı.',
      'Soldan sağa doğru beyaz tuşları sırayla çıkarak sesin adım adım nasıl inceldiğini dinle.',
      'Aşağıdaki uygulamada bas → orta → tiz sırasıyla hedef tuşlara bas.',
    ],
    commonMistake:
      'İnce notaları solda aramak. Klavyede her zaman: SOL = Kalın (Aşağı), SAĞ = İnce (Yukarı).',
    sa11Tip:
      'Casio SA-11 toplam 32 tuşludur (F3’ten C6’ya ~2.5 oktav). Tam ortasındaki beyaz Do (C4) senin pusula noktan olacak.',
    recommendedBookId: 'fiore-math-music',
    bookChapterHint: 'Section 1–2 · Pitch, Frequency & Logarithmic Space',
    conceptCheck: [
      {
        q: 'Bir notanın 1 oktav incesine çıktığında frekansı nasıl değişir?',
        options: ['2 katına çıkar (×2)', '100 Hz artar', 'Yarıya iner (÷2)'],
        correctIdx: 0,
        explanation: 'Her oktav frekansı tam 2 katına çıkarır (ör. A4 = 440 Hz → A5 = 880 Hz). Kulak frekansı logaritmik algılar.',
      },
      {
        q: 'Klavyede sağdan sola doğru ilerlediğinde ses nasıl değişir?',
        options: ['İncelir (tizleşir)', 'Kalınlaşır (pesleşir)', 'Değişmez'],
        correctIdx: 1,
        explanation: 'Sola gittikçe frekans düşer ve ses kalınlaşır (pesleşir).',
      },
    ],
  },

  'read-0-2-black-groups': {
    analogy:
      'Siyah tuşlar klavyenin "sokak tabelalarıdır". Hepsi yan yana eşit olsaydı kaybolurdun; ama 2’li ve 3’lü gruplar halinde dizildikleri için gözün kapalı bile Do ve Fa tuşlarını 1 saniyede bulabilirsin!',
    howToStudy: [
      'SA-11 klavyesine bak ve siyah tuşların 2’li – 3’lü – 2’li – 3’lü tekrar ettiğini gözünle tara.',
      'KURAL 1: Her 2’li siyah grubunun hemen solundaki beyaz tuş DO (C)’dir. Klavyedeki tüm Do’lara bas!',
      'KURAL 2: Her 3’lü siyah grubunun hemen solundaki beyaz tuş FA (F)’dır. Klavyedeki tüm Fa’lara bas!',
    ],
    commonMistake:
      'Tuşların üstüne yapıştırılan etiketlere bağımlı kalmak. İlk günden siyah tuş gruplarını referans alarak Do ve Fa’yı bulursan, hangi piyanoya oturursan otur anında çalarsın.',
    sa11Tip:
      '3D klavyede üstteki "Etiketleri Gizle" butonunu ara sıra kapatıp sadece 2’li siyah gruba bakarak Orta Do’yu bulma egzersizi yap!',
    recommendedBookId: 'beyer-op101',
    bookChapterHint: 'İlk Sayfalar · Klavye Tanıtımı & Nota Yerleri (s. 1–6)',
    conceptCheck: [
      {
        q: '2’li siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş hangisidir?',
        options: ['Fa (F)', 'Do (C)', 'Sol (G)'],
        correctIdx: 1,
        explanation: 'Her 2’li siyah grubunun hemen solundaki beyaz tuş her zaman DO (C)’dir.',
      },
      {
        q: '3’lü siyah tuş grubunun hemen SOLUNDAKİ beyaz tuş hangisidir?',
        options: ['Do (C)', 'Mi (E)', 'Fa (F)'],
        correctIdx: 2,
        explanation: 'Her 3’lü siyah grubunun hemen solundaki beyaz tuş her zaman FA (F)’dır.',
      },
    ],
  },

  'read-0-3-seven-notes': {
    analogy:
      'Müzikte aslında sadece 7 temel isim vardır (haftanın 7 günü gibi: Pazartesi→Pazar biter ve tekrar Pazartesi başlar). Do-Re-Mi-Fa-Sol-La-Si biter ve tekrar Do başlar! İngilizce harf karşılığı ise C-D-E-F-G-A-B’dir.',
    howToStudy: [
      'Önce ezberle: Do=C, Re=D, Mi=E, Fa=F, Sol=G, La=A, Si=B. (Dikkat: A=La, C=Do’dur!)',
      'Orta Do (C4)’ten başlayarak her beyaz tuşa basarken hem Türkçe (Do-Re-Mi...) hem harf (C-D-E...) olarak söyle.',
      'Ters yönde de (Do-Si-La-Sol-Fa-Mi-Re-Do) geriye doğru sayarak in; geri sayabilmek nota okumayı 2 kat hızlandırır.',
    ],
    commonMistake:
      'A harfini Do sanmak! Uluslararası sistemde A = La (440 Hz akort referansı), C = Do’dur.',
    sa11Tip:
      'Klavyede Do–Si arası 7 beyaz + 5 siyah = 12 tuşluk bir tam döngüdür (mod 12). Her 12 yarım seste bir isimler tekrar eder.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Pitch Naming & Keyboard Layout (s. 54–60)',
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
        explanation: '7 doğal nota döngüseldir (mod 7): Si’den sonra yeni oktavın Do’su başlar.',
      },
    ],
  },

  'read-0-4-fingers': {
    analogy:
      'Piyanoda parmak numaraları elleri aynada tuttuğunda simetriktir: Başparmak HER ZAMAN 1, serçe parmak HER ZAMAN 5’tir. Elinin içinde küçük bir tenis topu tutuyormuş gibi hafif kubbe (yuvarlak) durmalıdır.',
    howToStudy: [
      'Sağ elini C4–G4 (Do–Re–Mi–Fa–Sol) üzerine yerleştir: 1=Do, 2=Re, 3=Mi, 4=Fa, 5=Sol.',
      'Bileğini kasmadan, parmaklarını düzleştirmeden uçlarıyla sırayla 1-2-3-4-5 ve geri 5-4-3-2-1 bas.',
      'Özellikle 4. (yüzük) ve 5. (serçe) parmak zayıftır; onların da 1-2-3 kadar net ses çıkarmasına dikkat et.',
    ],
    commonMistake:
      'Tek işaret parmağıyla tüm tuşlara basmak veya parmakları tamamen düz uzatmak. 5 parmak pozisyonu (C Pozisyonu) doğru kas hafızasının temelidir.',
    sa11Tip:
      'SA-11 mini tuşlu olduğu için parmaklarını hafifçe daha toplu tutmak tuşlara temiz basmanı sağlar. Hanon Etüt 1 bunun için mükemmeldir.',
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
      'Porte (dizek) aslında bir X-Y grafiğidir! Yatay eksen (X) = ZAMAN (soldan sağa okunur), Dikey eksen (Y) = FREKANS/PERDE (yukarı çıktıkça ses incelir). Sol Anahtarı (𝄞) ise Y ekseninin kalibrasyon noktasıdır: 2. çizgiyi SOL (G4) olarak sabitler.',
    howToStudy: [
      'Portedeki 5 çizgiyi her zaman AŞAĞIDAN YUKARIYA 1-2-3-4-5 diye say (1. çizgi en alttaki!).',
      'Sol Anahtarının spiral göbeğinin 2. çizgiyi sardığını gör → 2. çizgi = G4 (Sol).',
      'Referans olarak 2. çizgi (Sol4) ve alt ek çizgideki Orta Do (C4) tuşlarını klavyede çal.',
    ],
    commonMistake:
      'Çizgileri yukarıdan aşağıya saymak. Müzik teorisinde çizgiler ve aralıklar HER ZAMAN alttan üste doğru numaralanır (1 en altta, 5 en üstte).',
    sa11Tip:
      'Portede bir nota yukarı çıkıyorsa klavyede SAĞA, aşağı iniyorsa SOLA gideceksin. Bu görsel-motor bağı kurduğunda okuma çok kolaylaşır.',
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
        options: ['Daha sağdaki (ince) bir tuşa basarsın', 'Daha soldaki (kalın) bir tuşa basarsın', 'Daha sert basarsın'],
        correctIdx: 0,
        explanation: 'Portede dikey eksen yükseklik (perde) eksenidir; yukarı = daha tiz = klavyede sağ taraf.',
      },
    ],
  },

  'read-2-lines': {
    analogy:
      'Portenin 5 çizgisi üzerindeki notalar, birer nota atlayarak (3’lü aralıklarla) yukarı çıkar: 1. çizgi Mi, 2. çizgi Sol, 3. çizgi Si, 4. çizgi Re, 5. çizgi Fa. Bunları "Mi-Sol-Si-Re-Fa" (İngilizce: E-G-B-D-F = Every Good Boy Does Fine) şeklinde kodlayabilirsin.',
    howToStudy: [
      'Aşağıdaki uygulamada önce "Adlar Açık" modda Mi-Sol-Si-Re-Fa’yı alttan üste ve üstten alta çal.',
      'Her çizgi notasına basarken çizgi numarasını söyle: "1. çizgi Mi, 2. çizgi Sol, 3. çizgi Si, 4. çizgi Re, 5. çizgi Fa".',
      'Sonra "Adlar Gizli" butonuna basıp sadece çizgi konumuna bakarak tekrar çal!',
    ],
    commonMistake:
      'Çizgi ile aralığı karıştırmak. Çizgi notasında yatay çizgi nota yuvarlağının TAM ORTASINDAN geçer.',
    sa11Tip:
      'Klavyede çizgiden çizgiye geçerken her seferinde 1 beyaz tuş atlarsın (Mi→[Fa atla]→Sol→[La atla]→Si...).',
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
        options: ['Hemen yan yana', 'Arada 1 beyaz tuş atlanır (3’lü aralık)', 'Arada 3 beyaz tuş atlanır'],
        correctIdx: 1,
        explanation: 'Çizgiden çizgiye geçerken aradaki boşluk (aralık) notası atlandığı için klavyede 1 beyaz tuş atlanır.',
      },
    ],
  },

  'read-3-spaces': {
    analogy:
      '4 boşluk (aralık) notasını ezberlemek dünyanın en kolay kısayoludur: Alttan üste harfleri tam olarak İngilizce "FACE" (Yüz) kelimesini yazar! F (Fa) – A (La) – C (Do) – E (Mi).',
    howToStudy: [
      '4 boşluğu alttan üste "F-A-C-E / Fa-La-Do-Mi" diye 3 kez tekrarla.',
      'Aşağıdaki uygulamada önce Adlar Açık, sonra Adlar Gizli şekilde Fa4–La4–Do5–Mi5 çıkıp in.',
      'İpucu: 4’üne aynı anda basıldığında ortaya çıkan ses, sıcak bir Fa Majör 7 (Fmaj7) akorudur!',
    ],
    commonMistake:
      '3. boşluktaki ince Do (C5) ile alt ek çizgideki Orta Do (C4)’ü karıştırmak. C5 portenin içindeki 3. boşluktur, C4 portenin altındadır.',
    sa11Tip:
      'Boşluk notası iki çizginin arasına sıkışır, içinden çizgi geçmez. Gözün "çizgi mi boşluk mu?" ayrımını 0.2 saniyede yapmaya alıştıkça deşifre hızın fırlar.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Treble Clef Spaces (s. 58–62)',
    conceptCheck: [
      {
        q: 'Sol anahtarındaki 4 boşluk (aralık) alttan üste hangi kelimeyi oluşturur?',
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
      'Do Majör gamı bir merdiven gibidir ama basamakların hepsi eşit yükseklikte değildir! 3–4 (Mi–Fa) ve 7–8 (Si–Do) basamakları yarım boydur (aralarında siyah tuş yoktur). Formülü: Tam–Tam–Yarım–Tam–Tam–Tam–Yarım (T–T–Y–T–T–T–Y).',
    howToStudy: [
      'Portede notaların çizgi → boşluk → çizgi → boşluk şeklinde adım adım dizildiğini gör.',
      'Önce "Dinle" ile Do4→Do5→Do4 merdiveninin neşeli/parlak majör tınısını duy.',
      'Piyano geçiş tekniği (başparmak altından geçirme): 1(Do)-2(Re)-3(Mi) sonra 1. parmağı altından geçirip 1(Fa)-2(Sol)-3(La)-4(Si)-5(Do5) ile çık!',
    ],
    commonMistake:
      'Tek oktav çıkarken 5. parmak bitince elini zıplatmak. 3. parmaktan (Mi) sonra başparmağı (1) alttan Fa’ya geçirmek (thumb-under) gerçek piyanist tekniğidir.',
    sa11Tip:
      'SA-11’de Do4→Do5 merdivenini önce 66 BPM metronomla çok yavaş ve pürüzsüz çal; hız kendiliğinden gelecektir.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 6 · Major Scales (s. 69–78)',
    conceptCheck: [
      {
        q: 'Majör gamın evrensel aralık formülü (T = Tam, Y = Yarım) nedir?',
        options: ['T – Y – T – T – Y – T – T', 'T – T – Y – T – T – T – Y', 'T – T – T – Y – T – T – Y'],
        correctIdx: 1,
        explanation: 'Tüm majör gamlar T–T–Y–T–T–T–Y (yarım ses olarak 2-2-1-2-2-2-1) kalıbını izler.',
      },
      {
        q: 'Do Majör gamında arada siyah tuş bulunmayan (yarım ses) iki doğal nota çifti hangisidir?',
        options: ['Do–Re ve Sol–La', 'Mi–Fa ve Si–Do', 'Re–Mi ve Fa–Sol'],
        correctIdx: 1,
        explanation: 'Klavyeye baktığında Mi–Fa ve Si–Do arasında siyah tuş yoktur; bu iki geçiş doğal yarım sestir.',
      },
    ],
  },

  'read-5-ledgers': {
    analogy:
      'Portenin 5 çizgisi bitince notalar bitmez! Defterin kenarı dolduğunda küçük bir ek çizgi çekip devam etmek gibi, sadece o notanın altına veya üstüne minik bir "ek çizgi" (ledger line) konur. Orta Do (C4) bunun en meşhur örneğidir.',
    howToStudy: [
      '3 çapa (referans) noktası ezberle: Alt 1. ek çizgi = Orta Do (C4), Üst 1. ek çizgi = La5 (A5), Üst 2. ek çizgi = İnce Do (C6).',
      'Diğer ek çizgili notaları sıfırdan saymak yerine bu çapalara göre komşulukla (1 adım yukarı/aşağı) oku.',
      'Aşağıdaki alıştırmada kalın F3–C4 ve ince A5–C6 bölgelerini porteden takip ederek çal.',
    ],
    commonMistake:
      'Ek çizgileri her seferinde 1. çizgiden tek tek saymak. Bunun yerine C4 (alt 1. ek çizgi) ve A5 (üst 1. ek çizgi) çapalarını ezberle!',
    sa11Tip:
      'SA-11’in en kalın tuşu Fa3 (alt 3. ek çizginin altı) ve en ince tuşu Do6 (üst 2. ek çizgi) bu adımda tamamen haritalanmış olur.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Ledger Lines (s. 57–60)',
    conceptCheck: [
      {
        q: 'Sol anahtarında portenin hemen altındaki 1. ek çizgide hangi nota bulunur?',
        options: ['Orta Do (C4)', 'Mi (E4)', 'Sol (G4)'],
        correctIdx: 0,
        explanation: 'Orta Do (C4) portenin altındaki ilk kısa ek çizginin tam ortasında oturur.',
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
      'Diyez (♯) bir tuşu sağa (+1 yarım ses, bir merdiven yukarı), Bemol (♭) sola (-1 yarım ses, bir merdiven aşağı) kaydırır. Natürel (♮) ise "iptal et, doğal beyaz tuşa dön" tuşudur.',
    howToStudy: [
      'Önce C4 → C♯4 (hemen sağındaki siyah tuş), sonra F4 → F♯4, G4 → G♯4 geçişlerini çal ve gergin kromatik rengi dinle.',
      'Ölçü kuralını unutma: Bir ölçüde bir notaya ♯ konursa, o ölçü bitene kadar aynı notanın hepsi ♯ çalınır; yeni ölçüde kendiliğinden iptal olur.',
      'Anarmonik eşdeğerliği gör: C♯ (Do diyez) ile D♭ (Re bemol) klavyede tamamen AYNI siyah tuştur!',
    ],
    commonMistake:
      'Diyez işaretini sadece siyah tuş sanmak! Örneğin Mi diyez (E♯), Mi’nin 1 yarım ses sağı olduğu için beyaz Fa (F) tuşudur.',
    sa11Tip:
      'Siyah tuşlara basarken parmaklarını hafifçe klavyenin iç tarafına doğru ilerlet ki bileğin bükülmesin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 5 · Accidentals & Enharmonic Equivalence (s. 63–68)',
    conceptCheck: [
      {
        q: 'Bir notanın önüne Diyez (♯) geldiğinde klavyede ne yaparsın?',
        options: [
          '1 yarım ses (en yakın tuş) SAĞA kayarsın',
          '1 yarım ses SOLA kayarsın',
          '1 tam oktav yukarı çıkarsın',
        ],
        correctIdx: 0,
        explanation: 'Diyez (♯) perdeyi +1 yarım ses (semitone) yükseltir; yani hemen sağdaki en yakın tuşa basılır.',
      },
      {
        q: 'C♯ (Do diyez) ile D♭ (Re bemol) klavyede nasıl bir ilişkiye sahiptir?',
        options: [
          'Farklı iki siyah tuştur',
          'Aynı tuştur (anarmonik eşdeğer)',
          'Aralarında 1 tam ses vardır',
        ],
        correctIdx: 1,
        explanation: '12-TET eşit temperamanda C♯ ve D♭ aynı frekansa ve aynı siyah tuşa karşılık gelir.',
      },
    ],
  },

  'read-7-intervals': {
    analogy:
      'İyi bir okuyucu notaları harf harf ("D-O, S-O-L") hecelemez; şekiller arasındaki MESAFEYİ (aralığı) görür! Çizgiden komşu boşluğa = 2’li (yan tuş), çizgiden çizgiye = 3’lü (1 tuş atla), çizgiden 2 çizgi yukarı = 5’li!',
    howToStudy: [
      'Aşağıdaki alıştırmada Do4’ü sabit tutup sırayla 2’li (Re), 3’lü (Mi), 4’lü (Fa), 5’li (Sol) ve Oktav (Do5) aralıklarını çal.',
      'Her aralığın "duygusal rengini" dinle: 5’li (Do–Sol) çok güçlü ve açık (Star Wars başlangıcı gibi), 3’lü (Do–Mi) sıcak ve neşelidir.',
      'Gözünle portede iki nota arasındaki görsel boşluğu (şekli) klavyedeki parmak açıklığınla eşleştir.',
    ],
    commonMistake:
      'Aralık sayarken başlangıç notasını 0 diye saymak! Müzikte başlangıç notası 1 sayılır: Do(1)–Re(2)–Mi(3) = 3’lü aralık.',
    sa11Tip:
      'Do–Sol (Tam 5’li, 3:2 frekans oranı) ve Do–Mi–Sol (Majör Akor) modern müziğin ve eşliklerin omurgasıdır.',
    recommendedBookId: 'fiore-math-music',
    bookChapterHint: 'Intervals, Modular Arithmetic (Z₁₂) & Consonance',
    conceptCheck: [
      {
        q: 'Do4 ile Sol4 arasındaki aralığın adı ve yarım ses sayısı nedir?',
        options: ['Tam 4’lü (5 yarım ses)', 'Tam 5’li (7 yarım ses)', 'Büyük 3’lü (4 yarım ses)'],
        correctIdx: 1,
        explanation: 'Do(1)-Re(2)-Mi(3)-Fa(4)-Sol(5) = Tam 5’li; kromatik olarak 7 yarım sestir (frekans oranı ≈ 3:2).',
      },
      {
        q: 'Portede bir nota çizgide, sonraki nota hemen bir üstteki çizgideyse bu hangi aralıktır?',
        options: ['2’li aralık', '3’lü aralık', '4’lü aralık'],
        correctIdx: 1,
        explanation: 'Çizgi → çizgi (veya boşluk → boşluk) geçişleri her zaman 3’lü aralıktır.',
      },
    ],
  },

  'read-8-durations': {
    analogy:
      'Nota süreleri tam bir ikili (binary) bölme ağacıdır: 1 bütün pizza (Birlik = 4 vuruş) → 2 yarım (İkilik = 2 vuruş) → 4 çeyrek (Dörtlük = 1 vuruş) → 8 dilim (Sekizlik = ½ vuruş). Notanın yanındaki nokta ise süresini kendi yarısı kadar (+%50) uzatır!',
    howToStudy: [
      'Aşağıdaki 5 süre kartının her birindeki Play (▶) butonuna bas ve 4 vuruş → 2 vuruş → 1 vuruş → ½ vuruş farkını duy.',
      'Metronomu 72 BPM’de aç: Birlik notada 1-2-3-4 boyunca tuşu bırakma; İkilikte 1-2 tut; Dörtlükte her tıkta bas.',
      'Sekizliklerde "1-ve-2-ve-3-ve-4-ve" diye sayarak her vuruşa iki eşit nota sığdır.',
    ],
    commonMistake:
      'Birlik veya ikilik notaya basıp hemen parmağını kaldırmak! Tuş ne kadar süre basılı kalırsa nota o kadar süre duyulur.',
    sa11Tip:
      'İçi BOŞ notalar her zaman uzundur (4 veya 2 vuruş), içi DOLU notalar daha kısadır (1 veya ½ vuruş). Görsel olarak saniyesinde ayırt edebilirsin.',
    recommendedBookId: 'mount-fundamentals',
    bookChapterHint: 'Chapter 1–3 · Note Values, Dots & Simple Meters (s. 19–47)',
    conceptCheck: [
      {
        q: 'Noktalı ikilik nota (𝅗𝅥.) toplam kaç vuruş sürer?',
        options: ['2.5 vuruş', '3 vuruş', '4 vuruş'],
        correctIdx: 1,
        explanation: 'İkilik nota = 2 vuruş; yanındaki nokta kendi değerinin yarısını (+1 vuruş) ekler → 2 + 1 = 3 vuruş.',
      },
      {
        q: '4/4’lük bir ölçüde 2 adet dörtlük nota çaldıysan, ölçüyü tamamlamak için geriye kaç vuruş kalır?',
        options: ['1 vuruş', '2 vuruş', '4 vuruş'],
        correctIdx: 1,
        explanation: '4/4 ölçüde toplam 4 dörtlük vuruş vardır: 4 − 2 = 2 vuruş (ör. 1 ikilik veya 2 dörtlük daha).',
      },
    ],
  },

  'read-9-measure': {
    analogy:
      'Araba kullanırken tamponunun hemen önüne değil, 50 metre ilerisine bakarsın. Nota deşifresinde de (Look-Ahead) 1. notayı çalarken gözün şimdiden 2. notaya bakmalıdır!',
    howToStudy: [
      'Önce "Seviye 1 (5 Tuş)" seç, sağ elini C4–G4 pozisyonuna koy ve eline BAKMADAN porteye odaklan.',
      'Başlamadan önce 4 notayı kafanda 1 saniye tarayıp yönlerini gör (yukarı mı çıkıyor, aşağı mı iniyor?).',
      'Hata yaparsan durma; sakin tempoda art arda 3 ölçüyü temiz bitirmeye odaklan.',
    ],
    commonMistake:
      'Her notadan sonra kafayı indirip klavyeye bakmak, sonra portede kaldığı yeri kaybetmek. 5 parmak pozisyonunda eline bakmadan çalmaya alış!',
    sa11Tip:
      'Önce "3D İpucu Açık" ile 2 tur çalış, sonra "3D İpucu Kapalı" ve "Adlar Gizli" modda gerçek deşifre refleksini test et.',
    recommendedBookId: 'beyer-op101',
    bookChapterHint: 'Beyer Op. 101 · Etüt 1–30 (İlk 28 Sayfa Hızlı Sürüm)',
    conceptCheck: [
      {
        q: 'Akıcı nota okumanın (sight-reading) altın kuralı "Look-Ahead" ne demektir?',
        options: [
          'Şarkıyı tamamen ezberleyip notaya hiç bakmamak',
          'Mevcut notayı çalarken gözün bir sonraki notayı önceden okuması',
          'Mümkün olan en yüksek hızda çalmak',
        ],
        correctIdx: 1,
        explanation: 'Gözün 1–2 nota önden gitmesi, beynin parmak komutunu zamanında hazırlamasını ve duraksamadan çalmanı sağlar.',
      },
      {
        q: 'Yeni bir 4-notalık ölçüyü çalmadan önce ilk neye bakmalısın?',
        options: [
          'İlk notaya ve notaların yukarı/aşağı genel şekline (konturuna)',
          'Sadece en son notaya',
          'Klavyenin markasına',
        ],
        correctIdx: 0,
        explanation: 'İlk notayı bulup gerisini aralık/kontur (yukarı-aşağı hareket) olarak okumak en hızlı yöntemdir.',
      },
    ],
  },

  'read-10-quiz': {
    analogy:
      'Bu adım senin mezuniyet laboratuvarın! İki kasını ayrı ayrı ölçer: 1) Görsel Deşifre (göz → beyin → parmak), 2) Kulak Eğitimi (kulak → beyin → parmak). Her gün 3 dakika bu sınavı yapmak seni birkaç haftada nota okur-yazar yapar.',
    howToStudy: [
      'Önce "Görsel Nota Sınavı · Seviye 1" ile art arda 5 doğru seri (streak) yakala.',
      'Ardından "Adlar Gizli" ve "3D İpucu Kapalı" yapıp Seviye 2’ye (1 tam oktav) geç.',
      'Son olarak "Kulak Eğitimi (Ear Training)" moduna geç: sesi dinle, tuşa bakmadan kulağınla bulmaya çalış!',
    ],
    commonMistake:
      'Kulak eğitiminde ilk yanlışta moral bozmak. İlk tuşa basıp "duyduğum ses bundan daha ince mi kalın mı?" diye yön bulmak kulağı eğitmenin en bilimsel yoludur.',
    sa11Tip:
      'Bu sınavda %90+ doğruluk yakaladığında artık sol menüdeki "Klavye Eğitimi" sekmesinden 20 meşhur eseri gerçek notalarıyla çalmaya tamamen hazırsın!',
    recommendedBookId: 'beyer-op101',
    bookChapterHint: 'Beyer Op. 101 & Hanon Part I Günlük Pratik',
    conceptCheck: [
      {
        q: 'Kulak eğitiminde (Relative Pitch) çalınan bir notayı bulmanın en etkili yolu nedir?',
        options: [
          'Rastgele tüm tuşlara basmak',
          'Referans notaya (ör. Orta Do) göre duyduğun sesin daha ince mi kalın mı ve kaç adım uzak olduğunu karşılaştırmak',
          'Sadece çok yüksek sesle dinlemek',
        ],
        correctIdx: 1,
        explanation: 'Göreceli perde (Relative Pitch), bir referans sese göre aralıkları tanıma becerisidir ve herkes tarafından öğrenilebilir.',
      },
      {
        q: '18 adımlı Temel Eğitimi bitirdikten sonra günlük en verimli çalışma rutini nedir?',
        options: [
          'Haftada bir kez 3 saat çalışmak',
          'Her gün 15–20 dk (5 dk Hanon ısınma + 5 dk deşifre/Beyer + 10 dk şarkı)',
          'Sadece teoriyi okuyup klavyeye hiç dokunmamak',
        ],
        correctIdx: 1,
        explanation: 'Motor hafıza ve işitsel algı uyku sırasında pekişir; her gün kısa ve düzenli pratik, haftada bir uzun pratikten çok daha etkilidir.',
      },
    ],
  },
};
