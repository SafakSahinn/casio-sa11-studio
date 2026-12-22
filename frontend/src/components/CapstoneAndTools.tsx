// Capstone 8-Bar Interactive Composer (Step 44 -> Music Maker bridge),
// Quick 2-Min Theory Flashcards, Progress JSON Export/Import & SVG Graduation Certificate

import React, { useEffect, useState } from 'react';
import { IncomingCapstoneComposition } from './MusicMakerPanel';
import { Award, CheckCircle2, Download, Play, RotateCcw, Send, Sparkles, Upload } from 'lucide-react';

// =========================================================================
// 1. Step 44: Interactive 8-Bar Capstone Composer -> Direct Music Maker Bridge
// =========================================================================
interface CapstoneComposerProps {
  onPlayChord: (midis: number[]) => void;
  onPlaySequence: (midis: number[]) => void;
  onSendToMusicMaker?: (comp: IncomingCapstoneComposition) => void;
}

type CapstoneKeyId = 'C' | 'G' | 'F' | 'Am';

interface CapstoneChordOption {
  symbol: string;
  midis: number[];
  melodySug: number[]; // 4-note suggested motif (maps cleanly to 8-step half-bar)
}

const CAPSTONE_KEYS: Record<
  CapstoneKeyId,
  { label: string; chords: CapstoneChordOption[]; defaults: [number, number, number, number] }
> = {
  C: {
    label: 'Do Majör (C)',
    defaults: [0, 4, 1, 3], // C -> Am -> Dm7 -> G7
    chords: [
      { symbol: 'I · C', midis: [60, 64, 67], melodySug: [60, 64, 67, 72] },
      { symbol: 'ii7 · Dm7', midis: [62, 65, 69, 72], melodySug: [62, 65, 69, 65] },
      { symbol: 'IV · F', midis: [65, 69, 72], melodySug: [65, 69, 72, 69] },
      { symbol: 'V7 · G7', midis: [55, 59, 62, 65], melodySug: [67, 71, 74, 71] },
      { symbol: 'vi · Am', midis: [57, 60, 64], melodySug: [69, 67, 64, 60] },
      { symbol: 'Imaj7 · Cmaj7', midis: [60, 64, 67, 71], melodySug: [64, 67, 71, 72] },
    ],
  },
  G: {
    label: 'Sol Majör (1♯)',
    defaults: [0, 4, 2, 3], // G -> Em -> C -> D7
    chords: [
      { symbol: 'I · G', midis: [55, 59, 62], melodySug: [67, 71, 74, 71] },
      { symbol: 'ii · Am7', midis: [57, 60, 64, 67], melodySug: [69, 72, 76, 72] },
      { symbol: 'IV · C', midis: [60, 64, 67], melodySug: [72, 71, 69, 67] },
      { symbol: 'V7 · D7', midis: [62, 66, 69, 72], melodySug: [66, 69, 72, 74] },
      { symbol: 'vi · Em', midis: [64, 67, 71], melodySug: [71, 69, 67, 64] },
      { symbol: 'Imaj7 · Gmaj7', midis: [55, 59, 62, 66], melodySug: [67, 71, 74, 79] },
    ],
  },
  F: {
    label: 'Fa Majör (1♭)',
    defaults: [0, 4, 1, 3], // F -> Dm -> Gm -> C7
    chords: [
      { symbol: 'I · F', midis: [53, 57, 60], melodySug: [65, 69, 72, 69] },
      { symbol: 'ii · Gm', midis: [55, 58, 62], melodySug: [67, 70, 74, 70] },
      { symbol: 'IV · B♭', midis: [58, 62, 65], melodySug: [70, 69, 67, 65] },
      { symbol: 'V7 · C7', midis: [60, 64, 67, 70], melodySug: [64, 67, 70, 67] },
      { symbol: 'vi · Dm', midis: [62, 65, 69], melodySug: [69, 67, 65, 62] },
      { symbol: 'Imaj7 · Fmaj7', midis: [53, 57, 60, 64], melodySug: [65, 69, 72, 77] },
    ],
  },
  Am: {
    label: 'La Minör (Am)',
    defaults: [0, 2, 1, 3], // Am -> F -> Dm -> E7
    chords: [
      { symbol: 'i · Am', midis: [57, 60, 64], melodySug: [69, 72, 76, 72] },
      { symbol: 'iv · Dm', midis: [62, 65, 69], melodySug: [74, 72, 69, 65] },
      { symbol: 'VI · F', midis: [65, 69, 72], melodySug: [65, 69, 72, 69] },
      { symbol: 'V7 · E7', midis: [64, 68, 71, 74], melodySug: [68, 71, 74, 76] },
      { symbol: 'VII · G', midis: [55, 59, 62], melodySug: [67, 71, 74, 71] },
      { symbol: 'i7 · Am7', midis: [57, 60, 64, 67], melodySug: [69, 72, 76, 81] },
    ],
  },
};

export const CapstoneComposerWorkshop: React.FC<CapstoneComposerProps> = ({
  onPlayChord,
  onPlaySequence,
  onSendToMusicMaker,
}) => {
  const [keyId, setKeyId] = useState<CapstoneKeyId>('C');
  const [slots, setSlots] = useState<[number, number, number, number]>(CAPSTONE_KEYS.C.defaults);
  const [title, setTitle] = useState('İlk 8 Ölçülük Bestem');
  const [bpm, setBpm] = useState(104);

  const keyInfo = CAPSTONE_KEYS[keyId];
  const chosenChords = slots.map((idx) => keyInfo.chords[idx] ?? keyInfo.chords[0]);

  const buildMelodyPatterns = (): { melodyA: Array<number | null>; melodyB: Array<number | null> } => {
    const toHalf = (notes: number[]) => [
      notes[0] ?? null,
      null,
      notes[1] ?? null,
      null,
      notes[2] ?? null,
      null,
      notes[3] ?? null,
      null,
    ];
    const melodyA = [...toHalf(chosenChords[0].melodySug), ...toHalf(chosenChords[1].melodySug)];
    const melodyB = [...toHalf(chosenChords[2].melodySug), ...toHalf(chosenChords[3].melodySug)];
    return { melodyA, melodyB };
  };

  return (
    <div
      style={{
        border: '1px solid rgba(61,90,254,0.28)',
        borderRadius: 12,
        padding: '16px 18px',
        background: 'var(--panel)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div>
          <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--text-h)' }}>
            🎼 İnteraktif 8 Ölçülük Bitirme Bestesi Atölyesi
          </div>
          <div style={{ fontSize: 12.4, color: 'var(--muted)', marginTop: 2 }}>
            Tonunu ve 4 akor bloğunu seç (her blok 2 ölçü = toplam 8 ölçü), ön dinle ve tek tıkla{' '}
            <strong>Music Maker</strong> sekmesine aktar!
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(Object.keys(CAPSTONE_KEYS) as CapstoneKeyId[]).map((k) => (
            <button
              key={k}
              className={`btn btn-sm ${keyId === k ? 'btn-primary' : ''}`}
              onClick={() => {
                setKeyId(k);
                setSlots([...CAPSTONE_KEYS[k].defaults] as [number, number, number, number]);
              }}
            >
              {CAPSTONE_KEYS[k].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-4" style={{ gap: 10 }}>
        {chosenChords.map((ch, idx) => (
          <div
            key={idx}
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--border)',
              borderRadius: 10,
              padding: 10,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="chip accent mono" style={{ fontSize: 10.5 }}>
                Ölçü {idx * 2 + 1}–{idx * 2 + 2}
              </span>
              <span style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                {idx < 2 ? 'Soru (A)' : 'Cevap (B)'}
              </span>
            </div>
            <select
              className="select"
              aria-label={`Ölçü ${idx * 2 + 1}–${idx * 2 + 2} akor seçimi`}
              style={{ fontSize: 12.2, padding: '4px 6px' }}
              value={slots[idx]}
              onChange={(e) => {
                const next = [...slots] as [number, number, number, number];
                next[idx] = Number(e.target.value);
                setSlots(next);
              }}
            >
              {keyInfo.chords.map((opt, oi) => (
                <option key={opt.symbol} value={oi}>
                  {opt.symbol}
                </option>
              ))}
            </select>
            <button
              className="btn btn-sm"
              style={{ justifyContent: 'center' }}
              onClick={() => onPlayChord(ch.midis)}
            >
              <Play size={11} /> Akoru Dinle
            </button>
          </div>
        ))}
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Beste adı..."
            aria-label="Beste adı"
            style={{ width: 195, padding: '5px 9px', fontSize: 12.5 }}
          />
          <span className="chip mono">{bpm} BPM</span>
          <input
            type="range"
            min={76}
            max={140}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="Beste temposu (BPM)"
            style={{ width: 88 }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className="btn btn-sm"
            onClick={() => {
              const allNotes = chosenChords.flatMap((c) => c.melodySug);
              onPlaySequence(allNotes);
            }}
          >
            <Play size={12} /> 8 Ölçü Melodiyi Dinle
          </button>
          {onSendToMusicMaker && (
            <button
              className="btn btn-sm btn-primary"
              onClick={() => {
                const { melodyA, melodyB } = buildMelodyPatterns();
                onSendToMusicMaker({
                  id: Date.now(),
                  name: title.trim() || 'SA-11 Bitirme Bestem',
                  bpm,
                  melodyA,
                  melodyB,
                  toneCode: '00',
                });
              }}
            >
              <Send size={12} /> Bestemi Music Maker’a Aktar →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// =========================================================================
// 2. Quick 2-Minute Theory Flashcards Deck (Bilgi Kartları)
// =========================================================================
const FLASHCARDS: Array<{ cat: string; front: string; back: string }> = [
  // Aşama 1: Ses, Ritim & Klavye Temelleri
  {
    cat: 'Aşama 1 · Ses',
    front: 'Bir müzik sesinin 4 temel özelliği nelerdir?',
    back: 'Perde (tiz/pes), Süre (uzun/kısa), Gürlük (dinamik p/f) ve Tını (enstrüman rengi).',
  },
  {
    cat: 'Aşama 1 · Klavye',
    front: 'Klavyede Orta Do (C4) tuşunu saniyeler içinde nasıl bulursun?',
    back: '2’li siyah tuş grubunun hemen solundaki beyaz tuştur.',
  },
  {
    cat: 'Aşama 1 · Ritim',
    front: 'Kodály ritim hecelerinde Ta, Ti-Ti ve Şş neyi ifade eder?',
    back: 'Ta = 1 vuruş (dörtlük), Ti-Ti = yarım+yarım (iki sekizlik), Şş = 1 vuruş sus (es).',
  },
  // Aşama 2: Porte & Nota Okuma
  {
    cat: 'Aşama 2 · Porte',
    front: 'Sol Anahtarı (𝄞) ve Fa Anahtarı (𝄢) hangi çizgiyi sabitler?',
    back: 'Sol Anahtarı 2. çizgi = Sol4 (G4) · Fa Anahtarı 4. çizgi = Fa3 (F3). Orta Do (C4) tam köprüdür!',
  },
  {
    cat: 'Aşama 2 · Porte',
    front: 'Sol anahtarındaki 4 aralığın notaları aşağıdan yukarıya nedir?',
    back: 'Fa – La – Do – Mi (İngilizce akrostiş: F–A–C–E).',
  },
  {
    cat: 'Aşama 2 · Değiştiriciler',
    front: 'Diyez (♯), Bemol (♭) ve Natürel (♮) bir notayı nasıl değiştirir?',
    back: '♯ yarım ses tizleştirir, ♭ yarım ses pesleştirir, ♮ notayı doğal haline döndürür.',
  },
  // Aşama 3: Aralıklar, Süreler & Tonlar
  {
    cat: 'Aşama 3 · Aralıklar',
    front: 'Tam Beşli (P5) kaç yarım sestir ve frekans oranı nedir?',
    back: '7 yarım ses — 3:2 (en güçlü konsonant aralık).',
  },
  {
    cat: 'Aşama 3 · Aralıklar',
    front: 'Triton (Artık 4’lü / Eksik 5’li) kaç yarım sestir?',
    back: '6 yarım ses (oktavın tam yarısı — ör. Fa–Si, Dominant 7’nin motoru!).',
  },
  {
    cat: 'Aşama 3 · Ton Donanımı',
    front: '1 Diyez (1♯) hangi majör tondur ve hangi nota diyezlidir?',
    back: 'Sol Majör (G) — yalnızca Fa♯ (F♯) diyezlidir.',
  },
  {
    cat: 'Aşama 3 · Ton Donanımı',
    front: '1 Bemol (1♭) hangi majör tondur ve hangi nota bemollüdür?',
    back: 'Fa Majör (F) — yalnızca Si♭ (B♭) bemollüdür.',
  },
  {
    cat: 'Aşama 3 · Ton Donanımı',
    front: '2 Diyez (2♯) hangi majör tondur?',
    back: 'Re Majör (D) — Fa♯ ve Do♯ diyezlidir.',
  },
  // Aşama 4: Minör, Akorlar & İfade
  {
    cat: 'Aşama 4 · Minör',
    front: 'Doğal, Armonik ve Melodik Minör arasındaki temel fark nedir?',
    back: 'Armonik minörde 7. derece tizleşir; Melodik minörde çıkarken 6. ve 7. derece tizleşir, inerken doğala döner.',
  },
  {
    cat: 'Aşama 4 · Akorlar',
    front: 'Majör üçlü akor ile Minör üçlü akorun yarım ses formülü nedir?',
    back: 'Majör = Kök + 4 + 3 yarım ses (ör. C–E–G) · Minör = Kök + 3 + 4 yarım ses (ör. C–E♭–G).',
  },
  {
    cat: 'Aşama 4 · İfade & Form',
    front: 'Tie (Uzatma Bağı) ile Slur (İfade Bağı) farkı nedir?',
    back: 'Tie AYNI iki notanın süresini toplar (tek vuruş); Slur FARKLI notaları kesintisiz (legato) bağlar.',
  },
  // Aşama 5: Ölçüler, Aksak Usul & Çevrimler
  {
    cat: 'Aşama 5 · Ritim & Usul',
    front: '7/8 ve 9/8 Anadolu Aksak usulleri nasıl gruplanır?',
    back: '7/8 = 2+2+3 (kısa–kısa–uzun) · 9/8 = 2+2+2+3 (üç kısa + bir uzun).',
  },
  {
    cat: 'Aşama 5 · Çevrimler',
    front: 'C Majör akorunun 1. çevrimi (C/E) ve 2. çevrimi (C/G) hangi notayla başlar?',
    back: '1. çevrimde bas Mi (E–G–C), 2. çevrimde bas Sol (G–C–E) olur.',
  },
  // Aşama 6: Yedili Akorlar, Modlar & Kadanslar
  {
    cat: 'Aşama 6 · Akorlar',
    front: 'Cmaj7 ile C7 arasındaki tek nota farkı nedir?',
    back: 'Cmaj7 = Do–Mi–Sol–Si (Büyük 7’li) · C7 = Do–Mi–Sol–Si♭ (Küçük 7’li).',
  },
  {
    cat: 'Aşama 6 · Modlar',
    front: 'Dorian modu doğal minörden hangi tek notasıyla ayrılır?',
    back: 'Büyük 6’lı (♮6) derecesiyle! (Ör. Re Dorian: D–E–F–G–A–B–C, Si♮).',
  },
  {
    cat: 'Aşama 6 · Kadanslar',
    front: 'Otantik (V→I), Plagal (IV→I) ve Yarım (→V) kadans nasıl hissettirir?',
    back: 'V→I kesin bitiş, IV→I yumuşak "Amin" bitişi, →V ise cümleyi havada bırakan soru işaretidir.',
  },
  // Aşama 7: İleri Armoni, Z12 & Teknik
  {
    cat: 'Aşama 7 · Matematik',
    front: 'Neo-Riemannian P, R, L dönüşümleri Do Majör’ü neye çevirir?',
    back: 'P(C)=Cm (Mi→Mi♭) · R(C)=Am (Sol→La) · L(C)=Em (Do→Si).',
  },
  {
    cat: 'Aşama 7 · Teknik',
    front: 'Sağ el 1-oktav Do Majör gamı parmak geçişi nedir?',
    back: 'Çıkış: 1–2–3 | (başparmak alttan) 1–2–3–4–5 · İniş: 5–4–3–2–1 | (3 üstten) 3–2–1.',
  },
  // Aşama 8: Caz, Kontrpuan & Türk Müziği
  {
    cat: 'Aşama 8 · Caz & Pop',
    front: 'Caz ve pop müziğinin en temel akor yürüyüşü (ii–V–I) Do Majör’de nedir?',
    back: 'Dm7 → G7 → Cmaj7 (Re Minör 7 → Sol Dominant 7 → Do Majör 7).',
  },
  {
    cat: 'Aşama 8 · Türk Müziği',
    front: 'Re Hicaz dizisinin karakteristik 4’lüsü hangisidir?',
    back: 'Re – Mi♭ – Fa♯ – Sol ([1, 3, 1] yarım ses · Mi♭→Fa♯ artık 2’li sıçrama!).',
  },
  {
    cat: 'Aşama 8 · Kontrpuan',
    front: '1. Tür Kontrpuanda hangi iki paralel hareket yasaktır?',
    back: 'Paralel 5’liler (P5→P5) ve Paralel 8’liler (P8→P8), iki sesin bağımsızlığını erittiği için yasaktır.',
  },
];

const FLASHCARDS_STORAGE_KEY = 'sa11_flashcards_known_v1';

function loadKnownFlashcards(): number[] {
  try {
    const raw = localStorage.getItem(FLASHCARDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(
          (x): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < FLASHCARDS.length
        )
      : [];
  } catch {
    return [];
  }
}

export const TheoryFlashcardsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownIndices, setKnownIndices] = useState<number[]>(() => loadKnownFlashcards());
  const [onlyReview, setOnlyReview] = useState<boolean>(false);

  const deckIndices = onlyReview
    ? FLASHCARDS.map((_, i) => i).filter((i) => !knownIndices.includes(i))
    : FLASHCARDS.map((_, i) => i);
  const safePos = deckIndices.length > 0 ? idx % deckIndices.length : 0;
  const activeCardIndex = deckIndices.length > 0 ? deckIndices[safePos] : 0;
  const card = FLASHCARDS[activeCardIndex];
  const isKnown = knownIndices.includes(activeCardIndex);

  const saveKnown = (next: number[]) => {
    setKnownIndices(next);
    try {
      localStorage.setItem(FLASHCARDS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const markCard = (known: boolean) => {
    const next = known
      ? Array.from(new Set([...knownIndices, activeCardIndex]))
      : knownIndices.filter((i) => i !== activeCardIndex);
    saveKnown(next);
    setFlipped(false);
    const nextDeckLen = onlyReview ? FLASHCARDS.length - next.length : FLASHCARDS.length;
    if (nextDeckLen > 0) {
      setIdx((i) => (known && onlyReview ? i % nextDeckLen : (i + 1) % nextDeckLen));
    } else {
      setIdx(0);
    }
  };

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="card"
      style={{
        padding: 16,
        border: '1.5px solid var(--accent)',
        background: 'var(--card-bg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <span style={{ fontWeight: 800, fontSize: 14.5, color: 'var(--accent)' }}>
          ⚡ 2 Dakikalık Hızlı Bilgi Kartları (
          {deckIndices.length > 0 ? `${safePos + 1} / ${deckIndices.length}` : '0 / 0'})
        </span>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="chip ok mono">
            Biliyorum: {knownIndices.length}/{FLASHCARDS.length}
          </span>
          <button
            className={`btn btn-sm ${onlyReview ? 'btn-primary' : ''}`}
            onClick={() => {
              setOnlyReview((v) => !v);
              setIdx(0);
              setFlipped(false);
            }}
            title="Sadece henüz 'Biliyorum' diye işaretlemediğin kartları tekrar et"
          >
            {onlyReview ? 'Sadece Tekrarlar' : 'Tekrar Filtresi'}
          </button>
          {deckIndices.length > 0 && <span className="chip">{card.cat}</span>}
          <button className="btn btn-sm" onClick={onClose}>
            Kapat
          </button>
        </div>
      </div>

      {deckIndices.length === 0 ? (
        <div
          style={{
            padding: '22px 18px',
            borderRadius: 11,
            border: '1.5px solid var(--ok)',
            background: 'var(--ok-soft)',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--ok)' }}>
            🎉 Tebrikler! Tüm {FLASHCARDS.length} bilgi kartını "Biliyorum" olarak işaretledin.
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-sm btn-primary" onClick={() => setOnlyReview(false)}>
              Tüm Kartları Göster
            </button>
            <button
              className="btn btn-sm"
              onClick={() => {
                saveKnown([]);
                setOnlyReview(false);
                setIdx(0);
              }}
            >
              Tekrarı Sıfırla
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            role="button"
            tabIndex={0}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            style={{
              padding: '22px 18px',
              borderRadius: 11,
              border: `1.5px solid ${flipped ? 'var(--ok)' : isKnown ? 'rgba(47,158,110,0.4)' : 'rgba(61,90,254,0.35)'}`,
              background: flipped ? 'var(--ok-soft)' : 'var(--card-bg)',
              cursor: 'pointer',
              textAlign: 'center',
              minHeight: 110,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                color: flipped ? 'var(--ok)' : 'var(--muted)',
              }}
            >
              {flipped
                ? '✓ Cevap (Kartı çevirmek için tıkla)'
                : isKnown
                  ? '✓ Bilinen Kart · Soru'
                  : '❓ Soru (Cevabı görmek için tıkla)'}
            </div>
            <div style={{ fontSize: 15.5, fontWeight: 750, color: 'var(--text-h)', lineHeight: 1.5 }}>
              {flipped ? card.back : card.front}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <button
              className="btn btn-sm"
              onClick={() => {
                setFlipped(false);
                setIdx((i) => (i - 1 + deckIndices.length) % deckIndices.length);
              }}
            >
              ← Önceki
            </button>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button className="btn btn-sm" onClick={() => setFlipped((f) => !f)}>
                <RotateCcw size={12} /> {flipped ? 'Soruyu Göster' : 'Cevabı Göster'}
              </button>
              <button className="btn btn-sm btn-ok" onClick={() => markCard(true)}>
                ✓ Biliyorum
              </button>
              <button className="btn btn-sm" onClick={() => markCard(false)}>
                ↻ Tekrar Göster
              </button>
            </div>
            <button
              className="btn btn-sm"
              onClick={() => {
                setFlipped(false);
                setIdx((i) => (i + 1) % deckIndices.length);
              }}
            >
              Sonraki →
            </button>
          </div>
        </>
      )}
    </div>
  );
};

// =========================================================================
// 3. Progress Backup (JSON Export/Import) & Downloadable SVG Certificate
// =========================================================================
export function downloadProgressBackup(
  progressMap: Record<string, number>,
  weakLessons: string[],
  conceptAnswers: Record<string, number> = {}
) {
  let flashcardsKnown: number[] = [];
  let grandCompletedIds: string[] = [];
  let examModesDone: string[] = [];
  try {
    const raw = localStorage.getItem('sa11_flashcards_known_v1');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        flashcardsKnown = parsed.filter((x): x is number => typeof x === 'number' && Number.isFinite(x));
      }
    }
    const rawGrand = localStorage.getItem('sa11_grand_completed_v1');
    if (rawGrand) {
      const parsedG = JSON.parse(rawGrand);
      if (Array.isArray(parsedG))
        grandCompletedIds = parsedG.filter((x): x is string => typeof x === 'string');
    }
    const rawExam = localStorage.getItem('sa11_exam_modes_done_v1');
    if (rawExam) {
      const parsedE = JSON.parse(rawExam);
      if (Array.isArray(parsedE)) examModesDone = parsedE.filter((x): x is string => typeof x === 'string');
    }
  } catch {
    // ignore
  }
  const payload = {
    app: 'SA-11 Studio',
    version: 2,
    exportedAt: new Date().toISOString(),
    progressMap,
    weakLessons,
    conceptAnswers,
    flashcardsKnown,
    grandCompletedIds,
    examModesDone,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SA11_Studio_Ilerleme_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function downloadGraduationCertificate(
  completedSteps: number,
  totalSteps: number,
  studentName = 'SA-11 Müzisyeni',
  tierTitle = 'MÜZİK TEORİSİ &amp; SOLFEJ SERTİFİKASI'
) {
  const safeName = studentName.replace(/[<>&"']/g, '').trim() || 'SA-11 Müzisyeni';
  const dateStr = new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long', day: 'numeric' });
  const pct = Math.round((completedSteps / Math.max(1, totalSteps)) * 100);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">
  <rect width="960" height="640" fill="#f8faff" />
  <rect x="24" y="24" width="912" height="592" rx="18" fill="#ffffff" stroke="#3d5afe" stroke-width="4" />
  <rect x="38" y="38" width="884" height="564" rx="12" fill="none" stroke="rgba(61,90,254,0.25)" stroke-width="1.5" />
  <text x="480" y="112" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#3d5afe" font-weight="700" letter-spacing="4">CASIO SA-11 STUDIO AKADEMİSİ</text>
  <text x="480" y="176" text-anchor="middle" font-family="Georgia, serif" font-size="38" fill="#191919" font-weight="700">${tierTitle}</text>
  <line x1="220" y1="205" x2="740" y2="205" stroke="#e2e8f0" stroke-width="2" />
  <text x="480" y="264" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="18" fill="#64748b">Bu belge başarıyla tamamlanan akademik eğitim onuruna takdim edilmiştir:</text>
  <text x="480" y="330" text-anchor="middle" font-family="Georgia, serif" font-size="38" fill="#3d5afe" font-weight="700">${safeName}</text>
  <text x="480" y="390" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="19" fill="#334155">Tamamlanan Müfredat: ${completedSteps} / ${totalSteps} Adım (%${pct})</text>
  <text x="480" y="425" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" fill="#64748b">Sol &amp; Fa Anahtarı · Gamlar &amp; Modlar · Polifonik Armoni · Kontrpuan · Türk Makam Köprüsü · DSP</text>
  <text x="160" y="545" font-family="Inter, Arial, sans-serif" font-size="14" fill="#475569">Tarih: ${dateStr}</text>
  <text x="800" y="545" text-anchor="end" font-family="Georgia, serif" font-size="16" font-weight="700" fill="#2f9e6e">✓ Doğrulandı · SA-11 Studio</text>
</svg>`;
  const blob = new Blob([svg], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `SA11_Studio_Sertifika_${completedSteps}of${totalSteps}.svg`;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const ProgressBackupToolbar: React.FC<{
  completedSteps: number;
  totalSteps: number;
  coreDone?: number;
  coreTotal?: number;
  progressMap: Record<string, number>;
  weakLessons: string[];
  conceptAnswers?: Record<string, number>;
  onImportProgress?: (
    importedMap: Record<string, number>,
    importedWeak: string[],
    importedConceptAnswers?: Record<string, number>,
    importedGrandCompleted?: string[],
    importedExamModesDone?: string[]
  ) => void;
}> = ({
  completedSteps,
  totalSteps,
  coreDone = completedSteps,
  coreTotal = totalSteps,
  progressMap,
  weakLessons,
  conceptAnswers = {},
  onImportProgress,
}) => {
  const fileRef = React.useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [studentName, setStudentName] = useState<string>('SA-11 Müzisyeni');

  const isFullGrad = completedSteps >= totalSteps;
  const isCoreGrad = coreDone >= coreTotal;
  const certUnlocked = isCoreGrad || isFullGrad;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
      <button
        className="btn btn-sm"
        onClick={() => downloadProgressBackup(progressMap, weakLessons, conceptAnswers)}
      >
        <Download size={12} /> İlerlemeyi Yedekle (JSON)
      </button>
      {onImportProgress && (
        <>
          <button className="btn btn-sm" onClick={() => fileRef.current?.click()}>
            <Upload size={12} /> Yedek Yükle
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            style={{ display: 'none' }}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (!f) return;
              try {
                const parsed = JSON.parse(await f.text());
                if (parsed && typeof parsed.progressMap === 'object' && !Array.isArray(parsed.progressMap)) {
                  const cleanMap: Record<string, number> = {};
                  for (const [k, v] of Object.entries(parsed.progressMap)) {
                    if (typeof v === 'number' && Number.isFinite(v) && v >= 0) cleanMap[k] = Math.floor(v);
                  }
                  const cleanWeak = Array.isArray(parsed.weakLessons)
                    ? parsed.weakLessons.filter((x: unknown): x is string => typeof x === 'string')
                    : [];
                  let cleanConcept: Record<string, number> | undefined;
                  if (
                    parsed.conceptAnswers &&
                    typeof parsed.conceptAnswers === 'object' &&
                    !Array.isArray(parsed.conceptAnswers)
                  ) {
                    cleanConcept = {};
                    for (const [k, v] of Object.entries(parsed.conceptAnswers)) {
                      if (typeof v === 'number' && Number.isFinite(v)) cleanConcept[k] = Math.floor(v);
                    }
                  }
                  if (Array.isArray(parsed.flashcardsKnown)) {
                    const cleanCards = parsed.flashcardsKnown.filter(
                      (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
                    );
                    try {
                      localStorage.setItem('sa11_flashcards_known_v1', JSON.stringify(cleanCards));
                    } catch {
                      // ignore
                    }
                  }
                  let cleanGrand: string[] | undefined;
                  if (Array.isArray(parsed.grandCompletedIds)) {
                    cleanGrand = parsed.grandCompletedIds.filter(
                      (x: unknown): x is string => typeof x === 'string'
                    );
                    try {
                      localStorage.setItem('sa11_grand_completed_v1', JSON.stringify(cleanGrand));
                    } catch {}
                  }
                  let cleanExam: string[] | undefined;
                  if (Array.isArray(parsed.examModesDone)) {
                    cleanExam = parsed.examModesDone.filter(
                      (x: unknown): x is string => typeof x === 'string'
                    );
                    try {
                      localStorage.setItem('sa11_exam_modes_done_v1', JSON.stringify(cleanExam));
                    } catch {}
                  }
                  onImportProgress(cleanMap, cleanWeak, cleanConcept, cleanGrand, cleanExam);
                  setMsg('İlerleme, test ve kart yedeği yüklendi!');
                } else {
                  setMsg('Geçersiz yedek dosyası.');
                }
              } catch {
                setMsg('Dosya okunamadı.');
              }
            }}
          />
        </>
      )}
      {certUnlocked && (
        <input
          type="text"
          className="input"
          value={studentName}
          onChange={(e) => setStudentName(e.target.value)}
          placeholder="Sertifika adı..."
          aria-label="Sertifika üzerinde görünecek ad"
          style={{ width: 138, padding: '4px 8px', fontSize: 12 }}
        />
      )}
      <button
        className={`btn btn-sm ${certUnlocked ? 'btn-ok' : ''}`}
        disabled={!certUnlocked}
        title={
          certUnlocked
            ? 'Kazandığın sertifikayı SVG olarak indir'
            : `Sertifika için önce Aşama 1–5 Temel Müzik Parkurunu tamamla (${coreDone}/${coreTotal})`
        }
        onClick={() =>
          downloadGraduationCertificate(
            completedSteps,
            totalSteps,
            studentName,
            isFullGrad
              ? 'TAM KAPSAMLI AKADEMİ MEZUNİYET SERTİFİKASI'
              : 'TEMEL MÜZİK TEORİSİ &amp; SOLFEJ SERTİFİKASI'
          )
        }
      >
        <Award size={12} />{' '}
        {isFullGrad
          ? 'Mezuniyet Sertifikası (SVG)'
          : isCoreGrad
            ? 'Temel Sertifika İndir (SVG)'
            : `🔒 Sertifika (${coreDone}/${coreTotal})`}
      </button>
      {msg && (
        <span className="chip ok" style={{ fontSize: 11 }}>
          <CheckCircle2 size={11} /> {msg}
        </span>
      )}
      {isFullGrad && (
        <span className="chip accent" style={{ fontSize: 11 }}>
          <Sparkles size={11} /> {totalSteps}/{totalSteps} Mezun!
        </span>
      )}
    </div>
  );
};
