# SA-11 Studio — Proje Devir Notları (`NOTLAR.md`)

> **Son Güncelleme:** 2026-12-07  
> **Proje Kökü (Güncel):** `C:\Users\safak\Desktop\Projeler\Music Maker` *(önceden `C:\Users\safak\Desktop\Music Maker` idi, taşındı)*  
> **GitHub Deposu:** `https://github.com/SafakSahinn/casio-sa11-studio` (Dal: `main`, son bilinen commit: `d6aebc2`)  
> **Canlı Site (GitHub Pages):** `https://safaksahinn.github.io/casio-sa11-studio/`

---

## 1. Proje Nedir, Amacı Ne, Kim İçin?

**SA-11 Studio**, kullanıcının sahip olduğu **Casio SA-11** (32 mini tuşlu, `F3–C6`, 100 tonlu, 4 ses polifonili) klavyesi için geliştirilmiş kapsamlı bir **müzik eğitimi, canlı etkileşimli 3D klavye, kayıt/temizleme stüdyosu ve 16-adımlı Music Maker** web uygulamasıdır.

- **Donanım Kurulumu:** Casio SA-11'in 3.5 mm kulaklık/çıkış jakı, bir 3.5 mm AUX kablosu ile PC anakartının **mavi Line-In girişine** (`Line In (Realtek(R) Audio)`) bağlanır. Uygulama Web Audio API ile gerçek zamanlı ses yakalar, basılan tuşu anında algılar ve 3D klavyede **kırmızı** yakar (eğitimdeki hedef tuş ise **mavi** yanar).
- **Hedef Kullanıcı Profili:**
  - Müzik bilgisi **sıfırdan** başlayan, bunu ciddi bir **hobi** olarak eksiksiz öğrenmek isteyen kullanıcı.
  - Kullanıcı gelecekte **yüksek mühendis** olacak teknik bir zihne sahip; ancak **ana konu anlatımlarının ve müzik arayüzlerinin dışarıdan/müzik dışı herkesin anlayabileceği kadar sade, sıcak ve jargonsuz** olmasını istiyor.
  - Mühendislik/fizik/matematik ve aktif filtre (DSP) detaylarını ise **isteğe bağlı açılır panellerde** (`Meraklısına: Fizik, Dalga & Matematik` ve `Gelişmiş Ses Mühendisliği & DSP Paneli`) görmek istiyor.

---

## 2. Teknolojiler, Klasör Yapısı ve Önemli Dosyalar

### Teknoloji Yığını
- **Frontend:** React `18.3.1`, TypeScript `5.6.3`, Vite `6.0.1` (`base: './'`), Three.js `0.170.0` (3D Casio SA-11 modeli + `OrbitControls`), Lucide React `0.460.0`, Web Audio API (gerçek zamanlı pitch algılama, filtreleme, sentezleyici ve WAV dışa aktarma).
- **Backend (Opsiyonel / Yerel DSP Sunucusu):** Python FastAPI (`>=0.110`), Uvicorn, NumPy, SciPy (`scipy.signal` sıfır-fazlı `sosfiltfilt` aktif filtre tasarımı ve WAV temizleme).  
  *Not:* GitHub Pages gibi statik ortamlarda backend olmadığından `frontend/src/audio/localDspFallback.ts` otomatik olarak tarayıcı içi sıfır-fazlı DSP yedeğine geçer.
- **Yayın (CI/CD):** `.github/workflows/deploy.yml` — `main` dalına her push'ta `frontend` klasöründe `npm ci && npm run build` çalıştırır ve `frontend/dist` çıktısını GitHub Pages'e yayınlar.

### Klasör Yapısı ve Önemli Dosyalar
```text
Music Maker/
├── NOTLAR.md                              # Bu devir dosyası
├── .github/workflows/deploy.yml           # GitHub Pages otomatik build & deploy
├── docs/
│   ├── Casio_SA-11_Manual.pdf             # Resmi Casio SA-11 kullanım kılavuzu
│   └── books/                             # 4 akademik/kamu malı PDF + 2 Hızlı Başlangıç (Part I) PDF
│       ├── Andre_Mount_Fundamentals_Function_and_Form.pdf (21.2 MB, 820s, CC-BY-SA)
│       ├── Andre_Mount_Part1_Fundamentals_Fast.pdf        (2.9 MB, ilk 148s — hızlı açılış)
│       ├── Thomas_Fiore_Music_and_Mathematics.pdf         (0.24 MB, 36s, Univ. of Michigan)
│       ├── Ferdinand_Beyer_Op101_Piano_Method.pdf         (9.8 MB, 88s, Public Domain)
│       ├── Ferdinand_Beyer_Op101_Part1_Fast.pdf           (2.9 MB, ilk 28s — hızlı açılış)
│       └── Hanon_Virtuoso_Pianist_Part1_Mutopia.pdf       (0.53 MB, 21s, Public Domain)
├── backend/
│   ├── requirements.txt                   # fastapi, uvicorn, numpy, scipy, python-multipart
│   ├── main.py                            # FastAPI REST API (/api/health, /api/dsp/*)
│   └── dsp_engine.py                      # SciPy aktif filtre tasarımı & WAV temizleme (doğrulanmadı: son oturumda değiştirilmedi)
└── frontend/
    ├── package.json                       # Vite + React + Three.js bağımlılıkları ve scriptler
    ├── vite.config.ts                     # base: './', port 5173, /api -> 127.0.0.1:8000 proxy
    ├── public/
    │   ├── Casio_SA-11_Manual.pdf         # Canlı sitede ./Casio_SA-11_Manual.pdf olarak sunulur
    │   └── books/                         # docs/books/ ile birebir senkronize PDF kopyaları
    └── src/
        ├── App.tsx                        # Ana uygulama kabuğu, sol menü, 50 Hz pitch döngüsü (2-kare histerezis), Tam Ekran Çalışma Modu
        ├── styles/theme.css               # Aydınlık, sakin modern tema (Notion/Apple tarzı), .segmented-control
        ├── audio/
        │   ├── audioEngine.ts             # Web Audio Line-In, 32-tuş Goertzel Spectral Comb, YIN kalibrasyon, WAV encoder
        │   ├── synthEngine.ts             # Dahili çok-enstrümanlı Web Audio sentezleyici
        │   ├── dspClient.ts               # FastAPI + localDspFallback otomatik geçiş istemcisi
        │   └── localDspFallback.ts        # Tarayıcı içi sıfır-fazlı SOS aktif filtre yedeği
        ├── data/
        │   ├── sa11Data.ts                # 32 tuş (F3–C6), 100 ton (00–99), 12 klavye dersi, 20 meşhur şarkı
        │   ├── academicCurriculum.ts      # 24 adımlı eksiksiz müfredat (5 aşama) + 4 PDF kitap kataloğu
        │   └── beginnerStudyGuides.ts     # 24 adımın tamamı için 3 bölümlü sade konu anlatımı, analoji, 3 adımlı plan, 2 soruluk Mini Kavram Testi
        └── components/
            ├── CasioSA11_3D.tsx           # Etkileşimli 3D Casio SA-11 (sabit/gizle, sürükle-büyüt, tıklanabilir TONE 0-9, sade üst bar + açılır Ayarlar)
            ├── NoteReadingLab.tsx         # "Temel Eğitim" sekmesi (24 adım, birleşik üst bar, Tam Ekran Modu, uygulama içi hızlı PDF okuyucu, Meraklısına paneli)
            ├── CuriosityVisualLab.tsx     # Saf SVG interaktif grafikler: Dalga vs Gürültü, Harmonik+ADSR, Dalga Girişimi, 12-TET, tıklanabilir Beşliler Çemberi, Ritim Ağacı
            ├── MusicStaffSVG.tsx          # Canlı Sol Anahtarı porte (dizek) ve nota süreleri çizimi
            ├── EducationPanel.tsx         # "Klavye Eğitimi" sekmesi (12 ders, 20 eser, Günlük Çalışma, 100 ton)
            ├── DailyCoachPanel.tsx        # Günlük pratik ve akor/gam yardımcısı
            ├── RecordStudioPanel.tsx      # "Kayıt Stüdyosu" (4 müzisyen profili + tam genişlikli açılır DSP/Bode paneli)
            ├── MusicMakerPanel.tsx        # "Music Maker" (16-adımlı davul/melodi, canlı klavye kaydı, 3 hazır melodi, WAV indir)
            └── HardwareGuidePanel.tsx     # "Line-In & Kılavuz" (bağlantı rehberi & Casio SA-11 PDF kılavuzu)
```

---

## 3. Kurulum, Çalıştırma, Test ve Derleme Komutları

> **Kabuk Notu:** Kullanıcının sistemi Windows (PowerShell 5.1). Komut bağlarken `&&` yerine `;` kullanın.

### Frontend Kurulum & Geliştirme Sunucusu
```powershell
cd "C:\Users\safak\Desktop\Projeler\Music Maker\frontend"
npm install
npm run dev
# http://localhost:5173
```

### Opsiyonel Python FastAPI DSP Backend
```powershell
cd "C:\Users\safak\Desktop\Projeler\Music Maker\backend"
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# http://127.0.0.1:8000/api/health
```

### Sıkı TypeScript Kontrolü ve Üretim Derlemesi (Her Commit Öncesi Zorunlu!)
```powershell
cd "C:\Users\safak\Desktop\Projeler\Music Maker\frontend"
npx tsc --noEmit --noUnusedLocals --noUnusedParameters
npm run build
```

### Canlıya Alma (GitHub Pages)
`main` dalına `git push origin main` yapıldığında `.github/workflows/deploy.yml` otomatik çalışır (~30–40 sn). Durumu kontrol etmek için:
```powershell
gh run list --repo SafakSahinn/casio-sa11-studio --limit 2
```

### DSP Algılama Algoritması Stres Testi
`detectKeySpectralComb` için harici bir test runner kurulu değildir (doğrulanmadı: `package.json` içinde `test` scripti yok). Değişiklik yapıldığında Node.js ile 32 tuş (`MIDI 53..84`) × 8 harmonik/akort profili (`256` senaryo) + beyaz gürültü testi çalıştırılmalıdır.

---

## 4. Şu Ana Kadar Yapılanlar ve Önemli Mimari Kararlar

1. **5 Ana Sekme Mimarisi (`App.tsx`):**
   - `Temel Eğitim` (`basics`), `Klavye Eğitimi` (`education`), `Kayıt Stüdyosu` (`record`), `Music Maker` (`maker`), `Line-In & Kılavuz` (`hardware`).
   - **Kritik Karar:** Eskiden ayrı bir `Aktif Filtre Lab` menü sekmesi vardı ve **kullanıcı isteğiyle kaldırıldı — tekrar ayrı sekme olarak ekleme!** Mühendislik DSP ayarları artık sadece `Kayıt Stüdyosu` içindeki isteğe bağlı açılır tam genişlikli panelde yer alır.
2. **24 Adımlı Eksiksiz Müzik Müfredatı (`academicCurriculum.ts` + `beginnerStudyGuides.ts`):**
   - Sıfırdan başlayıp 5 aşamada tamamlanır: (1) Ses & Ritim, (2) Klavye & Parmaklar, (3) Porte, Sol Anahtarı, Gam, Aralıklar & Süreler, (4) Ölçü Deşifresi & Kulak Sınavı, (5) Bas/Fa Anahtarı, Minör Gamlar, Beşliler Çemberi, Üçlü/Yedili Akorlar, Fonksiyonel Armoni (`I–IV–V7–I`) ve İfade/Form.
   - Her adımda: Günlük hayat analojisi, 3 bölümlü sade konu anlatımı, 3 adımlı çalışma planı, sık yapılan hata, SA-11 ipucu, 2 soruluk Mini Kavram Testi ve isteğe bağlı açılan `Meraklısına` görsel laboratuvarı (`CuriosityVisualLab.tsx`).
3. **Yerel PDF Kütüphanesi ve Hızlı Başlangıç Sürümleri (`docs/books/` & `frontend/public/books/`):**
   - Yalnızca yasal açık erişimli (CC-BY-SA / `.edu`) veya kamu malı (IMSLP / Mutopia) 4 akademik kitap eklendi.
   - `Andre Mount` (21.2 MB) ve `Beyer Op. 101` (9.8 MB) tarayıcıda yavaş açıldığı için **2.9 MB'lık Hızlı Başlangıç (Part I)** PDF'leri üretildi ve uygulama içi gömülü `76vh` PDF okuyucu + yerel indirme butonu eklendi.
4. **Ses İşleme & Pitch Algılama Mimarisi (`audioEngine.ts` + `App.tsx`):**
   - Pitch algılama yolu (`65 Hz – 4800 Hz`) ile Monitör/Kayıt yolu (`30 Hz – 14 kHz`) birbirinden ayrılmıştır; böylece dinleme/kayıt sesi boğuklaşmaz.
   - Canlı çalımda 32 tuşlu sağ-ağırlıklı Goertzel Spektral Tarak (`SPECTRAL_WIN_4096`, `exp(-2.6 * (1 - i / N))`) + `50 Hz` tarama + **2 karelik (~40 ms) açma/bırakma histerezisi** kullanılır.
   - Kalibrasyonda (en sol beyaz tuş `F3` tutulurken) 10 karelik medyan YIN kullanılır.
5. **Müzisyen Öncelikli + Sade Arayüz:**
   - 3D klavyenin 14 butonlu eski araç çubuğu 4 temel butona + açılır `Ayarlar` şeridine indirildi.
   - `Temel Eğitim` ve `Klavye Eğitimi` tek satırlık `.segmented-control` çubuğuna kavuşturuldu.
   - `Kayıt Stüdyosu` 4 hazır müzisyen profili (`Doğal & Sıcak Piyano`, `Berrak Stüdyo`, `Sıcak Vintage / Lo-Fi`, `Güçlü Gürültü Temizliği`) + tam genişlikli açılır DSP/Bode paneli olarak tasarlandı.

---

## 5. Şu An Yarım Kalan İş / Nerede Kaldık?

- **Aktif yarım kalan kod değişikliği yok.** Son commit (`d6aebc2`) derlenmiş, GitHub'a pushlanmış ve GitHub Pages'te başarıyla yayınlanmıştır (`DEPLOY_EXIT=0`).
- **Tek bekleyen işlem:** Bu `NOTLAR.md` dosyasının `git add NOTLAR.md`, `git commit` ve `git push` edilmesi (önceki agent'ın terminal oturumu taşınan eski klasöre bağlı olduğu için commit kullanıcıya / yeni agent'a bırakıldı).

---

## 6. Sıradaki Adımlar (Öncelik Sırasıyla)

1. **`NOTLAR.md`'yi Commit Et:** `C:\Users\safak\Desktop\Projeler\Music Maker` içinde `git status` kontrol edip `NOTLAR.md`'yi commitle ve `origin main`'e gönder.
2. **Gerçek Casio SA-11 Donanımıyla Uçtan Uca Test (Kullanıcıyla Birlikte):**
   - Son yapılan `05879b5` (alt-oktav `secondScore` düzeltmesi) ve `c12aa71` (Önce Dinle / 3D İpucu / Müfredat sayacı) değişikliklerinin gerçek Line-In bağlantısıyla tüm 32 tuşta (`F3–C6`) gecikmesiz ve hatasız çalıştığını doğrula.
3. **Kapsam İçi Sıradaki Geliştirme Fikirleri (Kullanıcı Onayına Göre):**
   - **Adım 19 (Fa / Bas Anahtarı) için gerçek Fa Anahtarı Porte Çizimi (`MusicStaffSVG.tsx`):** Şu an `MusicStaffSVG` sadece Sol Anahtarı çiziyor; `clef?: 'treble' | 'bass'` desteği eklenerek Adım 19 doğrudan Fa anahtarlı portede çalıştırılabilir.
   - **Akor Algılama / Polifonik Pratik (Adım 22–23):** Şu an `detectKeySpectralComb` tek baskın tuş döndürüyor; çoklu tepe (multi-peak) desteğiyle Do–Mi–Sol gibi 3 sesli akorları aynı anda basarak doğrulama eklenebilir.
   - **Bundle Code-Splitting (`vite.config.ts`):** `dist/assets/index-*.js` şu an ~978 kB (`three.js` dahil); `manualChunks` ile `three` ayrı chunk'a bölünerek ilk açılış hızlandırılabilir.
   - **Otomatik Birim Testi (`vitest`):** `audioEngine.ts` içindeki `detectKeySpectralComb` ve `detectPitchYIN` için 256 senaryoluk testin kalıcı test dosyasına alınması.

---

## 7. Bilinen Hatalar, Tuzaklar ve Denenip İşe Yaramayan Yollar

- **TUZAK 1 — YIN Algoritmasına `2 * tau` Alt-Harmonik Kontrolü EKLEME:** Periyodik dalgalarda 1 oktav aşağı zıplamaya yol açtığı için daha önce kaldırıldı. Standart ilk yerel minimum (`yin[tau] < threshold`) korunmalıdır.
- **TUZAK 2 — Alt-Oktav Korumasında `secondScore` Yeniden Hesaplanmazsa Kalın Tuşlar Reddedilir:** `detectKeySpectralComb` içinde `bestIdx` alt oktava (`subIdx = bestIdx - 12`) kaydırıldığında `secondScore`, hem `bestIdx` hem de eski `octaveShiftedFrom` hariç tutularak yeniden hesaplanmalıdır (aksi halde `separation = 1.00` çıkıp `F3–E4` tuşlarını `null` döndürür; `05879b5` ile düzeltildi).
- **TUZAK 3 — `filteredAnalyser` ile `monitorGain`/`recorderNode` Aynı Dar Bandı Paylaşmamalı:** Pitch için `65–4800 Hz` bant geçiren filtre kullanılır; kayıt ve monitör sesi mutlaka ayrı `30 Hz–14 kHz` dalından beslenmelidir.
- **TUZAK 4 — `setTimeout` İle Önizleme Çalarken Zamanlayıcıları Takip Et:** `NoteReadingLab.tsx` içinde `demoTimersRef` ve `previewTimerRef` kullanılıyor; temizlenmezse "Önce Dinle"ye art arda basıldığında sesler üst üste biner (`c12aa71` ile düzeltildi).
- **TUZAK 5 — `userPlayedMidis[0]` Yerine `newlyPressed` Kenar Algılaması Kullan:** Aynı notayı art arda basma (`[60, 60, 60]`) veya çakışan tuşlarda `userPlayedMidis[0]` yeni tuşu kaçırır; her zaman önceki `Set<number>` ile farkı (`newlyPressed`) kontrol et.
- **TUZAK 6 — Kısmi Commit Yapma:** Tüm değişen frontend dosyalarını birlikte stage et; aksi halde GitHub Actions `tsc && vite build` adımı eksik dosya/export nedeniyle kırılır.
- **TUZAK 7 — Dar 330px Sol Kolonun İçine Çok Sütunlu Açılır Form Koyma:** `RecordStudioPanel` gibi yerlerde açılır gelişmiş paneller ana 2 sütunlu grid'in dışına, tam genişlikli (`100%`) blok olarak yerleştirilmelidir ve tüm `<input>`/`<select>` elemanlarında `minWidth: 0` bulunmalıdır.
- **TUZAK 8 — Windows'ta PDF İndirme & `archive.org` / `abdn.ac.uk`:** Bu ağda `abdn.ac.uk` ve bazı `archive.org` sunucuları zaman aşımına uğrayabiliyor; `curl.exe --ssl-no-revoke` gerekebilir. GitHub 100 MB tek dosya sınırına dikkat et (mevcut tüm PDF'ler `docs/books/` ve `frontend/public/books/` içinde senkronize tutulmalıdır).

---

## 8. Kullanıcı Çalışma Tercihleri ve Projeye Özel Kurallar

- **İletişim Dili:** Kısa, net, gereksiz uzatmadan **Türkçe**.
- **Anlatım Tonu (Eğitim İçerikleri):** Ana ders anlatımları ve müzik arayüzleri **herkesin (sıfır müzik + sıfır mühendislik bilgisiyle) anlayabileceği** sade, sıcak ve örnekli dilde olmalı. Fizik, dalga grafikleri, matematik ve aktif filtre detayları **isteğe bağlı açılır (`Meraklısına` / `Gelişmiş Ses Mühendisliği`)** panellerde sunulmalı.
- **Tasarım Dili:** Aydınlık, ferah, sakin, Notion / Apple benzeri açık tema (`#ffffff`, `#f4f6f9`, `#3d5afe` vurgu). Üst üste yığılmış kalabalık araç çubuklarından kaçın; `segmented-control` ve açılır ayar şeritlerini tercih et.
- **Telif & Kaynak Kuralı:** Sisteme yalnızca yasal açık lisanslı (CC-BY / CC-BY-SA), yazar onaylı ücretsiz veya kamu malı (Public Domain / IMSLP / Mutopia) PDF kitaplar ekle; telifli korsan kaynak ekleme.
- **Kod & Commit Kuralları:**
  - Commit mesajları İngilizce conventional commits formatında (`feat(...): ...`, `fix(...): ...`, `style(...): ...`).
  - Her commit öncesinde `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` ve `npm run build` sıfır hatayla geçmeli.
  - `main` dalına push sonrası GitHub Actions deploy sonucunu doğrula.
  - `localStorage` anahtarı (`sa11_studio_state_v1` — doğrulanması için `App.tsx`'e bakınız) ile tutulan ders ilerlemelerini bozmamak için mevcut `read-*` ders ID'lerini değiştirme.
