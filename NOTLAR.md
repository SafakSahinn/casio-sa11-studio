# SA-11 Studio — Proje Devir Notları (`NOTLAR.md`)

> **Son Güncelleme:** 2026-12-09  
> **Proje Kökü (Güncel):** `C:\Projeler\Music Maker` *(taşındı; eski kullanıcı dizini yolu artık geçersizdir)*  
> **GitHub Deposu:** `https://github.com/SafakSahinn/casio-sa11-studio` (Dal: `main` — 44 Adımlı 8 Aşamalı Müfredat, Çift Porte, İnteraktif Kulak/Melodik Dikte/Ritim/PLR/Mod Laboratuvarları, Polifonik Akor Algılama & Birim Test paketi dahil)  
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
│   └── dsp_engine.py                      # SciPy aktif filtre tasarımı & sıfır-fazlı sosfiltfilt WAV temizleme
└── frontend/
    ├── package.json                       # Vite + React + Three.js bağımlılıkları ve scriptler (dev, build, preview, test)
    ├── vite.config.ts                     # base: './', port 5173, manualChunks (three/react/icons), /api -> 127.0.0.1:8000 proxy
    ├── scripts/
    │   └── run-tests.mjs                  # Sıfır dış bağımlılıklı test çalıştırıcı (yerel tsc + Node node:test)
    ├── public/
    │   ├── Casio_SA-11_Manual.pdf         # Canlı sitede ./Casio_SA-11_Manual.pdf olarak sunulur
    │   └── books/                         # docs/books/ ile birebir senkronize PDF kopyaları
    └── src/
        ├── App.tsx                        # Ana uygulama kabuğu, sol menü, 50 Hz monofonik/polifonik algılama döngüsü (2-kare histerezis), Tam Ekran Modu
        ├── styles/theme.css               # Aydınlık, sakin modern tema (Notion/Apple tarzı), .segmented-control
        ├── audio/
        │   ├── audioEngine.ts             # Web Audio Line-In, 32-tuş Goertzel Spectral Comb, Polifonik Akor Algılama (detectChordSpectralComb), YIN kalibrasyon, WAV encoder
        │   ├── audioEngine.test.ts        # 256 tek-tuş + YIN + polifonik akor + porte konumu kalıcı birim test paketi
        │   ├── synthEngine.ts             # Dahili çok-enstrümanlı Web Audio sentezleyici
        │   ├── dspClient.ts               # FastAPI + localDspFallback otomatik geçiş istemcisi
        │   └── localDspFallback.ts        # Tarayıcı içi sıfır-fazlı SOS aktif filtre yedeği
        ├── data/
        │   ├── sa11Data.ts                # 32 tuş (F3–C6), 100 ton (00–99), 12 klavye dersi, 20 meşhur şarkı
        │   ├── academicCurriculum.ts      # 44 adımlı eksiksiz müfredat (8 aşama: Aşama 1–5 Giriş Parkuru + Aşama 6–8 ileri armoni, modlar, Z₁₂/PLR, Beyer & Hanon, büyük formlar, caz ii-V-I, kontrpuan, kromatik armoni, Türk müziği makam köprüsü ve bitirme bestesi) + 4 PDF kitap kataloğu
        │   └── beginnerStudyGuides.ts     # 44 adımın tamamı için 3 bölümlü sade konu anlatımı, analoji, 3 adımlı plan, 2 soruluk Mini Kavram Testi
        └── components/
            ├── CasioSA11_3D.tsx           # Etkileşimli 3D Casio SA-11 (sabit/gizle, sürükle-büyüt, tıklanabilir TONE 0-9, çoklu mavi akor hedefi, açılır Ayarlar + Akor Modu)
            ├── NoteReadingLab.tsx         # "Temel Eğitim" sekmesi (44 adım, 8 aşamalı + Giriş Parkuru/tekrar-önerili harita, Sol/Fa/Kademeli Aralık/Akor/Melodik Dikte sınavı, ders-içi Ritim Vurma & Süre Kontrolü, Akor/Arpej modu, Tam Ekran, #page=N PDF okuyucu, Meraklısına)
            ├── CuriosityVisualLab.tsx     # Saf SVG 10 interaktif grafik: Dalga vs Gürültü, Harmonik+ADSR, Dalga Girişimi, 12-TET, Beşliler Çemberi, Ritim Ağacı, Porte Spektrogram, Z₁₂/PLR Saati, 7 Kilise Modu Merdiveni, Ses Yönlendirmesi Çizgesi
            ├── MusicStaffSVG.tsx          # Canlı Sol (𝄞), vektörel Fa/Bas (𝄢) Anahtarı ve Gerçek Çift Porte (GrandStaffSVG) çizimi
            ├── EducationPanel.tsx         # "Klavye Eğitimi" sekmesi (12 ders, 20 eser, Günlük Çalışma, 100 ton)
            ├── DailyCoachPanel.tsx        # Günlük pratik ve akor/gam yardımcısı
            ├── RecordStudioPanel.tsx      # "Kayıt Stüdyosu" (4 müzisyen profili + tam genişlikli açılır DSP/Bode paneli)
            ├── MusicMakerPanel.tsx        # "Music Maker" (16-adımlı davul/melodi, canlı klavye kaydı, 3 hazır melodi, WAV indir)
            └── HardwareGuidePanel.tsx     # "Line-In & Kılavuz" (bağlantı rehberi & Casio SA-11 PDF kılavuzu)
```

---

## 3. Kurulum, Çalıştırma, Test ve Derleme Komutları

> **Kabuk Notu:** Kullanıcının sistemi Windows (PowerShell 5.1). Komut bağlarken `&&` yerine `;` kullanın. PowerShell yürütme politikası `npm.ps1` / `npx.ps1` engellerse `npm.cmd` / `npx.cmd` kullanın.

### Frontend Kurulum & Geliştirme Sunucusu
```powershell
cd "C:\Projeler\Music Maker\frontend"
npm.cmd install
npm.cmd run dev
# http://localhost:5173
```

### Opsiyonel Python FastAPI DSP Backend
```powershell
cd "C:\Projeler\Music Maker\backend"
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# http://127.0.0.1:8000/api/health
```

### Sıkı TypeScript Kontrolü ve Üretim Derlemesi (Her Commit Öncesi Zorunlu!)
```powershell
cd "C:\Projeler\Music Maker\frontend"
npx.cmd tsc --noEmit --noUnusedLocals --noUnusedParameters
npm.cmd run build
```

### Canlıya Alma (GitHub Pages)
`main` dalına `git push origin main` yapıldığında `.github/workflows/deploy.yml` otomatik çalışır (~30–40 sn). Durumu kontrol etmek için:
```powershell
gh run list --repo SafakSahinn/casio-sa11-studio --limit 2
```

### Otomatik Birim Test Paketi (DSP + Polifonik Akor + Porte)
```powershell
cd "C:\Projeler\Music Maker\frontend"
npm.cmd test
```
- `scripts/run-tests.mjs` harici test paketi (ek `node_modules`) gerektirmez; yerel `tsc` ile `src/audio/audioEngine.test.ts` dosyasını geçici klasöre derler ve Node'un yerleşik `node:test` motoruyla çalıştırır.
- Kapsam: 32 tuş × 8 harmonik/akort profili (`256/256` senaryo `detectKeySpectralComb`), beyaz gürültü/sessizlik reddi, `detectPitchYIN` kalibrasyon doğruluğu, `detectChordSpectralComb` (üçlü + 7'li akorlar, dengesiz tuş dinamikleri ve tek-tuş harmonik reddi), `midiToStaffPosition` (Sol & Fa Anahtarı referans notaları).

---

## 4. Şu Ana Kadar Yapılanlar ve Önemli Mimari Kararlar

1. **5 Ana Sekme Mimarisi (`App.tsx`):**
   - `Temel Eğitim` (`basics`), `Klavye Eğitimi` (`education`), `Kayıt Stüdyosu` (`record`), `Music Maker` (`maker`), `Line-In & Kılavuz` (`hardware`).
   - **Kritik Karar:** Eskiden ayrı bir `Aktif Filtre Lab` menü sekmesi vardı ve **kullanıcı isteğiyle kaldırıldı — tekrar ayrı sekme olarak ekleme!** Mühendislik DSP ayarları artık sadece `Kayıt Stüdyosu` içindeki isteğe bağlı açılır tam genişlikli panelde yer alır.
2. **44 Adımlı Eksiksiz Müzik Müfredatı (`academicCurriculum.ts` + `beginnerStudyGuides.ts`):**
   - 4 yerel akademik/metot kitabını (*Andre Mount*, *Thomas M. Fiore*, *Ferdinand Beyer Op. 101*, *Hanon Part I*) ve Türk müziği köprüsünü kapsayacak şekilde sıfırdan başlayıp 8 aşamada tamamlanır: (1) Ses & Ritim, (2) Klavye & Parmaklar, (3) Porte, Sol Anahtarı, Gam, Aralıklar & Süreler, (4) Ölçü Deşifresi & Kulak Sınavı (`Seviye 5` Fa Anahtarı + Aralık & Akor Rengi kulak modları dahil), (5) Bas/Fa Anahtarı, Minör Gamlar, Beşliler Çemberi, Üçlü/Yedili Akorlar, Fonksiyonel Armoni ve İfade/Form, (6) İleri Ritim (`6/8`, Üçleme, Senkop), Akor Çevrimleri, Diyatonik Akorlar, 5 Yedili Akor, Pentatonik/Blues ve 7 Kilise Modu, (7) Kadanslar, İkincil Dominant/Modülasyon, Melodi/Süspansiyon, `Z₁₂`/PLR Matematiği, İki El/Alberti Bası (*Beyer*) ve *Hanon* Tekniği, (8) Büyük Müzik Formları (`AB/ABA/Rondo/Sonat`), Caz/Pop `ii–V–I` + `add9/6` + Triton İkamesi, 1. Tür Kontrpuan (Çift Porte), Kromatik Armoni (`C♯°7`, Neapolitan `N6`), Türk Müziği Makam Köprüsü (53-TET Koma vs. 12-TET · Hicaz/Kürdi/Nihavend) ve 8 Ölçülük Bitirme Bestesi Atölyesi.
   - Her adımda: Günlük hayat analojisi, 3 bölümlü sade konu anlatımı, 3 adımlı çalışma planı, sık yapılan hata, SA-11 ipucu, 2 soruluk Mini Kavram Testi (yanlış cevaplanan adımları `Harita`'da `↻ Tekrar` rozetiyle takip eder), `#page=N` sayfa atlamalı kitap bağlantısı ve isteğe bağlı açılan 10 grafikli `Meraklısına` görsel laboratuvarı (`CuriosityVisualLab.tsx`).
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

6. **Fa (Bas) Anahtarı, Polifonik Akor Algılama, Code-Splitting & Kalıcı Testler (2026-12-07):**
   - `MusicStaffSVG.tsx`: `clef?: 'treble' | 'bass'` desteği ve 4. çizgi (`F3`) odaklı saf SVG vektörel Fa Anahtarı eklendi; Adım 19 (`read-11-bass-clef`) doğrudan Fa anahtarlı portede çalışıyor.
   - `audioEngine.ts` + `App.tsx` + `CasioSA11_3D.tsx` + `NoteReadingLab.tsx`: Simetrik Hann pencereli + analitik ana-lob/harmonik soyma (`detectChordSpectralComb`) ile 4 sese kadar eşzamanlı akor algılama eklendi. Adım 22 (`read-14-triads`) ve Adım 23 (`read-15-harmony`) içinde `Akor (Aynı Anda Bas)` / `Arpej (Tek Tek)` geçişi, 3D klavyede tüm hedef akor tuşlarının aynı anda mavi yanması ve `Ayarlar` barında isteğe bağlı `Akor Modu` düğmesi eklendi. Mevcut tek-nota `detectKeySpectralComb` yolu korunarak regresyon riski sıfırlandı.
   - `vite.config.ts`: `manualChunks` ile `three-vendor`, `react-vendor` ve `icons-vendor` ayrı chunk'lara bölündü (Windows/Linux uyumlu yol normalizasyonu ile).
   - `audioEngine.test.ts` + `scripts/run-tests.mjs`: Sıfır dış bağımlılıklı (`tsc` + `node:test`) kalıcı birim test paketi kuruldu (`7/7` test grubu, `256/256` tek-tuş + akor + YIN + porte testleri yeşil).

---

## 5. Şu Anki Durum / Nerede Kaldık?

- **Tamamlananlar (`origin/main` güncel):**
  1. `ded1fb8`: Adım 19 Fa (Bas) Anahtarı porte çizimi, polifonik akor algılama ve Adım 22–23 eşzamanlı akor pratiği, `vite.config.ts` `manualChunks` code-splitting ve `npm test` kalıcı test altyapısı.
  2. `db6eeeb`: Dar-ekran & sabit 3D klavye yerleşim iyileştirmeleri (`.topbar` kırpılma giderimi, 3D klavyeyi `.workspace-body.stage-pinned > .stage-slot` üst flex alanına alma + sekme geçişinde scroll sıfırlama, `.nav-badge` tek satır ve dar-ekran yatay taşma giderimi).
  3. **Kapsamlı Güvenlik, DSP, Bellek/GPU Sızıntısı, React & Veri Denetimi + Düzeltmeler (2026-12-08):**
     - **Backend & CI Güvenliği (`backend/main.py`, `backend/dsp_engine.py`, `backend/requirements.txt`, `.github/workflows/deploy.yml`, `frontend/index.html`):** CORS yerel geliştirme origin'lerine kısıtlandı (`allow_credentials=False`), `/api/dsp/process-wav` 25 MB yükleme sınırı (`413`) + `Form` aralık doğrulaması + `run_in_threadpool` + boş/bozuk WAV koruması eklendi; `requirements.txt` güvenli sürüm tabanlarına yükseltildi; GitHub Actions `pages: write`/`id-token: write` yalnızca `deploy` işine daraltılıp CI'ya `npm test` eklendi; `index.html`'e `referrer` politikası eklendi.
     - **Ses & Yerel DSP Motorları (`synthEngine.ts`, `audioEngine.ts`, `localDspFallback.ts`, `dspClient.ts`):** Kendi sönen seslere otomatik `osc.stop` + `onended` düğüm temizliği + `allNotesOff()` eklendi; `playShortNote`/`playChord` zamanlayıcı çakışması ve `connectLineIn` yarış durumu giderildi; `localDspFallback.ts` gerçek RIFF/WAVE chunk ayrıştırıcı (stereo→mono downmix + `JUNK` chunk desteği), 15 ms RMS zarf tabanlı yumuşak noise gate (crossover distortion giderildi), tek-dereceli filtre desteği, aliasing'siz Goertzel spektrum ve 32 KB parçalı base64 kodlayıcı ile yenilendi; `dspClient.ts`'ye `AbortController` zaman aşımı eklendi.
     - **React Yaşam Döngüsü, Bellek/GPU & UX Düzeltmeleri (`App.tsx`, `CasioSA11_3D.tsx`, `NoteReadingLab.tsx`, `DailyCoachPanel.tsx`, `MusicMakerPanel.tsx`, `RecordStudioPanel.tsx`, `EducationPanel.tsx`, `MusicStaffSVG.tsx`, `CuriosityVisualLab.tsx`, `HardwareGuidePanel.tsx`, `theme.css`):** `localStorage` bozuk JSON koruması, PC klavye `blur`/`visibilitychange` + oktav geçişinde takılı nota çözümü, `Klavye Eğitimi` yükselen kenar (legato/Für Elise) düzeltmesi, Three.js unmount tam GPU `geometry`/`material`/`CanvasTexture` temizliği ve TONE 0–9 çift tık tuş çökmesi düzeltmesi, Blob URL `revokeObjectURL` temizliği, `RecordStudioPanel` unmount kayıt durdurma & eşzamanlı temizleme kilidi, `DailyCoachPanel` yerel tarih serisi + Boşluk tuşu (`scrollDelta = 0`) ritim testi, `MusicMakerPanel` canlı BPM kaydırıcı + WAV export'ta Snare+Clap çakışma düzeltmesi, `MusicStaffSVG` kalın nota etiket çakışması giderimi + SVG klavye erişilebilirliği ve `Klavye Eğitimi` `825px` taşma düzeltmesi (`minmax(0, 1fr)`).
     - **Müfredat & Veri Tutarlılığı (`academicCurriculum.ts`, `beginnerStudyGuides.ts`):** Yanlış ton kodları (`14→23 Flute`, `49→30 Strings`), Adım 20 oktav etiketi (`G♯5→A5`), Adım 10/14/18/23 rehber metin tutarsızlıkları düzeltildi.
     - **Test & Doğrulama:** `npx.cmd tsc --noEmit --noUnusedLocals --noUnusedParameters` (`0` hata), genişletilmiş `npm.cmd test` (**11/11 geçti**, `~487 ms`), `npm.cmd run build` (`1.93s`, uyarısız) ve uçtan uca tarayıcı QA (`0` konsol/WebGL hatası, `0` beklenmeyen ağ hatası).
  4. **Nötr Açılışta 3D Klavye (`5b37af7`) & İkinci Tur İnce Hata Düzeltmeleri (`09d87f6`, 2026-12-08):**
     - İlk açılışta ve `Klavye Eğitimi` geçişinde 3D klavye tamamen nötr duruyor; mavi hedef tuş yalnızca aktif pratik/sınav başlatıldığında yanıyor.
     - İkinci tur taramada yakalanan 12 ince hata giderildi: `.btn-ok` hover görünmezlik + `<a class="btn">` alt çizgi düzeltmesi (`theme.css`), Türkçe `İ` (`ilkbahar`/`istanbul`) araması için `toLocaleLowerCase('tr-TR')` + şarkı önizleme hızının ders/tonlara sızmaması (`EducationPanel.tsx`), Adım 22–23'te `Akor Modu` override düğmesi + Line-In kesilince `isCalibrating` sıfırlama + `connectLineIn` iptal yarışı + inputta yazarken ses kesilmemesi (`App.tsx`), `dyn_pf` demoda takılı nota giderimi (`NoteReadingLab.tsx`, `audioEngine.ts`), `RecordStudioPanel` negatif dB yazımı / Bode & spektrum SVG taşma / boş kayıt koruması, `DailyCoachPanel` akor önizleme çakışması ve `backend/dsp_engine.py` `< 15 ms` WAV / `sampwidth == 0` korumaları.
  5. **Müfredat Genişletmesi (`3077d6c`, `bac32ea`) & Fiziksel SA-11 Ses Seviyesi / Bip Algılama + Akıllı AGC (2026-12-09):**
     - Mevcut `read-*` ID'leri (`sa11_studio_state_v1` uyumu için) hiç değiştirilmeden önce 12 adım (Adım 25–36, Aşama 6–7), ardından **Aşama 8 (Adım 37–42)** eklendi (`academicCurriculum.ts` + `beginnerStudyGuides.ts`): Büyük Müzik Formları (`AB/ABA/Rondo/Sonat`), Caz/Pop `ii7–V7–Imaj7` + `add9/C6` + Triton İkamesi (`D♭7`), 1. Tür Kontrpuan (Clausula Vera), Kromatik Armoni (`C♯°7` + Neapolitan `D♭/F`), Türk Müziği Makam Köprüsü (`53-TET` Koma vs. `12-TET`, Re Hicaz/Kürdi/Nihavend) ve 8 Ölçülük Bitirme Bestesi Atölyesi.
     - **3 Yeni İnteraktif Görsel Laboratuvar (`CuriosityVisualLab.tsx`):** Tıklanabilir ve sesli `ℤ₁₂` Perde Saati + canlı `P / L / R` üçgen dönüşümü (`z12_clock_plr`), 7 Kilise Modu Parlaklık Merdiveni (`modes_wheel`) ve sesli Ses Yönlendirmesi (Voice Leading) çizgesi (`voice_leading_graph`).
     - **Gerçek Çift Porte (`GrandStaffSVG`, `MusicStaffSVG.tsx`):** Adım 19, 35 ve 39'da Sol + Fa Anahtarını kıvrımlı piyano ayracında alt alta bağlayan ve sütuna tıklayınca iki sesi birlikte çalan Büyük Porte eklendi.
     - **Kulak Sınavı, Ritim Pratiği, Metronom, PDF Sayfa Atlama & Tekrar Takibi (`NoteReadingLab.tsx`):** Adım 18'e `Aralık Kulak (m2–P8)` ve `Akor Rengi (Maj/Min/dim/sus4/Maj7/Dom7/m7)` sınav modları (SA-11 canlı akor yanıtlama dahil), Adım 3/16/25'e `Space` (sıfır scroll) veya SA-11 tuşuyla çalışan milisaniye hassasiyetli ders-içi Ritim Vurma Pratiği, Adım 35–36'ya `60 / 80 / 100 BPM` hızlı etüt metronom düğmeleri, kitap okuyucuya `#page=N` doğrudan sayfa atlama (hızlı PDF sayfa sınırını aşan bölümlerde otomatik tam PDF geçişi) ve 8 aşamalı `Harita` çekmecesine `sa11_weak_lessons_v1` tabanlı `Tekrar Önerilen` filtresi eklendi.
     - **Fiziksel Casio SA-11 Ses Seviyesi, `VOL −/+` Bip Algılama & Akıllı Kazanç (AGC) (`audioEngine.ts`, `App.tsx`, `CasioSA11_3D.tsx`):**
       - Her yeni notanın ilk `~120 ms` başlangıç tepe `rawRmsDb` değerinden (piyano sönümlemesine bağışıklı!) 5 kademeli fiziksel ses seviyesi (`VOL 1/5 .. 5/5`, `Kısık / İdeal / Clipping!`) tahmini ve 3D klavyede fiziksel `VOL −` (kehribar) / `VOL +` (yeşil) tuş animasyonu eklendi.
       - Boştayken `VOL −/+` tuşuna basıldığında cihazın çıkardığı onay bip sesini algılayan `detectVolumeBeep` (otomatik `1150–4400 Hz` yüksek bant + DC offset temizliği + 1 tıkla `🔔 Bip Tanıt` frekans öğrenme) ve `🔊 Max Ses (5/5)` referans kalibrasyonu eklendi.
       - **Akıllı Kazanç (`⚡ Akıllı Kazanç / AGC`, varsayılan Açık):** Sessizlikte taban gürültüsünü (`noiseFloorDb`) izleyip kısık seslerde pitch algılama kapısını `-56 dB`'ye kadar uyarlar ve monitör dalındaki `agcGainNode` ile kısık çalımda bile hem tuş algılamasını hem hoparlör sesini dengede tutar (sessizlikte donuk kalır, kayıt yolunu ve ham analizörü etkilemez).
     - **Doğrulama:** `tsc` (`0` hata), **`12/12` birim testi** (`528 ms`), `vite build` (`1.93s`, uyarısız) ve canlı tarayıcı QA (`0` JS/WebGL konsol hatası, `0` yatay taşma).
  6. **Üçüncü Tur Kapsamlı Paralel Hata Taraması & 17 Hata Düzeltmesi (2026-12-09):**
     - **DSP, Bip Algılama, AGC & Line-In (`audioEngine.ts`, `App.tsx`, `MusicMakerPanel.tsx`):** Kalibrasyon modları (`isCalibrating`, `isLearningBeep`, `isCalibratingVolMax`) ref'e taşınıp kalibrasyon sonrası sessizlik bekleme mandalı (`waitForSilenceAfterCalib`) eklendi (kuyrukta hayalet bip/nota tetiklemesi bitti); `Max Ses (5/5)` 5 karelik (`~100 ms`) tepe ölçümüne alındı; `isShortNonKeyClick` kaldırılıp `beepBurstFrames >= 2` + `beepSuppressed` mandalı + polifonik `chordOnCount` koruması + `octaveShift` bant ölçeklemesi + öğrenilmiş bant-içi bip önceliği eklendi; AGC yalnızca nota başlangıç tepesinden (`applyOnsetAgc`, max `3.35x`) beslenip sessizlikte `1.0`'a yumuşak dönecek şekilde yenilendi ve sessiz biplerin `noiseFloorDb`'yi yükseltmesi engellendi; Line-In ilk bağlantıda cihaz `<select>` senkronizasyonu & `catch` sıfırlaması düzeltildi; `MusicMakerPanel` çevrimdışı WAV çıktısına master gain + limiter (`DynamicsCompressorNode`) eklendi.
     - **Müfredat, Kulak/Ritim/PDF & SVG Düzeltmeleri (`NoteReadingLab.tsx`, `CuriosityVisualLab.tsx`, `MusicStaffSVG.tsx`, `CasioSA11_3D.tsx`, `RecordStudioPanel.tsx`, `academicCurriculum.ts`, `beginnerStudyGuides.ts`, `vite.config.ts`):** İlerleme zamanlayıcıları iptal edildiğinde kilitlenme giderildi; `rhythmActive` / `metroOn` / `isDrilling` karşılıklı dışlamalı hale getirilip sekizlik vuruş çözünürlüğü + bar başı saat senkronizasyonu eklendi; Adım 18 kulak sınavına `earAudioTimerRef`, `!quizActive` kilit ve kesin akor kümesi eşleşmesi eklendi; PDF Hızlı/Tam geçişinde aşan `#page=N` temizlendi ve Adım 24/26–33'e gerçek sayfa numaraları eklendi; Adım 34 PLR zinciri, Adım 35 Alberti Bası (`G3–C4–B♭3–C4`), Adım 38 metni, `C♯°` etiketi, `modes_wheel`/`z12_clock_plr`/`log_freq_curve`/`GrandStaffSVG` SVG taşmaları, `CasioSA11_3D` sol şerit sarma ve `RecordStudioPanel` `<=1120px` responsive stack düzeltildi; `vite.config.ts`'ye `curriculum-data` chunk bölünmesi eklendi (`1.74s` uyarısız build, `12/12` test, `6/6` canlı tarayıcı QA).
  7. **Algoritmik & Sayısal DSP Denetimi (7 Matematiksel Hata Düzeltmesi, `a8ca6f8`, 2026-12-09):**
     - **Chebyshev I & Bessel Kutup Yarıçapları (`localDspFallback.ts`):** Her 2. derece kademe artık `1.0×fc` yerine gerçek analog kutup yarıçapına (`fc * freqScale` / `fc / freqScale`) yerleştiriliyor ve çift-dereceli Chebyshev I geçirme bandı DC kazanç düzeltmesi (`1 / sqrt(1 + ε²)`) uygulanıyor (`+11 dB` rezonans fırlaması tamamen giderildi).
     - **Sıfır-Fazlı `sosFiltFilt` Kenar Yansıması (`localDspFallback.ts`):** SciPy `sosfiltfilt` ile uyumlu tek-simetrik kenar yansıtma dolgusu + sabit DC başlangıç durumu eklendi (başlangıç/bitiş klik ve çınlaması `maxErr < 1e-4` sıfırlandı).
     - **Gerçek Grup Gecikmesi & Açık Faz (`localDspFallback.ts`):** Sabit `0` dönen `group_delay_ms`, sürekli açılmış faz (`unwrappedRad`) üzerinden gerçek dijital grup gecikmesi $\tau_g(\omega) = -d\phi/d\omega$ (ms) hesabıyla değiştirildi.
     - **Tam Kapalı-Form MFB Devre Sentezi (`localDspFallback.ts` + `backend/dsp_engine.py`):** Yaklaşık `R1=R2=R3` yerine birim kazançlı (`R1=R2`, $m = 10Q^2$) tam kuadratik çözüm ($R_2, R_3$) kullanıldı; $\omega_0$ ve $Q$ hatası `< %1` altına indi.
     - **YIN Konvekslik & Sınır Koruması + Örnekleme Hızına Uyarlı Bip Adımı + Tarafsız PCM16 Yuvarlama (`audioEngine.ts`, `localDspFallback.ts`, `backend/dsp_engine.py`):** `detectPitchYIN` parabolik adımı sıkı konveks (`denom < -1e-9`) ve `[-0.5, +0.5]` aralığına sınırlandı; Goertzel tarama adımı `sampleRate/len`'e bağlandı; PCM16 kodlayıcıları kırpma yerine `Math.round`/`np.rint` yuvarlamasına geçirildi. **`13/13` birim testi yeşil** (`498 ms`), `vite build` `1.94s` uyarısız.
  8. **Notasyon & Müfredat Tamamlama Paketi (`e53f69c`, 2026-12-09):**
     - **Gerçek Bemol (`♭`) & Karma (`'mixed'`) Porte Yazımı + Noktalı Notalar + Ölçü Birimi (`MusicStaffSVG.tsx`, `NoteReadingLab.tsx`):** `MusicStaffSVG` ve `GrandStaffSVG` bileşenlerine `accidentalStyle?: 'sharp' | 'flat' | 'mixed'`, `timeSignature?: string` (`4/4`, `3/4`, `6/8`) ve noktalı nota süreleri (`3` noktalı ikilik, `1.5` noktalı dörtlük + çizgi üstü kaydırmalı nokta gravürü) eklendi. Adım 22/28/29/34/35/38/40'ta gerçek `Si♭`/`Mi♭`/`La♭`/`Re♭` bemolleri, Adım 32 ve Adım 41 (Re Hicaz)'da ise aynı portede `Mi♭` + `Fa♯` + `Si♭` karma yazımı (`'mixed'`) kullanılıyor; akor kartı rozetleri de `formatStaffNoteLabel` ile uyumlu hale getirildi.
     - **Adım 18 Başlık & Kapsam Uyumu (`academicCurriculum.ts`):** `read-10-quiz` ID'si korunarak başlık `"18. Deşifre & Kulak Sınavı Laboratuvarı (Solfej, Aralık & Akor)"` olarak güncellendi.
     - **Adım 24 & 25 Pratik Notasyon Konuları (`academicCurriculum.ts`, `beginnerStudyGuides.ts`):** Adım 24'e **Uzatma Bağı (Tie) ≠ İfade Bağı (Slur), Tekrar İşareti (`||:` `:||`), 1./2. Dolap, D.C. al Fine, D.S. al Coda, Fermata (`𝄐`)**; Adım 25'e **Anadolu Aksak Usulleri (`7/8 = 2+2+3`, `9/8 = 2+2+2+3`)** ve `3/4` noktalı porte örneği eklendi.
     - **Doğrulama:** `tsc` (`0` hata), `13/13` birim testi (`480 ms`, `'flat'` ve `'mixed'` Hicaz porte testleri dahil), `vite build` (`1.91s`, `0` uyarı) ve canlı tarayıcı QA (`7/7` geçiş, `0` SVG `NaN`, `0` JS/WebGL konsol hatası).
  9. **Es (Sus) Sembolleri, Ton Donanımı, Canlı İki El Büyük Porte, Çok Ölçülü Music Maker, PWA & CI Yükseltmesi (2026-12-09):**
     - **Vektörel Es (Sus) & Ton Donanımı (`MusicStaffSVG.tsx`, `academicCurriculum.ts`, `NoteReadingLab.tsx`):** `MusicStaffSVG` içinde `null` öğeler gerçek vektörel Birlik / İkilik / Dörtlük / Sekizlik es (sus) sembolleri olarak çiziliyor (Adım 16'da sesli `Es'lerle Dinle` şeridi eklendi). `keySignature?: 'C' | 'G' | 'D' | 'A' | 'F' | 'Bb' | 'Eb'` desteği hem `MusicStaffSVG` hem `GrandStaffSVG`'ye eklendi; donanımda yer alan arızalar nota önünden otomatik gizleniyor, donanımı bozan notalarda gerçek natürel (`♮`) gösteriliyor (Adım 21 Sol Majör `1♯`, Adım 35 Fa Majör `1♭`).
     - **Büyük Porte (`GrandStaffSVG`) Canlı İki El Takibi (`MusicStaffSVG.tsx`, `NoteReadingLab.tsx`):** Adım 19, 35 ve 39'daki Büyük Porte'ye `İki Eli Dinle` + `İki El Canlı Pratik` eklendi; aktif sütunun sol+sağ el tuşları 3D klavyede mavi yanıyor, polifonik algılama otomatik açılıyor ve iki tuş birlikte basıldığında sütun yeşile dönüp ilerliyor.
     - **Music Maker Çok Ölçülü Şarkı Modu & Proje Kaydet/Yükle (`MusicMakerPanel.tsx`):** `Desen A/B/C/D`, `Sonraki Slota Kopyala`, 8 ölçüye kadar `Şarkı Zinciri (A→B→...)` oynatma ve tam şarkı `WAV` dışa aktarma, `localStorage` (`sa11_maker_projects_v1`) proje kaydet/yükle/sil ve şema doğrulamalı `.sa11.json` indir/yükle eklendi.
     - **PWA Çevrimdışı Destek & GitHub Actions Güncellemesi (`frontend/public/manifest.webmanifest`, `sw.js`, `icon-sa11.svg`, `index.html`, `main.tsx`, `.github/workflows/deploy.yml`):** Üretim derlemesinde çevrimdışı Service Worker kaydı (`import.meta.env.PROD`), PWA manifest/ikon ve GitHub Actions `checkout@v7` / `setup-node@v7` / `upload-pages-artifact@v5` / `deploy-pages@v5` yükseltmesi tamamlandı.
     - **Doğrulama:** `tsc` (`0` hata), `13/13` birim testi (`498 ms`, ton donanımı + natürel testleri dahil), `vite build` (`3.36s`, `0` uyarı) ve canlı tarayıcı QA (`6/6` geçiş, `0` taşma, `0` JS/WebGL konsol hatası).
  10. **Fiziksel Donanım Testi Öncesi Son Denetim & 4 Düzeltme (2026-12-10):**
      - **Kalibrasyon Sonrası `useEffect` Sıfırlanması & Takılı Kırmızı `F3` Tuşu (`App.tsx`):** `octaveShift` ve `tuningCents` 50 Hz algılama döngüsünün bağımlılık listesinden çıkarılıp `octaveShiftRef` / `tuningCentsRef` üzerinden okunmaya alındı; böylece fiziksel `F3` kalibrasyonu tamamlandığında `waitForSilenceAfterCalib` sıfırlanmıyor ve kullanıcı parmağını kaldırdığında `F3` kırmızı takılı kalmıyor.
      - **Line-In Otomatik Cihaz Geçişi Güvenli Geri Dönüşü (`App.tsx`):** Otomatik `/line|hat/i` geçişi başarısız olursa (ör. takılı olmayan sanal Line-In ucu) bağlantı kopmak yerine çalışan varsayılan girişe geri dönüyor.
      - **`AudioContext.resume()` Beklemesi & Düğüm Temizliği (`audioEngine.ts`):** `connectLineIn` içinde askıdaki `AudioContext` `await ctx.resume()` ile kesin çalıştırılıyor; `playMetronomeTick` ve `playDrumHit` ses düğümleri `onended` içinde temizleniyor.
      - **Service Worker Çevrimdışı Yanıt Koruması (`frontend/public/sw.js`):** Önbellekte olmayan kaynak çevrimdışıyken `undefined` yerine geçerli `503 Offline` yanıtı dönüyor.
  11. **Kapsamlı Sistem/UX Düzeltmeleri + Büyük Müfredat Yükseltme Paketi (2026-12-10):**
      - **Porte Ölçü Çizgileri, Parmak Numaraları & Enharmonik Düzeltmeler (`MusicStaffSVG.tsx`, `sa11Data.ts`, `academicCurriculum.ts`, `beginnerStudyGuides.ts`):** `computeBarlineIndices` ile süre ve ölçü birimine (`4/4`, `3/4`, `6/8`, `7/8`, `9/8`) duyarlı gerçek ölçü çizgileri, düz bemol donanımında otomatik bemol stili, nota/akor bazlı `noteSpellings`/`accidentalStyle` (Adım 40'ta aynı anda `C♯°7` + `D♭/F`!), `MusicStaffSVG` & `GrandStaffSVG` üzerinde aç/kapa parmak numaraları (`1–5`), alt oktav siyah tuş PC kısayolları (`1/2/3` = `F♯3/G♯3/B♭3`, Adım 35 iki el pratiği artık PC klavyesiyle de %100 tamamlanıyor!), Adım 16 tam 4/4 `restsDemo`, Adım 28 `Sol♭4`, Adım 29 `Mi♭4`, Adım 34 tek parmak PLR `R(C)→Am` (`[60,64,69]`) ve SA-11 Ders 6/11 düzeltildi.
      - **3D Panel, Synth Split Tonlar, Arama, Sayaç, Stüdyo, Maker & Erişilebilirlik (`CasioSA11_3D.tsx`, `synthEngine.ts`, `DailyCoachPanel.tsx`, `EducationPanel.tsx`, `RecordStudioPanel.tsx`, `MusicMakerPanel.tsx`, `HardwareGuidePanel.tsx`, `App.tsx`, `theme.css`):** `CasioSA11_3D` `0–9` ve `VOLUME/TEMPO` yazıları 3D tuşların üstüne/altına alındı + gizliyken WebGL RAF döngüsü durduruluyor + oktav kaydırmada 3D tuş ve HUD etiketleri güncelleniyor; `synthEngine` `96–99` gerçek `C4` Split tonları, `59 Synth-Bass` ve farklılaştırılmış `85–95` perküsyon / `70–79` SFX sesleri eklendi; `EducationPanel` `I/ı/İ` arama ve boş durum düzeltildi; `DailyCoachPanel` sayacı `App.tsx`'e taşındı (`0 Gün Seri` başlangıcı, sekme değişince durmaz) + 12 Kök × 19 Formül bemol uyumlu sözlük eklendi; `RecordStudioPanel` metin-taslak sayısal girişler + kayıt silme + Y ekseni dB etiketleri eklendi; `MusicMakerPanel` ton kaydı + JSON temizleme + kategori bazlı WAV sentezi eklendi; `<= 768px` responsive yan menü ve klavye erişilebilirliği eklendi.
      - **Pedagojik Yükseltmeler (`CuriosityVisualLab.tsx`, `NoteReadingLab.tsx`, `CapstoneAndTools.tsx`):** 5 yeni özel `Meraklısına` görsel laboratuvarı (`makam_koma_ruler`, `musical_form_blocks`, `hand_fingering_map`, `grand_staff_symmetry`, `expression_roadmap`), Adım 20 3'lü Minör Seçici (`Doğal/Armonik/Melodik`), Adım 12/21/23/27 canlı `C/G/F/D` Transpozisyon, Adım 17–18 8 Seviyeli Deşifre + 12 Aralık (`Çıkıcı/İnici`) + 10 Akor Kulak Sınavı, Adım 25 çoklu Aksak (`3/4, 6/8, 7/8, 9/8, 4/4 Senkop`) ritim vurma, Adım 42 8 Ölçülük Bitirme Bestesi → Music Maker aktarım köprüsü, 12 kartlık Bilgi Kartları, JSON İlerleme Yedekleme/Yükleme ve indirilebilir SVG Mezuniyet Sertifikası eklendi.
      - **Doğrulama:** `tsc` (`0` hata), `13/13` birim testi (`483 ms`, beat-aware barline testleri dahil), `vite build` (`4.63s`, `0` uyarı) ve canlı tarayıcı QA (`10/10` geçiş, `0` taşma, `0` SVG `NaN`, `0` JS/WebGL konsol hatası).
- **Ortam Notu:** Proje `C:\Projeler\Music Maker` dizinine taşındıktan sonra eski Windows üst dizin izni sorunu tamamen çözüldü. Git `dubious ownership` uyarısı `git config --global --add safe.directory "*"` ile giderildi.

---

## 6. Sıradaki Adımlar (Öncelik Sırasıyla)

1. **Gerçek Casio SA-11 Donanımıyla Uçtan Uca Test (Kullanıcıyla Birlikte):**
   - Line-In bağlantısıyla 32 tuşun tamamında (`F3–C6`) tek-nota algılamayı (`05879b5`), Adım 17/18/19/35 Fa Anahtarı portesini ve Adım 22–23 ile 26–34'teki 3–4 sesli eşzamanlı akor algılamayı (`C`, `Cm`, `Am`, `G`, `F`, `G7`, `Cmaj7`, `Bm7♭5`, `Csus4`) gerçek donanımda doğrula.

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
- **TUZAK 9 — PowerShell Yürütme Politikası & Git Sahiplik Uyarısı (`SAFAK2`):** PowerShell 5.1'de `npm.ps1` / `npx.ps1` engellenirse `npm.cmd` / `npx.cmd` kullanın. Proje `C:\Projeler\Music Maker` altına taşındığı için eski kullanıcı dizini `EPERM` sorunu kalmadı; git "dubious ownership" verirse `git config --global --add safe.directory "*"` yeterlidir.
- **TUZAK 10 — `package.json` / `package-lock.json` Senkronizasyonu:** `.github/workflows/deploy.yml` içinde `npm ci` çalıştığından `package-lock.json` güncellenmeden `dependencies`/`devDependencies` değiştirilmemelidir (test runner bu yüzden sıfır dış bağımlılıklı `tsc` + `node:test` olarak kuruldu).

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
  - `localStorage` anahtarı (`sa11_studio_state_v1`, `App.tsx` içinde doğrulandı) ile tutulan ders ilerlemelerini bozmamak için mevcut `read-*` ders ID'lerini değiştirme.
