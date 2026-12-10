// Realistic, Accurately Tuned Multi-Instrument Web Audio Synthesizer for Casio SA-11 (100 Tones)
// Uses equal-temperament A4 = 440.00 Hz, master compressor (no clipping on 4-note chords),
// and distinct acoustic/FM/additive/plucked synthesis per instrument family.

import { midiToFreq, SA11Tone } from '../data/sa11Data';

interface ActiveVoice {
  stop: (immediate?: boolean) => void;
}

export class SA11SynthEngine {
  private masterCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private voices = new Map<number, ActiveVoice>();
  private noiseBuffer: AudioBuffer | null = null;

  private ensureMaster(ctx: AudioContext): AudioNode {
    if (!this.compressor || !this.masterGain || this.masterCtx !== ctx) {
      this.masterCtx = ctx;
      this.compressor = ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -12;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.003;
      this.compressor.release.value = 0.15;

      this.masterGain = ctx.createGain();
      this.masterGain.gain.value = 0.45;

      this.masterGain.connect(this.compressor);
      this.compressor.connect(ctx.destination);
    }
    return this.masterGain;
  }

  private createVoiceHandle(
    ctx: AudioContext,
    midi: number,
    env: GainNode,
    oscs: OscillatorNode[],
    nodesToDisconnect: AudioNode[],
    releaseSec: number,
    immediateReleaseSec = 0.02,
    autoStopAfterSec?: number
  ): ActiveVoice {
    let stopped = false;
    let cleanedUp = false;

    const cleanupNodes = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      for (const n of nodesToDisconnect) {
        try {
          n.disconnect();
        } catch {}
      }
      if (this.voices.get(midi) === handle) {
        this.voices.delete(midi);
      }
    };

    const handle: ActiveVoice = {
      stop: (immediate) => {
        if (stopped) return;
        stopped = true;
        const t = ctx.currentTime;
        const rel = immediate ? immediateReleaseSec : releaseSec;
        try {
          const gParam = env.gain as AudioParam & { cancelAndHoldAtTime?: (time: number) => AudioParam };
          if (typeof gParam.cancelAndHoldAtTime === 'function') {
            gParam.cancelAndHoldAtTime(t);
          } else {
            env.gain.cancelScheduledValues(t);
            env.gain.setValueAtTime(Math.max(0.0001, env.gain.value), t);
          }
          env.gain.exponentialRampToValueAtTime(0.0001, t + rel);
        } catch {}
        for (const o of oscs) {
          try {
            o.stop(t + rel + 0.02);
          } catch {}
        }
      },
    };

    if (autoStopAfterSec !== undefined) {
      const stopAt = ctx.currentTime + autoStopAfterSec;
      for (const o of oscs) {
        try {
          o.stop(stopAt);
        } catch {}
      }
    }

    if (oscs.length > 0) {
      oscs[0].onended = cleanupNodes;
    }

    return handle;
  }

  public setMasterVolume(vol: number): void {
    if (this.masterGain) {
      this.masterGain.gain.value = Math.max(0, Math.min(1.5, vol));
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (!this.noiseBuffer || this.noiseBuffer.sampleRate !== ctx.sampleRate) {
      const len = ctx.sampleRate * 1;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.noiseBuffer = buf;
    }
    return this.noiseBuffer;
  }

  public noteOn(ctx: AudioContext, midi: number, tone?: SA11Tone, velocity = 0.55): void {
    this.noteOff(midi, true);
    const out = this.ensureMaster(ctx);
    const freq = midiToFreq(midi);
    const safeVel = Math.max(0.01, Math.min(1, Number.isFinite(velocity) ? velocity : 0.55));
    const code = tone ? parseInt(tone.code, 10) : 0;

    let voice: ActiveVoice | null = null;
    // Authentic Casio SA-11 Split Tones (96–99): Left hand F3–B3 (<60) vs Right hand C4–C6 (>=60)
    if (code === 96) {
      voice = midi < 60
        ? this.playPlucked(ctx, out, midi, freq, safeVel, 950, 0.72, 'triangle')
        : this.playPiano(ctx, out, midi, freq, safeVel, false);
    } else if (code === 97) {
      voice = midi < 60
        ? this.playPlucked(ctx, out, midi, freq, safeVel, 950, 0.72, 'triangle')
        : this.playBrass(ctx, out, midi, freq, safeVel);
    } else if (code === 98) {
      voice = midi < 60
        ? this.playPiano(ctx, out, midi, freq, safeVel, false)
        : this.playWoodwind(ctx, out, midi, freq, safeVel, true);
    } else if (code === 99) {
      voice = midi < 60
        ? this.playStrings(ctx, out, midi, freq, safeVel)
        : this.playWoodwind(ctx, out, midi, freq, safeVel, false);
    } else if (code === 0 || code === 2 || code === 50) {
      voice = this.playPiano(ctx, out, midi, freq, safeVel, code === 2);
    } else if (code === 1 || code === 51 || code === 60) {
      voice = this.playElectricPiano(ctx, out, midi, freq, safeVel);
    } else if (code === 3 || code === 52) {
      voice = this.playPlucked(ctx, out, midi, freq, safeVel, 4200, 0.55, 'sawtooth');
    } else if (code >= 4 && code <= 9) {
      voice = this.playOrgan(ctx, out, midi, freq, safeVel, code === 6 || code === 7);
    } else if ((code >= 10 && code <= 14) || code === 54) {
      voice = this.playBrass(ctx, out, midi, freq, safeVel);
    } else if (code >= 15 && code <= 28) {
      voice = this.playWoodwind(ctx, out, midi, freq, safeVel, code >= 20 && code <= 25);
    } else if ((code >= 29 && code <= 34) || code === 57) {
      voice = this.playStrings(ctx, out, midi, freq, safeVel);
    } else if (code === 59) {
      // Tone 59: Synth-Bass (warm filtered bass)
      voice = this.playPlucked(ctx, out, midi, freq, safeVel, 920, 0.78, 'sawtooth');
    } else if (code >= 35 && code <= 49) {
      const isBass = code >= 39 && code <= 42;
      voice = this.playPlucked(ctx, out, midi, freq, safeVel, isBass ? 1100 : 3200, isBass ? 0.65 : 0.85, isBass ? 'triangle' : 'sawtooth');
    } else if (code >= 70 && code <= 79) {
      this.playSfx(ctx, out, freq, safeVel, code);
    } else if (code >= 80 && code <= 84) {
      voice = this.playBellMallet(ctx, out, midi, freq, safeVel, code === 81);
    } else if (code >= 85 && code <= 95) {
      this.playPercussion(ctx, out, freq, safeVel, midi, code);
    } else {
      voice = this.playSynthLead(ctx, out, midi, freq, safeVel);
    }

    if (voice) {
      this.voices.set(midi, voice);
    }
  }

  public noteOff(midi: number, immediate = false): void {
    const v = this.voices.get(midi);
    if (v) {
      v.stop(immediate);
      this.voices.delete(midi);
    }
  }

  public allNotesOff(): void {
    for (const [, v] of this.voices) {
      v.stop(true);
    }
    this.voices.clear();
  }

  // --- 1. Acoustic Piano (Additive harmonics + dynamic hammer filter + natural decay) ---
  private playPiano(ctx: AudioContext, out: AudioNode, midi: number, freq: number, vel: number, honkyTonk: boolean): ActiveVoice {
    const now = ctx.currentTime;
    const env = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(9000, freq * 12), now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(550, freq * 2.4), now + 0.85);
    filter.Q.value = 0.8;

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.65, now + 0.007);
    env.gain.exponentialRampToValueAtTime(vel * 0.24, now + 0.35);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

    filter.connect(env);
    env.connect(out);

    const oscs: OscillatorNode[] = [];
    const nodes: AudioNode[] = [filter, env];
    const harmonics: Array<{ mult: number; gain: number; type: OscillatorType; detune: number }> = [
      { mult: 1, gain: 0.68, type: 'triangle', detune: honkyTonk ? -7 : -1.5 },
      { mult: 1, gain: 0.42, type: 'sine', detune: honkyTonk ? 8 : 1.5 },
      { mult: 2, gain: 0.22, type: 'sine', detune: 0 },
      { mult: 3, gain: 0.08, type: 'sine', detune: 0 },
    ];

    for (const h of harmonics) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = h.type;
      o.frequency.setValueAtTime(freq * h.mult, now);
      o.detune.setValueAtTime(h.detune, now);
      g.gain.value = h.gain;
      o.connect(g);
      g.connect(filter);
      o.start(now);
      oscs.push(o);
      nodes.push(o, g);
    }

    return this.createVoiceHandle(ctx, midi, env, oscs, nodes, 0.22, 0.025, 2.48);
  }

  // --- 2. Electric Piano (Warm sine body + FM bell tine attack) ---
  private playElectricPiano(ctx: AudioContext, out: AudioNode, midi: number, freq: number, vel: number): ActiveVoice {
    const now = ctx.currentTime;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.6, now + 0.006);
    env.gain.exponentialRampToValueAtTime(vel * 0.28, now + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    env.connect(out);

    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(freq, now);

    const mod = ctx.createOscillator();
    mod.type = 'sine';
    mod.frequency.setValueAtTime(freq * 4, now); // Bright Rhodes/DX tine harmonic

    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(freq * 1.35, now);
    modGain.gain.exponentialRampToValueAtTime(freq * 0.05, now + 0.28);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(env);

    carrier.start(now);
    mod.start(now);

    return this.createVoiceHandle(ctx, midi, env, [carrier, mod], [carrier, mod, modGain, env], 0.25, 0.025, 2.68);
  }

  // --- 3. Organ (Additive Sine Drawbars — warm, clean, zero harsh buzz) ---
  private playOrgan(ctx: AudioContext, out: AudioNode, midi: number, freq: number, vel: number, pipeStyle: boolean): ActiveVoice {
    const now = ctx.currentTime;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.5, now + 0.018);
    env.connect(out);

    const drawbars = pipeStyle
      ? [{ m: 0.5, g: 0.35 }, { m: 1, g: 0.55 }, { m: 2, g: 0.32 }, { m: 3, g: 0.16 }, { m: 4, g: 0.12 }]
      : [{ m: 1, g: 0.6 }, { m: 2, g: 0.35 }, { m: 3, g: 0.22 }, { m: 4, g: 0.1 }];

    const oscs: OscillatorNode[] = [];
    const nodes: AudioNode[] = [env];
    for (const d of drawbars) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * d.m, now);
      g.gain.value = d.g;
      o.connect(g);
      g.connect(env);
      o.start(now);
      oscs.push(o);
      nodes.push(o, g);
    }

    return this.createVoiceHandle(ctx, midi, env, oscs, nodes, 0.14, 0.02);
  }

  // --- 4. Brass (Warm dual-sawtooth with brassy filter swell) ---
  private playBrass(ctx: AudioContext, out: AudioNode, midi: number, freq: number, vel: number): ActiveVoice {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(450, now);
    filter.frequency.exponentialRampToValueAtTime(Math.min(4200, freq * 7), now + 0.09);
    filter.frequency.exponentialRampToValueAtTime(Math.min(2600, freq * 4.5), now + 0.35);
    filter.Q.value = 1.4;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.45, now + 0.045);
    filter.connect(env);
    env.connect(out);

    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'sawtooth';
    o2.type = 'sawtooth';
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq, now);
    o1.detune.value = -5;
    o2.detune.value = 5;
    o1.connect(filter);
    o2.connect(filter);
    o1.start(now);
    o2.start(now);

    return this.createVoiceHandle(ctx, midi, env, [o1, o2], [o1, o2, filter, env], 0.14, 0.02);
  }

  // --- 5. Woodwind / Flute / Clarinet (Pure tone + gentle vibrato) ---
  private playWoodwind(ctx: AudioContext, out: AudioNode, midi: number, freq: number, vel: number, isFlute: boolean): ActiveVoice {
    const now = ctx.currentTime;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.55, now + 0.065);
    env.connect(out);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isFlute ? 2800 : 1900;
    filter.connect(env);

    const osc = ctx.createOscillator();
    osc.type = isFlute ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    // Subtle 5.2 Hz vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.2;
    lfoGain.gain.value = freq * 0.006;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    osc.connect(filter);
    osc.start(now);
    lfo.start(now);

    return this.createVoiceHandle(ctx, midi, env, [osc, lfo], [osc, lfo, lfoGain, filter, env], 0.16, 0.02);
  }

  // --- 6. Strings Ensemble (Slow lush bow attack + detuned pair) ---
  private playStrings(ctx: AudioContext, out: AudioNode, midi: number, freq: number, vel: number): ActiveVoice {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2600;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.42, now + 0.16);
    filter.connect(env);
    env.connect(out);

    const oscs = [-8, 0, 8].map((det) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(freq, now);
      o.detune.value = det;
      o.connect(filter);
      o.start(now);
      return o;
    });

    return this.createVoiceHandle(ctx, midi, env, oscs, [...oscs, filter, env], 0.32, 0.03);
  }

  // --- 7. Plucked Guitar / Bass / Harp / Harpsichord ---
  private playPlucked(
    ctx: AudioContext,
    out: AudioNode,
    midi: number,
    freq: number,
    vel: number,
    cutoffStart: number,
    decaySec: number,
    wave: OscillatorType
  ): ActiveVoice {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffStart, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(240, freq * 1.4), now + decaySec * 0.7);
    filter.Q.value = 1.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.6, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + decaySec * 1.4);

    filter.connect(env);
    env.connect(out);

    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now);
    osc.connect(filter);
    osc.start(now);

    return this.createVoiceHandle(ctx, midi, env, [osc], [osc, filter, env], 0.14, 0.02, decaySec * 1.45 + 0.05);
  }

  // --- 8. Vibraphone / Marimba / Church Bells (Metallic FM partials) ---
  private playBellMallet(ctx: AudioContext, out: AudioNode, midi: number, freq: number, vel: number, isWood: boolean): ActiveVoice {
    const now = ctx.currentTime;
    const env = ctx.createGain();
    const decay = isWood ? 0.45 : 1.8;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.6, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    env.connect(out);

    const partials = isWood
      ? [{ m: 1, g: 0.75 }, { m: 4, g: 0.25 }]
      : [{ m: 1, g: 0.65 }, { m: 2.756, g: 0.25 }, { m: 5.404, g: 0.12 }];

    const nodes: AudioNode[] = [env];
    const oscs = partials.map((p) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(freq * p.m, now);
      g.gain.value = p.g;
      o.connect(g);
      g.connect(env);
      o.start(now);
      nodes.push(o, g);
      return o;
    });

    return this.createVoiceHandle(ctx, midi, env, oscs, nodes, 0.22, 0.02, decay + 0.06);
  }

  // --- 9. Synth Lead & Pads ---
  private playSynthLead(ctx: AudioContext, out: AudioNode, midi: number, freq: number, vel: number): ActiveVoice {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.35);
    filter.Q.value = 2.2;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vel * 0.45, now + 0.015);
    filter.connect(env);
    env.connect(out);

    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'square';
    o2.type = 'triangle';
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq * 1.003, now);
    o1.connect(filter);
    o2.connect(filter);
    o1.start(now);
    o2.start(now);

    return this.createVoiceHandle(ctx, midi, env, [o1, o2], [o1, o2, filter, env], 0.18, 0.02);
  }

  // --- 10. Percussion & Drums (distinct by SA-11 tone code 85–95, auto-disconnected) ---
  private playPercussion(ctx: AudioContext, out: AudioNode, freq: number, vel: number, midi: number, code: number): void {
    const now = ctx.currentTime;
    // Differentiate drum/percussion kits & single percussion voices (85–95)
    const variant = code === 85 || code === 86 ? (midi % 4) : ((code - 87) % 5);
    if (variant === 0) {
      // Punchy Kick / Low Tom
      const env = ctx.createGain();
      env.gain.setValueAtTime(vel * 0.72, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      env.connect(out);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(Math.min(220, Math.max(120, freq * 0.55)), now);
      osc.frequency.exponentialRampToValueAtTime(46, now + 0.14);
      osc.connect(env);
      osc.onended = () => {
        try { osc.disconnect(); } catch {}
        try { env.disconnect(); } catch {}
      };
      osc.start(now);
      osc.stop(now + 0.24);
      return;
    }
    if (variant === 1) {
      // Crisp Snare (noise burst + body)
      const env = ctx.createGain();
      env.gain.setValueAtTime(vel * 0.55, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      env.connect(out);
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1900;
      bp.Q.value = 1.1;
      src.connect(bp);
      bp.connect(env);
      src.onended = () => {
        try { src.disconnect(); } catch {}
        try { bp.disconnect(); } catch {}
        try { env.disconnect(); } catch {}
      };
      src.start(now);
      src.stop(now + 0.17);
      return;
    }
    if (variant === 2) {
      // Metallic Hi-Hat / Cymbal
      const dur = code >= 90 ? 0.28 : 0.075;
      const env = ctx.createGain();
      env.gain.setValueAtTime(vel * 0.42, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      env.connect(out);
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6800;
      src.connect(hp);
      hp.connect(env);
      src.onended = () => {
        try { src.disconnect(); } catch {}
        try { hp.disconnect(); } catch {}
        try { env.disconnect(); } catch {}
      };
      src.start(now);
      src.stop(now + dur + 0.02);
      return;
    }
    if (variant === 3) {
      // Conga / Bongo pitched membrane
      const env = ctx.createGain();
      env.gain.setValueAtTime(vel * 0.65, now);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      env.connect(out);
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const baseF = Math.min(480, Math.max(170, freq * 0.85));
      osc.frequency.setValueAtTime(baseF * 1.25, now);
      osc.frequency.exponentialRampToValueAtTime(baseF, now + 0.05);
      osc.connect(env);
      osc.onended = () => {
        try { osc.disconnect(); } catch {}
        try { env.disconnect(); } catch {}
      };
      osc.start(now);
      osc.stop(now + 0.2);
      return;
    }
    // Variant 4: Cowbell / Agogo / Clave dual-osc metallic ping
    const env = ctx.createGain();
    env.gain.setValueAtTime(vel * 0.5, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    env.connect(out);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = 'square';
    o2.type = 'square';
    const f1 = Math.min(1400, Math.max(480, freq * 1.5));
    o1.frequency.setValueAtTime(f1, now);
    o2.frequency.setValueAtTime(f1 * 1.48, now);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = f1 * 1.25;
    bp.Q.value = 3.0;
    o1.connect(bp);
    o2.connect(bp);
    bp.connect(env);
    o1.onended = () => {
      try { o1.disconnect(); } catch {}
      try { o2.disconnect(); } catch {}
      try { bp.disconnect(); } catch {}
      try { env.disconnect(); } catch {}
    };
    o1.start(now);
    o2.start(now);
    o1.stop(now + 0.15);
    o2.stop(now + 0.15);
  }

  // --- 11. Retro Casio SFX (differentiated across codes 70–79, auto-disconnected) ---
  private playSfx(ctx: AudioContext, out: AudioNode, freq: number, vel: number, code: number): void {
    const now = ctx.currentTime;
    const dur = code === 79 ? 0.04 : code === 70 || code === 71 ? 0.28 : 0.42;
    const env = ctx.createGain();
    env.gain.setValueAtTime(vel * 0.42, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    env.connect(out);

    const osc = ctx.createOscillator();
    osc.type = code === 74 ? 'sawtooth' : code === 73 || code === 76 ? 'triangle' : 'square';
    if (code === 70 || code === 71) {
      // Telephone / Alarm two-step chirp
      osc.frequency.setValueAtTime(freq * 1.5, now);
      osc.frequency.setValueAtTime(freq * 2.0, now + 0.09);
      osc.frequency.setValueAtTime(freq * 1.5, now + 0.18);
    } else if (code === 72) {
      // Rising/falling siren
      osc.frequency.setValueAtTime(freq * 0.8, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 2.2, now + 0.2);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + 0.4);
    } else if (code === 74 || code === 75) {
      // Laser / Sci-Fi zap downward sweep
      osc.frequency.setValueAtTime(freq * 2.6, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.35), now + 0.35);
    } else if (code === 76 || code === 77 || code === 78) {
      // Retro arpeggio / warble SFX
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.setValueAtTime(freq * 1.25, now + 0.1);
      osc.frequency.setValueAtTime(freq * 1.5, now + 0.2);
      osc.frequency.setValueAtTime(freq * 2.0, now + 0.3);
    } else {
      osc.frequency.setValueAtTime(freq, now);
    }
    osc.connect(env);
    osc.onended = () => {
      try { osc.disconnect(); } catch {}
      try { env.disconnect(); } catch {}
    };
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }
}

export const synthEngine = new SA11SynthEngine();
