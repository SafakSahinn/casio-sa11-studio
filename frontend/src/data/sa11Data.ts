// Casio SA-11 Authentic Specifications, 32-Key Map (F3–C6), 100-Tone Bank & Music Theory Curriculum

export interface SA11Key {
  index: number; // 0..31
  midi: number; // 53 (F3) .. 84 (C6)
  note: string; // e.g. "F3", "F#3", "C4"
  solfege: string; // e.g. "Fa", "Fa♯", "Do"
  freq: number; // Hz
  isBlack: boolean;
  whiteIndex: number; // 0..18 for white keys, or preceding white key index for black keys
  rhythmOrAccomp: string; // Authentic SA-11 printed label above key
  pcKey?: string; // Optional PC keyboard shortcut for quick testing
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SOLFEGE_TR = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'];

// Authentic 19 Auto-Rhythms (white keys) & 13 Super Accompaniment Patterns (black keys) from Casio SA-11 Manual p.4
export const SA11_AUTO_RHYTHMS = [
  'ROCK 1',
  'ROCK 2',
  '16 BEAT 1',
  '16 BEAT 2',
  'DISCO 1',
  'DISCO 2',
  'DISCO 3',
  'POPS 1',
  'POPS 2',
  'POPS 3',
  'SLOW ROCK',
  'SWING',
  'MARCH',
  'REGGAE',
  'TANGO',
  'SAMBA',
  'BOSSA NOVA',
  'BEGUINE',
  'WALTZ',
];

export const SA11_SUPER_ACCOMP = [
  'ROCK',
  'POPS',
  'FUNK',
  'SLOW ROCK',
  'LATIN',
  'JUNGLE',
  'ORIENT',
  'BAGPIPER',
  'FANFARE',
  "CHILD'S PLAY",
  'CLASSICAL',
  'COMPUTER',
  'NEW AGE MUSIC',
];

const PC_SHORTCUTS: Record<number, string> = {
  53: 'z',
  54: '1',
  55: 'x',
  56: '2',
  57: 'c',
  58: '3',
  59: 'v',
  60: 'a',
  61: 'w',
  62: 's',
  63: 'e',
  64: 'd',
  65: 'f',
  66: 't',
  67: 'g',
  68: 'y',
  69: 'h',
  70: 'u',
  71: 'j',
  72: 'k',
  73: 'o',
  74: 'l',
};

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export const SA11_KEYS: SA11Key[] = (() => {
  const keys: SA11Key[] = [];
  let whiteIdx = -1;
  let blackCount = 0;

  for (let i = 0; i < 32; i++) {
    const midi = 53 + i; // F3 (53) to C6 (84)
    const pc = midi % 12;
    const octave = Math.floor(midi / 12) - 1;
    const name = NOTE_NAMES[pc];
    const isBlack = name.includes('#');

    if (!isBlack) {
      whiteIdx += 1;
    }

    const label = isBlack ? (SA11_SUPER_ACCOMP[blackCount++] ?? '') : (SA11_AUTO_RHYTHMS[whiteIdx] ?? '');

    keys.push({
      index: i,
      midi,
      note: `${name}${octave}`,
      solfege: `${SOLFEGE_TR[pc]}${octave}`,
      freq: Number(midiToFreq(midi).toFixed(2)),
      isBlack,
      whiteIndex: whiteIdx,
      rhythmOrAccomp: label,
      pcKey: PC_SHORTCUTS[midi],
    });
  }
  return keys;
})();

export function findClosestSA11Key(freqHz: number): { key: SA11Key; cents: number } | null {
  if (freqHz < 160 || freqHz > 1120) return null;
  const exactMidi = 69 + 12 * Math.log2(freqHz / 440);
  const roundedMidi = Math.round(exactMidi);
  if (roundedMidi < 53 || roundedMidi > 84) return null;
  const cents = Math.round((exactMidi - roundedMidi) * 100);
  const key = SA11_KEYS[roundedMidi - 53];
  return key ? { key, cents } : null;
}

// =========================================================================
// Authentic 100-Tone Bank (Casio SA-10 / SA-11)
// =========================================================================

export type ToneCategory =
  | 'Piyano & Org'
  | 'Bakır & Üflemeli'
  | 'Yaylı & Gitar'
  | 'Bas & Etnik'
  | 'Synth & Pad'
  | 'Efekt & SFX'
  | 'Perküsyon & Davul'
  | 'Split & Kombine';

export interface SA11Tone {
  code: string; // "00".."99"
  name: string;
  category: ToneCategory;
  description: string;
  playingTip: string;
  recommendedFilter: {
    approx: 'butterworth' | 'cheby1' | 'bessel' | 'ellip';
    ftype: 'lowpass' | 'highpass' | 'bandpass';
    fc: number;
    fcHigh?: number;
    reason: string;
  };
  practiceMidi: number[];
  synthWave: OscillatorType;
  synthDecay: number;
}

const RAW_TONE_NAMES: string[] = [
  // 00-09
  'Piano',
  'Elec Piano',
  'Honky-Tonk Piano',
  'Harpsichord',
  'Jazz Organ',
  'Elec Organ',
  'Pipe Organ',
  'Church Organ',
  'Street Organ',
  'Accordion',
  // 10-19
  'Brass Ens',
  'Warm Brass',
  'Trumpet',
  'Tuba',
  'Brass Hit',
  'Wind Ens',
  'English Horn',
  'Oboe',
  'Bassoon',
  'Clarinet',
  // 20-29
  'Samba Whistle',
  'Whistle',
  'Quena',
  'Flute',
  'Flute-Vib',
  'Ocarina',
  'Bagpipe',
  'Harmonica',
  'Chorus',
  'Brass-Strings',
  // 30-39
  'Strings',
  'Warm Strings',
  'Violin',
  'Violin-Piano',
  'Cello',
  'Elec Guitar',
  'Jazz Guitar',
  'Mute Guitar',
  'Metal Guitar',
  'Slap Bass',
  // 40-49
  'Elec Bass',
  'Wood Bass',
  'Snare Bass',
  'Ukulele',
  'Banjo',
  'Sitar',
  'Mandolin',
  'Harp',
  'Taishokoto',
  'Shamisen',
  // 50-59
  'Synth-Piano',
  'Synth-Celesta',
  'Synth-Clavi',
  'Synth-Accordion',
  'Synth-Brass',
  'Synth-Reed',
  'Synth-Lead',
  'Synth-Strings',
  'Synth-Guitar',
  'Synth-Bass',
  // 60-69
  'Glass Harmonica',
  'Fantasy',
  'Waw Voice',
  'Twinkle Echo',
  'Metal Lead',
  'Cathedral',
  'Cosmic Dance',
  'Plunk Extend',
  'Pop Lead',
  'Pearl Drop',
  // 70-79
  'Airplane',
  'Ambulance',
  'Insect',
  'Emergency Alarm',
  'Laser Beam',
  'Cosmic Sound',
  'Telephone',
  'Car Horn',
  'Computer Sound',
  'Typewriter',
  // 80-89
  'Vibraphone',
  'Marimba',
  'Church Bells',
  'Bells',
  'Gamelan',
  'Afro Percussion',
  'Ethnic Percussion',
  'Sample Percussion',
  'Matsuri',
  'Wadaiko',
  // 90-99
  'Triangle',
  'Conga/Agogo',
  'Cowbell/Clave',
  'Tom',
  'Rock Drum',
  'Swing Drum',
  'Bass/Piano (Split)',
  'Bass/Trumpet (Split)',
  'Piano/Flute (Split)',
  'Strings/Oboe (Split)',
];

function classifyTone(idx: number): {
  category: ToneCategory;
  description: string;
  playingTip: string;
  recommendedFilter: SA11Tone['recommendedFilter'];
  practiceMidi: number[];
  synthWave: OscillatorType;
  synthDecay: number;
} {
  if (idx <= 9) {
    return {
      category: 'Piyano & Org',
      description:
        'Klasik tuşlu çalgı PCM tonu. Akor eşlikleri ve temel melodi eğitimi için dengeli harmonik yapı sunar.',
      playingTip:
        'SA-11 4 nota polifoniktir; sol elde 1 bas nota + sağ elde 3 sesli akor (triad) ile temiz sonuç alırsınız.',
      recommendedFilter: {
        approx: 'bessel',
        ftype: 'lowpass',
        fc: 6200,
        reason: '8-bit piyano/org ataklarını bozmadan üst frekans tıslamasını yumuşatır.',
      },
      practiceMidi: [60, 64, 67, 72, 67, 64, 60],
      synthWave: idx >= 4 ? 'sawtooth' : 'triangle',
      synthDecay: idx >= 4 ? 0.65 : 0.45,
    };
  }
  if (idx <= 29) {
    return {
      category: 'Bakır & Üflemeli',
      description: 'Nefesli ve bakır üflemeli karakterli ton. Belirgin orta-yüksek harmoniklere sahiptir.',
      playingTip:
        'Legato (notaları birbirine bağlayarak) çalmak nefesli hissiyatını güçlendirir; kısa nefes boşlukları bırakın.',
      recommendedFilter: {
        approx: 'butterworth',
        ftype: 'bandpass',
        fc: 150,
        fcHigh: 4800,
        reason: 'Üflemeli formant bandını korurken 50 Hz uğultuyu ve dijital parlaklığı dengeler.',
      },
      practiceMidi: [65, 67, 69, 72, 74, 72, 69, 65],
      synthWave: idx <= 14 ? 'sawtooth' : 'sine',
      synthDecay: 0.55,
    };
  }
  if (idx <= 38) {
    return {
      category: 'Yaylı & Gitar',
      description:
        'Yaylı enstrüman veya elektro/caz gitar PCM tınısı. Melodik solo ve arka plan padleri için uygundur.',
      playingTip:
        'Yaylılarda uzun basılı notalar, gitarlarda ise staccato (kısa vuruşlu) ritmik kalıplar deneyin.',
      recommendedFilter: {
        approx: 'cheby1',
        ftype: 'lowpass',
        fc: 5200,
        reason: 'Yaylı ve gitar gövdesine sıcak analog karakter kazandırır.',
      },
      practiceMidi: [60, 62, 64, 67, 69, 67, 64, 62],
      synthWave: 'sawtooth',
      synthDecay: 0.5,
    };
  }
  if (idx <= 49) {
    return {
      category: 'Bas & Etnik',
      description:
        'Alt frekans basları ve geleneksel telli/etnik enstrümanlar (Sitar, Shamisen, Banjo, Harp).',
      playingTip:
        'Bas tonlarını klavyenin sol yarısında (F3–C4), etnik tellileri orta-üst oktavlarda arpej şeklinde çalın.',
      recommendedFilter: {
        approx: 'butterworth',
        ftype: 'lowpass',
        fc: idx <= 42 ? 1800 : 5800,
        reason:
          idx <= 42
            ? 'Bas temel frekansını güçlendirir, üst parazitleri temizler.'
            : 'Telli tınısının parlaklığını koruyarak gürültüyü azaltır.',
      },
      practiceMidi: idx <= 42 ? [53, 55, 57, 60, 57, 55, 53] : [62, 65, 67, 69, 74, 69, 67],
      synthWave: 'triangle',
      synthDecay: 0.35,
    };
  }
  if (idx <= 69) {
    return {
      category: 'Synth & Pad',
      description: '1990 dönemi Casio lo-fi dijital sentezleyici, atmosferik pad ve retro lead tonları.',
      playingTip:
        'Kayıt Stüdyosu ve Music Maker modlarında davul ritmi üzerine melodi/arpej katmanı olarak harika çalışır.',
      recommendedFilter: {
        approx: 'cheby1',
        ftype: 'lowpass',
        fc: 4200,
        reason: 'Klasik analog synth filtresi gibi keskin geçiş ve sıcak rezonans etkisi verir.',
      },
      practiceMidi: [60, 67, 72, 71, 67, 64, 60],
      synthWave: 'square',
      synthDecay: 0.55,
    };
  }
  if (idx <= 79) {
    return {
      category: 'Efekt & SFX',
      description: 'Ses efektleri ve deneysel 8-bit sesler (79 Typewriter, SA-11 düğme tık sesidir!).',
      playingTip:
        'Music Maker projelerinde geçiş efekti (transition) veya lo-fi beat içinde vurgu olarak kullanabilirsiniz.',
      recommendedFilter: {
        approx: 'butterworth',
        ftype: 'highpass',
        fc: 120,
        reason: 'Efekt kayıtlarındaki alt frekans gürültüsünü ve DC ofseti temizler.',
      },
      practiceMidi: [60, 64, 67, 70, 72],
      synthWave: 'square',
      synthDecay: 0.25,
    };
  }
  if (idx <= 95) {
    return {
      category: 'Perküsyon & Davul',
      description: 'Tonal perküsyon (Vibraphone, Marimba, Gamelan) ve davul kitleri (Rock/Swing Drum).',
      playingTip:
        'Kısa ve net vuruşlarla ritim kalıpları çalın; Bessel filtre vuruş keskinliğini (transient) en iyi koruyan filtredir.',
      recommendedFilter: {
        approx: 'bessel',
        ftype: 'lowpass',
        fc: 7800,
        reason: 'Doğrusal faz karakteri ile davul/perküsyon vuruşlarının netliğini bozmaz.',
      },
      practiceMidi: [60, 62, 64, 67, 69, 72],
      synthWave: 'triangle',
      synthDecay: 0.22,
    };
  }
  return {
    category: 'Split & Kombine',
    description:
      'Klavyeyi sol ve sağ bölgelere ayıran çift enstrümanlı (Split) performans tonu (Kılavuz s.1).',
    playingTip:
      'Sol elinizle bas/eşlik bölgesini (F3–B3), sağ elinizle melodi bölgesini (C4–C6) aynı anda çalın.',
    recommendedFilter: {
      approx: 'butterworth',
      ftype: 'bandpass',
      fc: 80,
      fcHigh: 7200,
      reason: 'Hem sol el bas hem sağ el melodi bandını temiz şekilde geçirir.',
    },
    practiceMidi: [53, 60, 64, 67, 55, 62, 67, 71],
    synthWave: 'triangle',
    synthDecay: 0.45,
  };
}

export const SA11_TONES: SA11Tone[] = RAW_TONE_NAMES.map((name, idx) => {
  const code = String(idx).padStart(2, '0');
  const meta = classifyTone(idx);
  return {
    code,
    name,
    ...meta,
  };
});

// =========================================================================
// Basic Music Theory Curriculum (Notalardan İtibaren — From Scratch)
// =========================================================================

export interface MusicLesson {
  id: string;
  unit: 'Ünite 1 · İlk Notalar' | 'Ünite 2 · Porte & Oktav' | 'Ünite 3 · Gam & Akor';
  level: 'Başlangıç' | 'Temel' | 'Orta';
  title: string;
  subtitle: string;
  newNotesLabel: string;
  summary: string;
  theoryPoints: string[];
  recommendedToneCode: string;
  exerciseTitle: string;
  targetMidiSequence: number[];
  fingerings?: number[]; // 1=Başparmak, 2=İşaret, 3=Orta, 4=Yüzük, 5=Serçe
  accidentalStyle?: 'sharp' | 'flat' | 'mixed';
  keySignature?: 'C' | 'G' | 'D' | 'A' | 'F' | 'Bb' | 'Eb';
  timeSignature?: string;
}

export const MUSIC_LESSONS: MusicLesson[] = [
  // === ÜNİTE 1: İLK NOTALAR & 5 PARMAK POZİSYONU ===
  {
    id: 'lesson-1-middle-c',
    unit: 'Ünite 1 · İlk Notalar',
    level: 'Başlangıç',
    title: '1. İlk Notamız: Orta Do (C4)',
    subtitle: 'Ek çizgili Do notası ve 1. parmak (başparmak)',
    newNotesLabel: 'Yeni Nota: Do (C4)',
    summary:
      'Klasik piyano eğitimi her zaman Orta Do (C4) ile başlar. İkili siyah tuş grubunun hemen solundaki beyaz tuş Do notasıdır ve dizeğin altında kendi kısa ek çizgisi üzerinde oturur.',
    theoryPoints: [
      'Casio SA-11 üzerinde soldan 5. beyaz tuş Orta Do (C4 = 261.63 Hz) notasıdır.',
      'Sağ elin 1. parmağını (başparmak) Orta Do tuşunun üzerine rahatça yerleştirin.',
      'Her vuruşta içten "1 – 2 – 3 – 4" sayarak eşit tempoda basın.',
    ],
    recommendedToneCode: '00',
    exerciseTitle: 'Orta Do (C4) tuşuna 1. parmakla 4 kez eşit aralıkla basın:',
    targetMidiSequence: [60, 60, 60, 60],
    fingerings: [1, 1, 1, 1],
  },
  {
    id: 'lesson-2-c-d',
    unit: 'Ünite 1 · İlk Notalar',
    level: 'Başlangıç',
    title: '2. Do ve Re (C4 – D4)',
    subtitle: '1. ve 2. parmak ile komşu nota geçişi',
    newNotesLabel: 'Yeni Nota: Re (D4)',
    summary:
      'Orta Do’nun hemen sağındaki beyaz tuş Re (D4) notasıdır (ikili siyah tuşların tam ortasındadır). Dizekte en alt çizginin hemen altında durur.',
    theoryPoints: [
      'Do (C4) → 1. parmak (başparmak), Re (D4) → 2. parmak (işaret parmağı).',
      'Elinizi kaydırmadan yalnızca parmaklarınızı sırayla kaldırıp indirin.',
      'Porte üzerinde Do’nun ek çizgili, Re’nin ise 1. çizgiye bitişik olduğuna dikkat edin.',
    ],
    recommendedToneCode: '00',
    exerciseTitle: 'Do – Re geçiş alıştırması (1. ve 2. parmak):',
    targetMidiSequence: [60, 62, 60, 62, 60, 60, 62, 60],
    fingerings: [1, 2, 1, 2, 1, 1, 2, 1],
  },
  {
    id: 'lesson-3-c-d-e',
    unit: 'Ünite 1 · İlk Notalar',
    level: 'Başlangıç',
    title: '3. Do – Re – Mi (İlk Çizgi & İlk Şarkı)',
    subtitle: '3 nota ile "Mary Had a Little Lamb"',
    newNotesLabel: 'Yeni Nota: Mi (E4)',
    summary:
      'Mi (E4) notası, Sol Anahtarı dizeğinin en altındaki 1. çizginin tam üzerine oturur. Sadece Do–Re–Mi kullanarak ilk gerçek melodimizi çalacağız!',
    theoryPoints: [
      'Mi (E4) ikili siyah tuş grubunun hemen sağındaki beyaz tuştur → 3. parmak (orta parmak).',
      'Artık 3 notayı portede ayırt edebilirsiniz: Do (ek çizgi), Re (çizgi altı), Mi (1. çizgi).',
      'İsterseniz "Nota Adları Gizli" butonuna basıp sadece dizekten okuyarak çalmayı deneyin!',
    ],
    recommendedToneCode: '00',
    exerciseTitle: 'İlk 3 notalık şarkımız (Mi–Re–Do–Re–Mi–Mi–Mi–Re–Re–Re–Mi–Mi–Mi):',
    targetMidiSequence: [64, 62, 60, 62, 64, 64, 64, 62, 62, 62, 64, 64, 64],
    fingerings: [3, 2, 1, 2, 3, 3, 3, 2, 2, 2, 3, 3, 3],
  },
  {
    id: 'lesson-4-c-d-e-f',
    unit: 'Ünite 1 · İlk Notalar',
    level: 'Başlangıç',
    title: '4. Fa Notası (F4) — İlk Aralık',
    subtitle: '4. parmak (yüzük parmağı) kontrolü',
    newNotesLabel: 'Yeni Nota: Fa (F4)',
    summary:
      'Fa (F4), üçlü siyah tuş grubunun hemen solundaki beyaz tuştur ve dizekte 1. ile 2. çizgi arasındaki 1. boşluğa (aralığa) oturur.',
    theoryPoints: [
      'Mi (E4) ile Fa (F4) arasında siyah tuş yoktur; araları yarım sestir.',
      '4. parmak (yüzük parmağı) doğal olarak daha zayıftır; yavaş ve net basarak güçlendirin.',
      'Dizekte çizgi-aralık sırasını fark edin: Mi (1. çizgi) → Fa (1. aralık).',
    ],
    recommendedToneCode: '00',
    exerciseTitle: 'Do – Re – Mi – Fa çıkışı ve inişi:',
    targetMidiSequence: [60, 62, 64, 65, 65, 64, 62, 60, 60, 64, 65, 64, 62, 60],
    fingerings: [1, 2, 3, 4, 4, 3, 2, 1, 1, 3, 4, 3, 2, 1],
  },
  {
    id: 'lesson-5-five-finger',
    unit: 'Ünite 1 · İlk Notalar',
    level: 'Başlangıç',
    title: '5. Sol Notası (G4) & 5 Parmak Pozisyonu',
    subtitle: 'Sol Anahtarı’na adını veren 2. çizgi + Neşeye Övgü',
    newNotesLabel: 'Yeni Nota: Sol (G4)',
    summary:
      'Sol (G4) notası dizekte alttan 2. çizgide bulunur — Sol Anahtarı (𝄞) kıvrımı tam bu çizgiden başlar! Artık 5 parmağınızla Beethoven’ın Neşeye Övgü temasını çalabilirsiniz.',
    theoryPoints: [
      'C Pozisyonu: 1=Do, 2=Re, 3=Mi, 4=Fa, 5=Sol (serçe parmak).',
      'Elinizi hiç kaydırmadan tüm melodiyi sadece 5 parmakla çalın.',
      'Bu 5 notayı gözü kapalı okuyabildiğinizde temel nota okumanın yarısını geçmiş olursunuz!',
    ],
    recommendedToneCode: '00',
    exerciseTitle: 'Beethoven — Neşeye Övgü (Ode to Joy, 5 parmak):',
    targetMidiSequence: [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62],
    fingerings: [3, 3, 4, 5, 5, 4, 3, 2, 1, 1, 2, 3, 3, 2, 2],
  },

  // === ÜNİTE 2: TAM OKTAV & PORTE OKUMA ===
  {
    id: 'lesson-6-a-b',
    unit: 'Ünite 2 · Porte & Oktav',
    level: 'Temel',
    title: '6. La (A4) ve Si (B4) — Dizeğin Ortası',
    subtitle: '2. aralık (La = 440 Hz) ve 3. çizgi (Si)',
    newNotesLabel: 'Yeni Notalar: La (A4), Si (B4)',
    summary:
      'La4 (440 Hz) tüm müzik dünyasının referans akort notasıdır ve 2. aralıkta yer alır. Si4 ise tam ortadaki 3. çizgidedir (bu çizgiden itibaren nota sapları aşağı bakar).',
    theoryPoints: [
      'Sol → La geçişinde elinizi hafifçe sağa açın (veya parmak geçişi yapın).',
      'Twinkle Twinkle melodisi Do–Sol tam beşli sıçraması ve La notası için en klasik etüttür.',
    ],
    recommendedToneCode: '80',
    exerciseTitle: 'Twinkle Twinkle (Do–Sol–La geçişi):',
    targetMidiSequence: [60, 60, 67, 67, 69, 69, 67, 65, 65, 64, 64, 62, 62, 60],
    fingerings: [1, 1, 4, 4, 5, 5, 4, 4, 4, 3, 3, 2, 2, 1],
  },
  {
    id: 'lesson-7-c-major-scale',
    unit: 'Ünite 2 · Porte & Oktav',
    level: 'Temel',
    title: '7. İnce Do (C5) & Do Majör Gamı',
    subtitle: 'Klasik piyano başparmak altından geçiş tekniği (1-2-3 → 1-2-3-4-5)',
    newNotesLabel: 'Yeni Nota: İnce Do (C5)',
    summary:
      'İnce Do (C5 = 523.25 Hz) 3. aralıkta oturur ve Orta Do’nun tam 2 katı frekansındadır. 8 notalık gamı 5 parmakla çalmak için Mi’den sonra başparmağı alttan Fa’ya geçiririz.',
    theoryPoints: [
      'Çıkış parmak numaraları: Do(1) – Re(2) – Mi(3) → [başparmak alttan] → Fa(1) – Sol(2) – La(3) – Si(4) – Do(5).',
      'İniş parmak numaraları: 5 – 4 – 3 – 2 – 1 → [3. parmak üstten Mi’ye] → 3 – 2 – 1.',
    ],
    recommendedToneCode: '00',
    exerciseTitle: 'Do Majör gamı tam çıkış ve iniş (C4 → C5 → C4):',
    targetMidiSequence: [60, 62, 64, 65, 67, 69, 71, 72, 71, 69, 67, 65, 64, 62, 60],
    fingerings: [1, 2, 3, 1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 2, 1],
  },
  {
    id: 'lesson-8-staff-lines-spaces',
    unit: 'Ünite 2 · Porte & Oktav',
    level: 'Temel',
    title: '8. Tüm Porte Okuma (5 Çizgi & 4 Aralık)',
    subtitle: 'Mi-Sol-Si-Re-Fa (Çizgiler) ve Fa-La-Do-Mi (Aralıklar)',
    newNotesLabel: 'Yeni Notalar: Re5, Mi5, Fa5',
    summary:
      'Sol anahtarındaki tüm 5 çizgiyi (Mi4–Sol4–Si4–Re5–Fa5) ve tüm 4 aralığı (Fa4–La4–Do5–Mi5) portede tek bakışta tanıma etüdü.',
    theoryPoints: [
      'Çizgiler (alttan üste): Mi – Sol – Si – Re – Fa.',
      'Aralıklar (alttan üste): Fa – La – Do – Mi (F-A-C-E).',
      'Bu derste "Nota Adları Gizli" yaparak gözünüzü porteye alıştırın!',
    ],
    recommendedToneCode: '01',
    exerciseTitle: 'Önce 5 çizgiyi yukarı çıkın, sonra 4 aralığı aşağı inin:',
    targetMidiSequence: [64, 67, 71, 74, 77, 76, 72, 69, 65],
    fingerings: [1, 2, 3, 4, 5, 5, 3, 2, 1],
  },

  // === ÜNİTE 3: SİYAH TUŞLAR, GAM & AKORLAR ===
  {
    id: 'lesson-9-sharps',
    unit: 'Ünite 3 · Gam & Akor',
    level: 'Temel',
    title: '9. Siyah Tuşlar: Diyez (♯) ve Bemol (♭)',
    subtitle: 'Yarım ses (semitone) ve kromatik geçişler',
    newNotesLabel: 'Yeni İşaret: Diyez (♯)',
    summary:
      'Siyah tuşlar, komşu iki beyaz tuş arasındaki yarım seslik basamaklardır. Diyez (♯) notayı yarım ses inceltir (sağdaki siyah tuş), Bemol (♭) yarım ses kalınlaştırır.',
    theoryPoints: [
      'Do (C) ile Re (D) arasındaki siyah tuş: Do♯ (C#) veya Re♭ (Db).',
      'Mi–Fa ve Si–Do arasında siyah tuş yoktur.',
      'Bir oktavda 7 beyaz + 5 siyah = 12 yarım ses bulunur.',
    ],
    recommendedToneCode: '01',
    exerciseTitle: 'Kromatik geçiş alıştırması (C – C♯ – D – D♯ – E – F – F♯ – G):',
    targetMidiSequence: [60, 61, 62, 63, 64, 65, 66, 67],
    fingerings: [1, 3, 1, 3, 1, 2, 3, 4],
  },
  {
    id: 'lesson-10-octaves',
    unit: 'Ünite 3 · Gam & Akor',
    level: 'Temel',
    title: '10. Kalın Bölge (F3–B3) & Oktav Matematiği',
    subtitle: 'SA-11’in en sol tuşundan oktav sıçramaları',
    newNotesLabel: 'Yeni Bölge: Fa3 – Si3',
    summary:
      'Casio SA-11’in en sol tuşu Fa3 (174.61 Hz) ile başlar. Her oktav yukarı çıktığınızda frekans tam 2 katına çıkar: f(n) = 440 × 2^((n-69)/12).',
    theoryPoints: [
      'Fa3 = 174.61 Hz → Fa4 = 349.23 Hz → Fa5 = 698.46 Hz.',
      'Do4 = 261.63 Hz → Do5 = 523.25 Hz → Do6 = 1046.50 Hz.',
    ],
    recommendedToneCode: '06',
    exerciseTitle: 'Oktav sıçramaları (F3 → F4 → C4 → C5 → F4 → F5):',
    targetMidiSequence: [53, 65, 60, 72, 65, 77],
    fingerings: [1, 5, 1, 5, 1, 5],
  },
  {
    id: 'lesson-11-f-major',
    unit: 'Ünite 3 · Gam & Akor',
    level: 'Orta',
    title: '11. Majör Gam Kalıbı: Fa Majör (F Major)',
    subtitle: 'T–T–Y–T–T–T–Y formülü ve Si♭ (Bb3) siyah tuşu',
    newNotesLabel: 'Yeni Gam: Fa Majör (1♭: Si♭)',
    summary:
      'Tüm majör gamlar "Tam–Tam–Yarım–Tam–Tam–Tam–Yarım" aralığını izler. SA-11’in en sol tuşu F3’ten başlayan Fa Majör gamında 4. nota siyah tuştur (Si♭ / Bb3).',
    theoryPoints: [
      'Fa Majör: F3 – G3 – A3 – B♭3 (Si♭) – C4 – D4 – E4 – F4.',
      'Sağ el Fa Majör parmak kuralı: 1–2–3–4 (Si♭’de 4. parmak!) → başparmak alttan 1–2–3–4.',
    ],
    recommendedToneCode: '30',
    exerciseTitle: 'Fa Majör gamını çalın (F3’ten F4’e, 1♭ donanımlı):',
    targetMidiSequence: [53, 55, 57, 58, 60, 62, 64, 65],
    fingerings: [1, 2, 3, 4, 1, 2, 3, 4],
    accidentalStyle: 'flat',
    keySignature: 'F',
  },
  {
    id: 'lesson-12-chords',
    unit: 'Ünite 3 · Gam & Akor',
    level: 'Orta',
    title: '12. Temel Akorlar & Arpejler (C – F – G)',
    subtitle: 'SA-11’in 4 nota polifonisiyle şarkı eşliği kurma',
    newNotesLabel: 'Akorlar: C, F, G Majör',
    summary:
      'Üç sesli temel akorlar (triad) yüzlerce şarkının armoni temelidir. Önce notaları sırayla (arpej) çalıp ardından birlikte basmayı deneyin.',
    theoryPoints: [
      'C Majör: Do – Mi – Sol (C4 – E4 – G4).',
      'F Majör: Fa – La – Do (F4 – A4 – C5).',
      'G Majör: Sol – Si – Re (G4 – B4 – D5).',
    ],
    recommendedToneCode: '36',
    exerciseTitle: 'C – F – G – C akor arpejlerini sırayla çalın:',
    targetMidiSequence: [60, 64, 67, 65, 69, 72, 67, 71, 74, 60, 64, 67],
    fingerings: [1, 3, 5, 1, 3, 5, 1, 3, 5, 1, 3, 5],
  },
];

// =========================================================================
// Famous Piano Education Repertoire (All arranged for Casio SA-11: F3–C6)
// =========================================================================

export type SongGenre = 'Klasik' | 'Film & Dizi' | 'Türk Müziği';

export interface FamousSong {
  id: string;
  composer: string;
  title: string;
  genre: SongGenre;
  era: string;
  difficulty: 'Kolay' | 'Orta' | 'İleri';
  bpm: number;
  recommendedToneCode: string;
  description: string;
  tip: string;
  midiSequence: number[];
  durations?: Array<4 | 3 | 2 | 1.5 | 1 | 0.5>;
  fingerings?: number[];
  accidentalStyle?: 'sharp' | 'flat' | 'mixed';
  keySignature?: 'C' | 'G' | 'D' | 'A' | 'F' | 'Bb' | 'Eb';
  timeSignature?: string;
}

export const FAMOUS_SONGS: FamousSong[] = [
  {
    id: 'beethoven-ode-to-joy',
    composer: 'Ludwig van Beethoven',
    title: 'Neşeye Övgü (9. Senfoni)',
    genre: 'Klasik',
    era: 'Klasik',
    difficulty: 'Kolay',
    bpm: 118,
    recommendedToneCode: '00',
    description:
      'Sadece 5 beyaz tuşla (C4–G4) çalınabilen, başlangıç piyano metodlarının vazgeçilmez ilk gerçek şarkısı.',
    tip: 'Sağ elinizi C4–G4 üzerine yerleştirip (1=Do, 2=Re, 3=Mi, 4=Fa, 5=Sol) elinizi kaydırmadan tüm melodiyi çalabilirsiniz.',
    midiSequence: [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64, 64, 62, 62],
    durations: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 0.5, 2],
    fingerings: [3, 3, 4, 5, 5, 4, 3, 2, 1, 1, 2, 3, 3, 2, 2],
    timeSignature: '4/4',
  },
  {
    id: 'pachelbel-canon',
    composer: 'Johann Pachelbel',
    title: 'Canon in D (Do Majör Kolay Düzenleme)',
    genre: 'Klasik',
    era: 'Barok',
    difficulty: 'Kolay',
    bpm: 92,
    recommendedToneCode: '00',
    description:
      'Orijinali Re Majör olan eserin başlangıç için tamamen beyaz tuşlarla Do Majör’e aktarılmış akıcı piyano düzenlemesi.',
    tip: 'Notaları birbirine bağlayarak (legato) yumuşak ve eşit tempoyla çalın.',
    midiSequence: [76, 74, 72, 71, 69, 67, 69, 71, 72, 71, 69, 67, 65, 64, 65, 67],
    durations: [2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1],
    fingerings: [5, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 1, 3],
    timeSignature: '4/4',
  },
  {
    id: 'beethoven-fur-elise',
    composer: 'Ludwig van Beethoven',
    title: 'Für Elise (Bagatelle No. 25)',
    genre: 'Klasik',
    era: 'Klasik / Romantik',
    difficulty: 'Orta',
    bpm: 112,
    recommendedToneCode: '00',
    description:
      'Dünya genelinde piyano eğitiminde en çok sevilen klasik başyapıt. Mi5–Re♯5 siyah tuş salınımıyla tanınır.',
    tip: 'E5–D♯5 geçişinde 5. ve 4. parmaklarınızı hafif ve eşit tempoda kullanın.',
    midiSequence: [76, 75, 76, 75, 76, 71, 74, 72, 69, 60, 64, 69, 71, 64, 68, 71, 72],
    durations: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.5, 0.5, 0.5, 0.5, 1.5, 0.5, 0.5, 0.5, 1.5],
    fingerings: [5, 4, 5, 4, 5, 2, 4, 3, 1, 1, 2, 3, 5, 1, 2, 4, 5],
    timeSignature: '3/8',
  },
  {
    id: 'beethoven-moonlight',
    composer: 'Ludwig van Beethoven',
    title: 'Ay Işığı Sonatı (Moonlight Sonata — 1. Bölüm)',
    genre: 'Klasik',
    era: 'Romantik',
    difficulty: 'Orta',
    bpm: 76,
    recommendedToneCode: '00',
    description:
      '4 diyezli (Do♯ Minör) üçlü arpej yürüyüşüyle ünlü, el esnekliği ve yumuşak tuş kontrolü kazandıran başyapıt.',
    tip: 'Her üçlü grubu (G♯4–C♯5–E5) acele etmeden, eşit aralıklarla ve yumuşak çalın.',
    midiSequence: [68, 73, 76, 68, 73, 76, 68, 73, 76, 68, 73, 76, 69, 73, 76, 69, 74, 78],
    durations: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    fingerings: [1, 3, 5, 1, 3, 5, 1, 3, 5, 1, 3, 5, 1, 3, 5, 1, 3, 5],
    timeSignature: '6/8',
  },
  {
    id: 'mozart-turkish-march',
    composer: 'Wolfgang Amadeus Mozart',
    title: 'Türk Marşı (Rondo Alla Turca)',
    genre: 'Klasik',
    era: 'Klasik',
    difficulty: 'İleri',
    bpm: 132,
    recommendedToneCode: '00',
    description: 'Mehter ritimlerinden esinlenen, çevik parmak tekniği kazandıran efsanevi Mozart sonatı.',
    tip: 'Önce %50 veya %75 hızda B4–A4–G♯4–A4 dörtlü gruplarını netleştirip sonra hızlanın.',
    midiSequence: [
      71, 69, 68, 69, 72, 74, 72, 71, 72, 76, 77, 76, 75, 76, 83, 81, 80, 81, 83, 81, 80, 81, 84,
    ],
    durations: [
      0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
      0.5, 1.5,
    ],
    fingerings: [3, 2, 1, 2, 4, 4, 3, 2, 3, 5, 4, 3, 2, 3, 5, 4, 3, 4, 5, 4, 3, 4, 5],
    timeSignature: '2/4',
  },
  {
    id: 'mozart-eine-kleine',
    composer: 'Wolfgang Amadeus Mozart',
    title: 'Küçük Bir Gece Müziği (Eine Kleine Nachtmusik)',
    genre: 'Klasik',
    era: 'Klasik',
    difficulty: 'Orta',
    bpm: 126,
    recommendedToneCode: '30',
    description: 'Canlı arpej sıçramalarıyla ritim duygusunu geliştiren en bilinen Mozart serenadı.',
    tip: 'G4–D4 sıçramalarını kısa ve enerjik (staccato) çalın; Ton 30 Strings ile orkestra hissi verir.',
    midiSequence: [67, 62, 67, 62, 67, 62, 67, 71, 74, 72, 69, 72, 69, 72, 69, 66, 69, 62],
    durations: [1, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 2, 1, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 2],
    fingerings: [3, 1, 3, 1, 3, 1, 2, 4, 5, 4, 2, 4, 2, 4, 2, 1, 3, 1],
    keySignature: 'G',
    timeSignature: '4/4',
  },
  {
    id: 'bach-minuet-in-g',
    composer: 'Johann Sebastian Bach',
    title: 'Sol Majör Minuet (BWV Anh. 114)',
    genre: 'Klasik',
    era: 'Barok',
    difficulty: 'Orta',
    bpm: 114,
    recommendedToneCode: '03',
    description:
      'Anna Magdalena Bach Defteri’nden 3/4 vals ölçüsünde, tüm konservatuvarların temel piyano parçası.',
    tip: 'Üçlü ölçü (1-2-3) hissini koruyun; Ton 03 Harpsichord (Klavsen) ile Barok tını yakalayabilirsiniz.',
    midiSequence: [74, 67, 69, 71, 72, 74, 67, 67, 76, 72, 74, 76, 78, 79, 67, 67],
    durations: [1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5, 1, 1, 1],
    fingerings: [5, 1, 2, 3, 4, 5, 1, 1, 3, 1, 2, 3, 4, 5, 1, 1],
    keySignature: 'G',
    timeSignature: '3/4',
  },
  {
    id: 'vivaldi-spring',
    composer: 'Antonio Vivaldi',
    title: 'Dört Mevsim: İlkbahar (Spring)',
    genre: 'Klasik',
    era: 'Barok',
    difficulty: 'Orta',
    bpm: 120,
    recommendedToneCode: '32',
    description: 'Neşeli ve parlak Barok keman konçertosunun en ünlü giriş teması.',
    tip: 'Ton 32 Violin veya 00 Piano ile canlı ve net vuruşlarla çalın.',
    midiSequence: [
      60, 64, 64, 64, 62, 60, 67, 67, 65, 64, 64, 64, 62, 60, 67, 67, 65, 64, 65, 67, 65, 64, 62,
    ],
    durations: [0.5, 1, 1, 1, 0.5, 0.5, 1.5, 0.5, 0.5, 1, 1, 1, 0.5, 0.5, 1.5, 0.5, 0.5, 1, 0.5, 1, 1, 1, 2],
    fingerings: [1, 3, 3, 3, 2, 1, 5, 5, 4, 3, 3, 3, 2, 1, 5, 5, 4, 3, 4, 5, 4, 3, 2],
    timeSignature: '4/4',
  },
  {
    id: 'chopin-nocturne',
    composer: 'Frédéric Chopin',
    title: 'Nocturne Op. 9 No. 2 (Ana Tema)',
    genre: 'Klasik',
    era: 'Romantik',
    difficulty: 'Orta',
    bpm: 84,
    recommendedToneCode: '00',
    description: 'Romantik dönemin en zarif gece müziği. İfade gücü ve yumuşak tuş kontrolü kazandırır.',
    tip: 'Acele etmeyin; uzun notalarda melodinin nefes almasına izin verin.',
    midiSequence: [67, 76, 74, 76, 74, 72, 67, 72, 69, 67, 65, 64, 62, 64, 65, 67],
    durations: [0.5, 1.5, 0.5, 0.5, 0.5, 1.5, 0.5, 1.5, 0.5, 1, 0.5, 0.5, 1, 0.5, 0.5, 2],
    fingerings: [1, 5, 4, 5, 4, 3, 1, 4, 3, 2, 1, 2, 1, 2, 3, 4],
    timeSignature: '3/4',
  },
  {
    id: 'tchaikovsky-swan-lake',
    composer: 'Pyotr Ilyich Tchaikovsky',
    title: 'Kuğu Gölü (Swan Lake Ana Tema)',
    genre: 'Klasik',
    era: 'Romantik',
    difficulty: 'Orta',
    bpm: 96,
    recommendedToneCode: '32',
    description: 'Dramatik minör tınısıyla ünlü bale teması. La Minör gamını pekiştirmek için mükemmeldir.',
    tip: 'E5 notasını güçlü başlatıp A4–B4–C5–D5 yükselişini akıcı şekilde bağlayın.',
    midiSequence: [76, 69, 71, 72, 74, 76, 72, 76, 72, 76, 69, 72, 69, 65, 72, 69],
    durations: [2, 0.5, 0.5, 0.5, 0.5, 1.5, 0.5, 1.5, 0.5, 1.5, 0.5, 0.5, 0.5, 0.5, 0.5, 2],
    fingerings: [5, 1, 2, 3, 4, 5, 3, 5, 3, 5, 2, 4, 2, 1, 4, 2],
    timeSignature: '4/4',
  },
  {
    id: 'satie-gymnopedie-1',
    composer: 'Erik Satie',
    title: 'Gymnopédie No. 1',
    genre: 'Klasik',
    era: 'Modern Klasik',
    difficulty: 'Orta',
    bpm: 78,
    recommendedToneCode: '01',
    description: 'Minimalist, dingin ve modern piyano eğitiminin en sevilen atmosferik parçası.',
    tip: 'Ton 01 Elec Piano veya 00 Piano ile yavaş ve meditatif bir tempoda çalın.',
    midiSequence: [78, 81, 79, 78, 73, 71, 73, 74, 69, 66],
    durations: [1, 1, 1, 1, 1, 1, 1, 1, 2, 3],
    fingerings: [3, 5, 4, 3, 2, 1, 2, 3, 2, 1],
    keySignature: 'D',
    timeSignature: '3/4',
  },
  {
    id: 'traditional-greensleeves',
    composer: 'Geleneksel (Rönesans)',
    title: 'Greensleeves',
    genre: 'Klasik',
    era: 'Rönesans / Klasik Etüt',
    difficulty: 'Orta',
    bpm: 100,
    recommendedToneCode: '47',
    description: '6/8 ölçüde, diyezli (G♯) armonik minör geçişi öğreten klasik piyano ve arp eseri.',
    tip: 'Sondaki G♯4 siyah tuşuna dikkat edin; Ton 47 Harp ile harika tınlar.',
    midiSequence: [69, 72, 74, 76, 77, 76, 74, 71, 67, 69, 71, 72, 69, 69, 68, 69, 71, 68, 64],
    durations: [0.5, 1, 0.5, 1, 0.5, 0.5, 1, 0.5, 1, 0.5, 0.5, 1, 0.5, 1, 0.5, 0.5, 1, 0.5, 1.5],
    fingerings: [1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 2, 2, 1, 2, 3, 2, 1],
    timeSignature: '6/8',
  },
  // --- Film & Dizi ---
  {
    id: 'amelie-comptine',
    composer: 'Yann Tiersen',
    title: "Comptine d'un autre été (Amélie)",
    genre: 'Film & Dizi',
    era: 'Modern Film Müziği',
    difficulty: 'Orta',
    bpm: 100,
    recommendedToneCode: '00',
    description:
      'Modern piyano öğrencilerinin en çok sevdiği, akıcı sağ el melodisine sahip ikonik film müziği.',
    tip: 'G4–B4–A4–G4 kalıbını hafif ve akıcı bir dokunuşla çalın.',
    midiSequence: [67, 71, 69, 67, 66, 67, 69, 66, 67, 71, 69, 67, 66, 67, 71, 74, 71],
    durations: [0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 1, 1],
    fingerings: [2, 4, 3, 2, 1, 2, 3, 1, 2, 4, 3, 2, 1, 2, 4, 5, 4],
    keySignature: 'G',
    timeSignature: '4/4',
  },
  {
    id: 'godfather-theme',
    composer: 'Nino Rota',
    title: 'The Godfather (Speak Softly Love)',
    genre: 'Film & Dizi',
    era: 'Film Müziği',
    difficulty: 'Kolay',
    bpm: 88,
    recommendedToneCode: '09',
    description:
      'Sinema tarihinin en unutulmaz minör melodisi. Ton 09 Accordion veya 00 Piano ile harika duyulur.',
    tip: 'E4–A4–C5–B4 yükselişinde duygulu ve bağlı (legato) geçişler yapın.',
    midiSequence: [
      64, 69, 72, 71, 69, 72, 69, 71, 69, 65, 67, 64, 64, 69, 72, 71, 69, 72, 69, 71, 69, 64, 63, 62,
    ],
    durations: [
      0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 2, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5,
      0.5, 0.5, 2,
    ],
    fingerings: [1, 2, 4, 3, 2, 4, 2, 3, 2, 1, 2, 1, 1, 2, 4, 3, 2, 4, 2, 3, 2, 3, 2, 1],
    timeSignature: '4/4',
  },
  {
    id: 'pirates-hes-a-pirate',
    composer: 'Klaus Badelt & Hans Zimmer',
    title: "Karayip Korsanları (He's a Pirate)",
    genre: 'Film & Dizi',
    era: 'Film Müziği',
    difficulty: 'Orta',
    bpm: 138,
    recommendedToneCode: '30',
    description: 'Yüksek enerjili, 6/8 tempolu macera teması. Ritim ve hız çalışması için birebirdir.',
    tip: 'A3–C4–D4–D4 girişini net ve vurgulu çalın; önce %75 hızda çalışabilirsiniz.',
    midiSequence: [57, 60, 62, 62, 62, 64, 65, 65, 65, 67, 64, 64, 62, 60, 60, 62],
    durations: [0.5, 0.5, 1, 1, 0.5, 0.5, 1, 1, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 1.5],
    fingerings: [1, 2, 3, 3, 3, 4, 5, 5, 5, 5, 3, 3, 2, 1, 1, 2],
    timeSignature: '6/8',
  },
  {
    id: 'harry-potter-hedwig',
    composer: 'John Williams',
    title: "Hedwig's Theme (Harry Potter)",
    genre: 'Film & Dizi',
    era: 'Film Müziği',
    difficulty: 'Orta',
    bpm: 108,
    recommendedToneCode: '51',
    description: 'Siyah tuş geçişlerini (D♯, F♯) keyifle öğreten büyülü celesta melodisi.',
    tip: 'Orijinal filmdeki gibi Ton 51 Synth-Celesta veya Ton 80 Vibraphone ile deneyin!',
    midiSequence: [59, 64, 67, 66, 64, 71, 69, 66, 64, 67, 66, 63, 65, 59],
    durations: [0.5, 1.5, 0.5, 1, 1.5, 0.5, 2, 2, 1.5, 0.5, 1, 1.5, 0.5, 2],
    fingerings: [1, 2, 4, 3, 2, 5, 4, 3, 2, 4, 3, 2, 3, 1],
    timeSignature: '3/4',
  },
  // --- Türk Müziği ---
  {
    id: 'asik-veysel-uzun-ince',
    composer: 'Aşık Veysel',
    title: 'Uzun İnce Bir Yoldayım',
    genre: 'Türk Müziği',
    era: 'Türk Halk Müziği',
    difficulty: 'Kolay',
    bpm: 96,
    recommendedToneCode: '00',
    description:
      'Türk halk müziğinin en sevilen eserlerinden biri. Sade ve akıcı minör dizisiyle başlangıç için idealdir.',
    tip: 'La4–Si4–Do5–Re5 yürüyüşünü yumuşak ve sabit ritimle çalın.',
    midiSequence: [69, 71, 72, 74, 74, 72, 71, 72, 71, 69, 67, 69, 69, 67, 69, 71, 69],
    durations: [0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 2],
    fingerings: [2, 3, 4, 5, 5, 4, 3, 4, 3, 2, 1, 2, 2, 1, 2, 3, 2],
    timeSignature: '4/4',
  },
  {
    id: 'uskudara-gider-iken',
    composer: 'Anonim (İstanbul Türküsü)',
    title: "Üsküdar'a Gider İken (Kâtibim)",
    genre: 'Türk Müziği',
    era: 'Klasik Türk Müziği',
    difficulty: 'Kolay',
    bpm: 112,
    recommendedToneCode: '09',
    description:
      'Dünyaca bilinen neşeli İstanbul türküsü. Akordeon (Ton 09) veya Piyano (Ton 00) ile çok keyiflidir.',
    tip: 'E4–F4–G♯4–A4 geçişindeki G♯4 siyah tuşuna dikkat ederek ritmik çalın.',
    midiSequence: [64, 65, 68, 69, 69, 68, 65, 64, 64, 65, 68, 69, 71, 69, 68, 65, 64],
    durations: [0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 0.5, 0.5, 2],
    fingerings: [1, 2, 3, 4, 4, 3, 2, 1, 1, 2, 3, 4, 5, 4, 3, 2, 1],
    timeSignature: '4/4',
  },
  {
    id: 'cokertme-ege',
    composer: 'Anonim (Ege Türküsü)',
    title: 'Çökertme',
    genre: 'Türk Müziği',
    era: 'Türk Halk Müziği',
    difficulty: 'Orta',
    bpm: 92,
    recommendedToneCode: '23',
    description:
      'Ege yöresinin duygusal ve etkileyici türküsü. Ton 23 Flute veya 00 Piano ile harika tınlar.',
    tip: 'Notaları koparmadan, nefesli enstrüman gibi akıcı çalmaya özen gösterin.',
    midiSequence: [69, 72, 71, 69, 67, 69, 67, 65, 64, 65, 67, 69, 67, 65, 64, 62, 64],
    durations: [0.5, 0.5, 0.5, 0.5, 1, 1.5, 0.5, 0.5, 0.5, 0.5, 1, 1.5, 0.5, 0.5, 1, 1, 1.5],
    fingerings: [3, 5, 4, 3, 2, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2],
    timeSignature: '9/8',
  },
  {
    id: 'sari-gelin',
    composer: 'Anonim (Anadolu)',
    title: 'Sarı Gelin',
    genre: 'Türk Müziği',
    era: 'Türk Halk Müziği',
    difficulty: 'Orta',
    bpm: 84,
    recommendedToneCode: '00',
    description: 'Yumuşak, lirik ve duygulu melodisiyle piyano ifadesini geliştiren klasik ezgi.',
    tip: 'Yavaş tempoda her notanın tınlamasına izin verin.',
    midiSequence: [69, 71, 72, 71, 69, 67, 69, 67, 65, 67, 65, 64, 62, 64, 65, 64],
    durations: [0.5, 0.5, 1, 0.5, 0.5, 0.5, 1, 0.5, 0.5, 1, 0.5, 0.5, 1, 0.5, 0.5, 2],
    fingerings: [3, 4, 5, 4, 3, 2, 3, 2, 1, 3, 2, 1, 2, 3, 4, 3],
    timeSignature: '6/8',
  },
];
