# SA-11 Studio — Proje Devir Notları (`NOTLAR.md`)

> **Son Güncelleme:** 2026-12-09  
> **Proje Kökü (Güncel):** `C:\Projeler\Music Maker` *(taşındı; eski kullanıcı dizini yolu artık geçersizdir)*  
> **GitHub Deposu:** `https://github.com/SafakSahinn/casio-sa11-studio` (Dal: `main` — 36 Adımlı 7 Aşamalı Müfredat, Fa Anahtarı, Polifonik Akor Algılama, Code-Splitting & Birim Test paketi dahil)  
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
        │   ├── academicCurriculum.ts      # 36 adımlı eksiksiz müfredat (7 aşama: temel teoriden yedili akorlar, modlar, modülasyon, Z₁₂/Neo-Riemannian, Beyer & Hanon tekniğine) + 4 PDF kitap kataloğu
        │   └── beginnerStudyGuides.ts     # 36 adımın tamamı için 3 bölümlü sade konu anlatımı, analoji, 3 adımlı plan, 2 soruluk Mini Kavram Testi
        └── components/
            ├── CasioSA11_3D.tsx           # Etkileşimli 3D Casio SA-11 (sabit/gizle, sürükle-büyüt, tıklanabilir TONE 0-9, çoklu mavi akor hedefi, açılır Ayarlar + Akor Modu)
            ├── NoteReadingLab.tsx         # "Temel Eğitim" sekmesi (36 adım, 7 aşamalı harita, Sol & Fa Anahtarı sınavı/pratiği, Akor/Arpej modu, Tam Ekran Modu, hızlı PDF okuyucu, Meraklısına)
            ├── CuriosityVisualLab.tsx     # Saf SVG interaktif grafikler: Dalga vs Gürültü, Harmonik+ADSR, Dalga Girişimi, 12-TET, tıklanabilir Beşliler Çemberi, Ritim Ağacı
            ├── MusicStaffSVG.tsx          # Canlı Sol (𝄞) & vektörel Fa/Bas (𝄢) Anahtarı porte (dizek) ve nota süreleri çizimi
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
2. **36 Adımlı Eksiksiz Müzik Müfredatı (`academicCurriculum.ts` + `beginnerStudyGuides.ts`):**
   - 4 yerel akademik/metot kitabını (*Andre Mount*, *Thomas M. Fiore*, *Ferdinand Beyer Op. 101*, *Hanon Part I*) kapsayacak şekilde sıfırdan başlayıp 7 aşamada tamamlanır: (1) Ses & Ritim, (2) Klavye & Parmaklar, (3) Porte, Sol Anahtarı, Gam, Aralıklar & Süreler, (4) Ölçü Deşifresi & Kulak Sınavı (`Seviye 5` Fa Anahtarı dahil), (5) Bas/Fa Anahtarı, Minör Gamlar, Beşliler Çemberi, Üçlü/Yedili Akorlar, Fonksiyonel Armoni (`I–IV–V7–I`) ve İfade/Form, (6) İleri Ritim (`6/8`, Üçleme, Senkop), Akor Çevrimleri & Ses Yönlendirmesi, Diyatonik Akorlar (`I–ii–iii–IV–V–vi–vii°`), 5 Temel Yedili Akor (`maj7/7/m7/m7♭5/°7`), Pentatonik & Blues ve 7 Kilise Modu, (7) Kadanslar & Cümle Yapısı, İkincil Dominant (`V/V`) & Ödünç Akor/Modülasyon, Melodi Yazımı & Süspansiyon (`sus4`), Müzik Matematiği (`Z₁₂` & Neo-Riemannian PLR), İki El / Alberti Bası (*Beyer*) ve Başparmak Geçişi / *Hanon* Parmak Çevikliği.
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
  5. **Müfredat Genişletmesi (24 → 36 Adım / 7 Aşama) & Eksik Giderimleri (2026-12-09):**
     - Mevcut 24 `read-*` ID'si (`sa11_studio_state_v1` uyumu için) hiç değiştirilmeden 4 yerel kitabın eksik ana bölümlerini kapsayan **12 yeni adım (Adım 25–36, Aşama 6 & Aşama 7)** eklendi (`academicCurriculum.ts` + `beginnerStudyGuides.ts`): Ölçü Birimleri/Üçleme/Senkop, Akor Çevrimleri & Ses Yönlendirmesi, Diyatonik Akorlar (`I–ii–iii–IV–V–vi–vii°`), 5 Temel Yedili Akor (`Cmaj7, C7, Cm7, Bm7♭5, C°7`), Pentatonik & Blues, 7 Kilise Modu, Kadanslar & Cümle Yapısı, İkincil Dominant (`V/V`)/Ödünç Akor/Modülasyon, Melodi Yazımı & Süspansiyon (`sus4`), Müzik Matematiği (`Z₁₂` & Neo-Riemannian PLR — *Fiore*), İki El & Alberti Bası (*Beyer*, Fa Anahtarı) ve Başparmak Geçişi & *Hanon* #1 Tekniği.
     - `NoteReadingLab.tsx`: Adım 17 (Ölçü Deşifresi) ve Adım 18 (Kulak & Nota Sınavı) havuzlarına **`Seviye 5 · 𝄢 Fa (Bas) Anahtarı (F3–C4)`** eklendi; açılır Yol Haritası (`Harita`) 7 aşamaya göre gruplanıp aşama tamamlama sayaçlarıyla güncellendi; `App.tsx` üst başlığı dinamik `${ACADEMIC_CURRICULUM.length} Adım` gösterecek şekilde düzeltildi.
     - `audioEngine.test.ts`: 36 adımın tamamı için MIDI `[53..84]` sınır, `chordDrills` PC tuş eşleşmesi ve rehber/mini test bütünlük doğrulaması eklendi (`11/11` test yeşil, `tsc` `0` hata, `vite build` `2.11s`, canlı tarayıcı QA `6/6 PASS`, `0` konsol hatası).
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
