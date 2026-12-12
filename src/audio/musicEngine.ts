import { DYNAMICS_OPTIONS } from '../data/musicCurriculum';
import {
  ArticulationType,
  DynamicChangeType,
  ScoreConfig,
  TimbreType,
  TonalityType,
} from '../types/music';

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 16-step musical phrases (eighth-note steps = 2 bars of 4/4)
const TONALITY_PHRASES: Record<
  TonalityType,
  { melody: number[]; bass: number[]; ostinatoMotif: number[]; sustainChord: [number, number] }
> = {
  // C Major: hopeful, uplifting
  major: {
    melody: [60, 64, 67, 72, 71, 67, 69, 64, 65, 69, 72, 74, 72, 71, 67, 64],
    bass: [48, 0, 48, 0, 43, 0, 43, 0, 45, 0, 45, 0, 43, 0, 43, 0],
    ostinatoMotif: [60, 64, 67, 64],
    sustainChord: [60, 67],
  },
  // A Minor: poignant, bittersweet
  minor: {
    melody: [57, 60, 64, 69, 67, 64, 65, 62, 60, 64, 65, 69, 67, 64, 62, 60],
    bass: [45, 0, 45, 0, 41, 0, 41, 0, 48, 0, 48, 0, 43, 0, 40, 0],
    ostinatoMotif: [57, 60, 64, 60],
    sustainChord: [57, 64],
  },
  // Diminished / Chromatic suspense: tritones & minor 2nds
  diminished: {
    melody: [60, 63, 66, 69, 66, 63, 61, 60, 60, 66, 65, 63, 62, 66, 63, 59],
    bass: [48, 0, 42, 0, 48, 0, 42, 0, 47, 0, 42, 0, 48, 0, 41, 0],
    ostinatoMotif: [60, 63, 66, 61],
    sustainChord: [60, 66],
  },
  // C Major Pentatonic: luminous, open, pastoral
  pentatonic: {
    melody: [60, 62, 64, 67, 69, 72, 69, 67, 64, 67, 69, 72, 74, 72, 69, 67],
    bass: [48, 0, 48, 0, 45, 0, 45, 0, 41, 0, 43, 0, 48, 0, 43, 0],
    ostinatoMotif: [60, 62, 67, 64],
    sustainChord: [60, 67],
  },
};

// Syncopated rhythm map over 16 eighth-note steps (off-beat accents & tied durations)
const SYNCOPATION_MAP: Record<number, { play: boolean; gainMult: number; durMult: number }> = {
  0: { play: true, gainMult: 0.45, durMult: 0.6 },
  1: { play: true, gainMult: 1.38, durMult: 1.55 }, // off-beat accent
  2: { play: false, gainMult: 0, durMult: 0 }, // tied over
  3: { play: true, gainMult: 1.42, durMult: 1.4 }, // off-beat accent
  4: { play: false, gainMult: 0, durMult: 0 }, // downbeat skipped (anticipated)
  5: { play: true, gainMult: 1.25, durMult: 0.85 },
  6: { play: true, gainMult: 1.45, durMult: 1.6 }, // strong off-beat
  7: { play: false, gainMult: 0, durMult: 0 },
  8: { play: true, gainMult: 0.5, durMult: 0.6 },
  9: { play: true, gainMult: 1.42, durMult: 1.55 }, // off-beat accent
  10: { play: false, gainMult: 0, durMult: 0 },
  11: { play: true, gainMult: 1.38, durMult: 1.4 },
  12: { play: false, gainMult: 0, durMult: 0 },
  13: { play: true, gainMult: 1.25, durMult: 0.85 },
  14: { play: true, gainMult: 1.45, durMult: 1.5 },
  15: { play: true, gainMult: 0.75, durMult: 0.7 },
};

export interface StepTelemetry {
  step: number;
  midi: number;
  dynamicMultiplier: number;
  energy: number;
}

type TelemetryListener = (telemetry: StepTelemetry | null) => void;

class WebAudioMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterFilter: BiquadFilterNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private loopMode = true;
  private currentStep = 0;
  private nextNoteTime = 0;
  private timerId: number | null = null;
  private config: ScoreConfig = {
    bpm: 92,
    dynamics: 'mf',
    dynamicChange: 'flat',
    tonality: 'major',
    timbre: 'piano',
    articulation: 'legato',
  };

  private listeners: Set<TelemetryListener> = new Set();

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 5;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.16;

      this.masterFilter = this.ctx.createBiquadFilter();
      this.masterFilter.type = 'lowpass';
      this.masterFilter.frequency.value = 4800;
      this.masterFilter.Q.value = 0.6;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.62;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.78;

      const delay = this.ctx.createDelay(0.5);
      delay.delayTime.value = 0.19;
      const delayFeedback = this.ctx.createGain();
      delayFeedback.gain.value = 0.15;
      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.16;

      this.masterFilter.connect(this.masterGain);
      this.masterGain.connect(this.compressor);
      this.masterGain.connect(delay);
      delay.connect(delayFeedback);
      delayFeedback.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(this.compressor);

      this.compressor.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      // Longer white noise buffer (1.6s) for flute continuous breath & percussion transients
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 1.6);
      this.noiseBuffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  public setConfig(next: ScoreConfig): void {
    this.config = { ...next };
    if (this.ctx && this.masterFilter) {
      const dyn =
        DYNAMICS_OPTIONS.find((d) => d.id === next.dynamics) ??
        DYNAMICS_OPTIONS[3];
      const now = this.ctx.currentTime;
      this.masterFilter.frequency.setTargetAtTime(
        Math.max(1200, dyn.brightnessHz * 1.2),
        now,
        0.05
      );
    }
  }

  public subscribe(listener: TelemetryListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(telemetry: StepTelemetry | null): void {
    this.listeners.forEach((fn) => fn(telemetry));
  }

  public start(config?: ScoreConfig, loop = true): void {
    if (config) {
      this.setConfig(config);
    }
    const ctx = this.ensureContext();
    this.stopInternal(false);

    this.loopMode = loop;
    this.isPlaying = true;
    this.currentStep = 0;
    this.nextNoteTime = ctx.currentTime + 0.04;

    this.timerId = window.setInterval(() => {
      this.scheduler();
    }, 25);
  }

  public stop(): void {
    this.stopInternal(true);
  }

  private stopInternal(notify: boolean): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (notify) {
      this.emit(null);
    }
  }

  private getDynamicChangeMultiplier(
    change: DynamicChangeType,
    step: number
  ): number {
    const t = step / 15;
    switch (change) {
      case 'flat':
        return 1.0;
      case 'crescendo':
        return 0.24 + t * 1.56;
      case 'decrescendo':
        return 1.72 - t * 1.5;
      case 'sfz':
        if (step === 8) return 2.05;
        if (step === 9) return 1.15;
        return 0.52;
      case 'swell':
        return 0.28 + Math.sin(t * Math.PI) * 1.38;
    }
  }

  private scheduler(): void {
    if (!this.ctx || !this.isPlaying) return;

    const lookahead = 0.09;
    while (this.nextNoteTime < this.ctx.currentTime + lookahead) {
      if (this.currentStep >= 16) {
        if (this.loopMode) {
          this.currentStep = 0;
        } else {
          const finishDelay = Math.max(
            140,
            (this.nextNoteTime - this.ctx.currentTime) * 1000 + 250
          );
          this.isPlaying = false;
          if (this.timerId !== null) {
            window.clearInterval(this.timerId);
            this.timerId = null;
          }
          window.setTimeout(() => {
            if (!this.isPlaying) {
              this.emit(null);
            }
          }, finishDelay);
          return;
        }
      }

      this.scheduleStep(this.currentStep, this.nextNoteTime);
      const stepDuration = 60 / this.config.bpm / 2;
      this.nextNoteTime += stepDuration;
      this.currentStep += 1;
    }
  }

  private scheduleStep(step: number, time: number): void {
    if (!this.ctx || !this.masterFilter) return;

    const cfg = this.config;
    const stepDuration = 60 / cfg.bpm / 2;
    const phrase = TONALITY_PHRASES[cfg.tonality];

    const dynBase =
      DYNAMICS_OPTIONS.find((d) => d.id === cfg.dynamics)?.gain ?? 0.52;
    const changeMult = this.getDynamicChangeMultiplier(cfg.dynamicChange, step);
    const noteGain = Math.min(1.05, Math.max(0.04, dynBase * changeMult));

    // Dynamic brightness cutoff
    const dynBrightness =
      DYNAMICS_OPTIONS.find((d) => d.id === cfg.dynamics)?.brightnessHz ?? 3200;
    const dynamicCutoff = Math.min(
      11000,
      Math.max(800, dynBrightness * (0.75 + changeMult * 0.5))
    );
    this.masterFilter.frequency.setTargetAtTime(dynamicCutoff, time, 0.04);

    let activeMidi = phrase.melody[step];

    if (cfg.articulation === 'ostinato') {
      // Driving repeating 4-note ostinato motif with strong metric pulse
      const motifMidi = phrase.ostinatoMotif[step % 4];
      activeMidi = motifMidi;
      const isMotifHead = step % 4 === 0;
      const ostGain = noteGain * (isMotifHead ? 1.18 : 0.78);
      this.playTimbreVoice(
        motifMidi,
        time,
        stepDuration * 0.72,
        ostGain,
        cfg.timbre,
        'ostinato',
        step
      );
      if (isMotifHead) {
        this.playTimbreVoice(
          motifMidi - 12,
          time,
          stepDuration * 1.4,
          noteGain * 0.45,
          cfg.timbre === 'woodwind' ? 'strings' : cfg.timbre,
          'ostinato',
          step,
          true
        );
      }
    } else if (cfg.articulation === 'syncopation') {
      // Off-beat syncopated rhythm
      const syncRule = SYNCOPATION_MAP[step];
      if (syncRule.play) {
        this.playTimbreVoice(
          activeMidi,
          time,
          stepDuration * syncRule.durMult,
          Math.min(1.05, noteGain * syncRule.gainMult),
          cfg.timbre,
          'syncopation',
          step
        );
      }
      // Keep light bass anchor on bar starts so off-beats pop against the pulse
      if (step === 0 || step === 8) {
        const bassMidi = phrase.bass[step];
        if (bassMidi > 0) {
          this.playTimbreVoice(
            bassMidi,
            time,
            stepDuration * 1.2,
            noteGain * 0.35,
            cfg.timbre === 'woodwind' ? 'strings' : cfg.timbre,
            'staccato',
            step,
            true
          );
        }
      }
    } else if (cfg.articulation === 'sustain') {
      // Long sustained drone/pedal tones across each 8-step bar
      if (step === 0 || step === 8) {
        const [rootNote, colorNote] = phrase.sustainChord;
        activeMidi = rootNote;
        const longDur = stepDuration * 7.6;
        this.playTimbreVoice(
          rootNote,
          time,
          longDur,
          noteGain * 0.85,
          cfg.timbre,
          'sustain',
          step
        );
        this.playTimbreVoice(
          colorNote,
          time,
          longDur,
          noteGain * 0.55,
          cfg.timbre,
          'sustain',
          step
        );
        const bassMidi = phrase.bass[step];
        if (bassMidi > 0) {
          this.playTimbreVoice(
            bassMidi,
            time,
            longDur,
            noteGain * 0.42,
            cfg.timbre === 'woodwind' ? 'strings' : cfg.timbre,
            'sustain',
            step,
            true
          );
        }
      } else {
        activeMidi = phrase.sustainChord[0];
      }
    } else {
      // Legato or Staccato melody
      const dur =
        cfg.articulation === 'legato'
          ? stepDuration * 1.12
          : Math.min(0.11, stepDuration * 0.24);
      this.playTimbreVoice(
        activeMidi,
        time,
        dur,
        noteGain,
        cfg.timbre,
        cfg.articulation,
        step
      );

      const bassMidi = phrase.bass[step];
      if (bassMidi > 0) {
        this.playTimbreVoice(
          bassMidi,
          time,
          cfg.articulation === 'staccato'
            ? Math.min(0.12, stepDuration * 0.28)
            : stepDuration * 1.85,
          noteGain * 0.4,
          cfg.timbre === 'woodwind' ? 'strings' : cfg.timbre,
          cfg.articulation,
          step,
          true
        );
      }
    }

    // Extra impact accent on sfz peak
    if (cfg.dynamicChange === 'sfz' && step === 8) {
      this.triggerImpactAccent(time, Math.min(0.9, noteGain * 0.65));
    }

    const delayMs = Math.max(0, (time - this.ctx.currentTime) * 1000);
    window.setTimeout(() => {
      if (this.isPlaying || (!this.loopMode && step < 16)) {
        this.emit({
          step,
          midi: activeMidi,
          dynamicMultiplier: changeMult,
          energy: Math.min(1, noteGain),
        });
      }
    }, delayMs);
  }

  private triggerImpactAccent(time: number, gainLevel: number): void {
    if (!this.ctx || !this.masterFilter) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.25);
    g.gain.setValueAtTime(gainLevel, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.32);
    osc.connect(g);
    g.connect(this.masterFilter);
    osc.start(time);
    osc.stop(time + 0.34);
  }

  private playTimbreVoice(
    midi: number,
    time: number,
    duration: number,
    gainLevel: number,
    timbre: TimbreType,
    articulation: ArticulationType,
    step: number,
    isBass = false
  ): void {
    if (!this.ctx || !this.masterFilter) return;

    const voiceGain = this.ctx.createGain();
    voiceGain.connect(this.masterFilter);

    const isShort = articulation === 'staccato';
    const isLong = articulation === 'sustain' || articulation === 'legato';

    // 1. PIANO: Acoustic hammer transient + multi-harmonic percussive string decay
    if (timbre === 'piano') {
      const freq = midiToFreq(midi);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const osc3 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      const g3 = this.ctx.createGain();

      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, time);
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3, time);

      g2.gain.setValueAtTime(0.42, time);
      g2.gain.exponentialRampToValueAtTime(0.12, time + Math.min(0.4, duration));
      g3.gain.setValueAtTime(0.2, time);
      g3.gain.exponentialRampToValueAtTime(0.02, time + Math.min(0.22, duration));

      // Hammer knock transient
      if (this.noiseBuffer && !isBass) {
        const knock = this.ctx.createBufferSource();
        knock.buffer = this.noiseBuffer;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = Math.min(3500, freq * 3.5);
        bp.Q.value = 1.8;
        const kGain = this.ctx.createGain();
        kGain.gain.setValueAtTime(gainLevel * 0.25, time);
        kGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.018);
        knock.connect(bp);
        bp.connect(kGain);
        kGain.connect(this.masterFilter);
        knock.start(time);
        knock.stop(time + 0.025);
      }

      const release = isShort ? 0.04 : 0.14;
      const peakGain = gainLevel * 0.85;
      voiceGain.gain.setValueAtTime(0.0001, time);
      voiceGain.gain.linearRampToValueAtTime(peakGain, time + 0.006);
      // Natural piano exponential decay even on sustained notes
      voiceGain.gain.exponentialRampToValueAtTime(
        Math.max(0.002, peakGain * (articulation === 'sustain' ? 0.16 : 0.28)),
        time + duration
      );
      voiceGain.gain.exponentialRampToValueAtTime(
        0.0001,
        time + duration + release
      );

      osc1.connect(voiceGain);
      osc2.connect(g2);
      g2.connect(voiceGain);
      osc3.connect(g3);
      g3.connect(voiceGain);

      osc1.start(time);
      osc2.start(time);
      osc3.start(time);
      const stopAt = time + duration + release + 0.04;
      osc1.stop(stopAt);
      osc2.stop(stopAt);
      osc3.stop(stopAt);
      return;
    }

    // 2. STRINGS: 4-voice detuned sawtooth ensemble + bow vibrato + warm wood body
    if (timbre === 'strings') {
      const freq = midiToFreq(midi);
      const bodyFilter = this.ctx.createBiquadFilter();
      bodyFilter.type = 'peaking';
      bodyFilter.frequency.value = 680;
      bodyFilter.Q.value = 1.2;
      bodyFilter.gain.value = 4.5;

      const lpFilter = this.ctx.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.setValueAtTime(
        Math.min(2800, Math.max(900, freq * 4.2)),
        time
      );

      bodyFilter.connect(lpFilter);
      lpFilter.connect(voiceGain);

      const bowAttack = isShort
        ? 0.014
        : articulation === 'sustain'
        ? Math.min(0.28, duration * 0.2)
        : Math.min(0.095, duration * 0.32);
      const release = isShort ? 0.045 : 0.16;

      voiceGain.gain.setValueAtTime(0.0001, time);
      voiceGain.gain.linearRampToValueAtTime(gainLevel * 0.34, time + bowAttack);
      voiceGain.gain.setValueAtTime(gainLevel * 0.32, time + duration);
      voiceGain.gain.exponentialRampToValueAtTime(
        0.0001,
        time + duration + release
      );

      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      vib.frequency.value = 5.4;
      vibGain.gain.value = isShort ? 0 : freq * 0.006;
      vib.connect(vibGain);

      const detunes = [-14, -5, 5, 14];
      const stopAt = time + duration + release + 0.06;
      detunes.forEach((d) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(d, time);
        vibGain.connect(osc.frequency);
        osc.connect(bodyFilter);
        osc.start(time);
        osc.stop(stopAt);
      });
      vib.start(time);
      vib.stop(stopAt);
      return;
    }

    // 3. BRASS: Bold horn/trumpet formant sweep + sub-octave weight + bright metallic bite
    if (timbre === 'brass') {
      const freq = midiToFreq(midi);
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      const brassFilter = this.ctx.createBiquadFilter();

      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(freq, time);
      osc2.type = 'sawtooth';
      osc2.frequency.setValueAtTime(freq, time);
      osc2.detune.setValueAtTime(7, time);

      subOsc.type = 'square';
      subOsc.frequency.setValueAtTime(freq * 0.5, time);
      subGain.gain.value = isBass ? 0.15 : 0.28;

      // Iconic brassy filter flare ("bwaaah" attack)
      brassFilter.type = 'lowpass';
      brassFilter.Q.value = 3.2;
      const flarePeak = Math.min(6200, freq * 8.5);
      const sustainCutoff = Math.min(2800, Math.max(750, freq * 3.4));
      brassFilter.frequency.setValueAtTime(Math.max(220, freq * 0.7), time);
      brassFilter.frequency.exponentialRampToValueAtTime(
        flarePeak,
        time + (isShort ? 0.025 : 0.065)
      );
      brassFilter.frequency.exponentialRampToValueAtTime(
        sustainCutoff,
        time + Math.max(0.08, duration * 0.65)
      );

      const attack = isShort ? 0.015 : 0.032;
      const release = isShort ? 0.04 : 0.11;
      voiceGain.gain.setValueAtTime(0.0001, time);
      voiceGain.gain.linearRampToValueAtTime(gainLevel * 0.44, time + attack);
      voiceGain.gain.setValueAtTime(gainLevel * 0.38, time + duration);
      voiceGain.gain.exponentialRampToValueAtTime(
        0.0001,
        time + duration + release
      );

      osc1.connect(brassFilter);
      osc2.connect(brassFilter);
      subOsc.connect(subGain);
      subGain.connect(brassFilter);
      brassFilter.connect(voiceGain);

      const stopAt = time + duration + release + 0.05;
      osc1.start(time);
      osc2.start(time);
      subOsc.start(time);
      osc1.stop(stopAt);
      osc2.stop(stopAt);
      subOsc.stop(stopAt);
      return;
    }

    // 4. WOODWIND (FLUTE): +1 octave airy register + pure sine + continuous breath air noise + gentle vibrato
    if (timbre === 'woodwind') {
      const fluteMidi = isBass ? midi : midi + 12; // Concert flute sits 1 octave higher
      const freq = midiToFreq(fluteMidi);
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, time);
      g2.gain.value = 0.06;

      // Delayed expressive flute vibrato
      vib.type = 'sine';
      vib.frequency.setValueAtTime(5.8, time);
      vibGain.gain.setValueAtTime(0, time);
      if (!isShort) {
        vibGain.gain.linearRampToValueAtTime(
          freq * 0.011,
          time + Math.min(0.18, duration * 0.5)
        );
      }
      vib.connect(vibGain);
      vibGain.connect(osc.frequency);

      // Continuous soft airy breath texture
      if (this.noiseBuffer && !isBass) {
        const breath = this.ctx.createBufferSource();
        breath.buffer = this.noiseBuffer;
        breath.loop = true;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = Math.min(4500, freq * 2.1);
        bp.Q.value = 2.4;
        const bGain = this.ctx.createGain();
        bGain.gain.setValueAtTime(0.0001, time);
        bGain.gain.linearRampToValueAtTime(gainLevel * 0.09, time + 0.03);
        bGain.gain.exponentialRampToValueAtTime(
          0.0001,
          time + duration + 0.04
        );
        breath.connect(bp);
        bp.connect(bGain);
        bGain.connect(this.masterFilter);
        breath.start(time);
        breath.stop(time + duration + 0.06);
      }

      const attack = isShort ? 0.012 : isLong ? 0.055 : 0.03;
      const release = isShort ? 0.04 : 0.09;
      voiceGain.gain.setValueAtTime(0.0001, time);
      voiceGain.gain.linearRampToValueAtTime(gainLevel * 0.62, time + attack);
      voiceGain.gain.setValueAtTime(gainLevel * 0.56, time + duration * 0.92);
      voiceGain.gain.exponentialRampToValueAtTime(
        0.0001,
        time + duration + release
      );

      osc.connect(voiceGain);
      osc2.connect(g2);
      g2.connect(voiceGain);

      const stopAt = time + duration + release + 0.04;
      vib.start(time);
      osc.start(time);
      osc2.start(time);
      vib.stop(stopAt);
      osc.stop(stopAt);
      osc2.stop(stopAt);
      return;
    }

    // 5. PERCUSSION: Tuned Marimba strike + deep Timpani drum drop + crisp Rim/Snare off-beats
    const freq = midiToFreq(midi);
    if (isBass || step % 4 === 0) {
      // Deep resonant Timpani strike
      const drumMidi = Math.max(33, midi - 12);
      const drumFreq = midiToFreq(drumMidi);
      const drumOsc = this.ctx.createOscillator();
      const drumGain = this.ctx.createGain();
      drumOsc.type = 'sine';
      drumOsc.frequency.setValueAtTime(drumFreq * 1.55, time);
      drumOsc.frequency.exponentialRampToValueAtTime(drumFreq, time + 0.045);

      const drumDecay = articulation === 'sustain' ? Math.min(1.4, duration) : 0.36;
      drumGain.gain.setValueAtTime(0.0001, time);
      drumGain.gain.linearRampToValueAtTime(gainLevel * 0.85, time + 0.005);
      drumGain.gain.exponentialRampToValueAtTime(0.0005, time + drumDecay);

      drumOsc.connect(drumGain);
      drumGain.connect(this.masterFilter);
      drumOsc.start(time);
      drumOsc.stop(time + drumDecay + 0.04);
    }

    if (!isBass) {
      // Woody Tuned Marimba bar strike (fundamental + short 4x harmonic ping)
      const barOsc = this.ctx.createOscillator();
      const pingOsc = this.ctx.createOscillator();
      const pingGain = this.ctx.createGain();

      barOsc.type = 'sine';
      barOsc.frequency.setValueAtTime(freq, time);
      pingOsc.type = 'sine';
      pingOsc.frequency.setValueAtTime(freq * 3.98, time);

      pingGain.gain.setValueAtTime(gainLevel * 0.35, time);
      pingGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.032);

      const barDecay =
        articulation === 'sustain'
          ? Math.min(0.85, duration)
          : isShort
          ? 0.095
          : 0.19;

      voiceGain.gain.setValueAtTime(0.0001, time);
      voiceGain.gain.linearRampToValueAtTime(gainLevel * 0.78, time + 0.003);
      voiceGain.gain.exponentialRampToValueAtTime(0.0005, time + barDecay);

      barOsc.connect(voiceGain);
      pingOsc.connect(pingGain);
      pingGain.connect(this.masterFilter);

      barOsc.start(time);
      pingOsc.start(time);
      barOsc.stop(time + barDecay + 0.03);
      pingOsc.stop(time + 0.05);

      // Crisp rhythmic snare/rimshot accent on odd steps
      if (this.noiseBuffer && (step % 2 === 1 || articulation === 'syncopation')) {
        const snare = this.ctx.createBufferSource();
        snare.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 2800;
        const sGain = this.ctx.createGain();
        sGain.gain.setValueAtTime(gainLevel * 0.26, time);
        sGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.035);
        snare.connect(hp);
        hp.connect(sGain);
        sGain.connect(this.masterFilter);
        snare.start(time);
        snare.stop(time + 0.045);
      }
    }
  }
}

export const musicEngine = new WebAudioMusicEngine();
