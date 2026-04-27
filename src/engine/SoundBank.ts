import { SOUND_BY_ID, type SoundDefinition, type SynthSpec } from "@/constants/sounds";
import type { SoundId } from "./types";

type Variant = "accent" | "normal";

/**
 * SoundBank renders short percussive samples into AudioBuffers using the
 * Web Audio API's OfflineAudioContext. This avoids shipping binary assets
 * while still delivering hardware-precise scheduling via AudioBufferSourceNode.
 */
export class SoundBank {
  private buffers = new Map<string, AudioBuffer>();
  private ctx: AudioContext;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
  }

  async loadAll(): Promise<void> {
    const tasks: Promise<void>[] = [];
    for (const sound of Object.values(SOUND_BY_ID)) {
      tasks.push(this.renderVariant(sound, "accent"));
      tasks.push(this.renderVariant(sound, "normal"));
    }
    await Promise.all(tasks);
  }

  get(soundId: SoundId, variant: Variant): AudioBuffer | undefined {
    return this.buffers.get(`${soundId}:${variant}`);
  }

  private async renderVariant(def: SoundDefinition, variant: Variant): Promise<void> {
    const sampleRate = this.ctx.sampleRate;
    const durationSec = Math.max(0.05, def.synthesis.attack + def.synthesis.decay + 0.02);
    const length = Math.ceil(durationSec * sampleRate);
    const offline = new OfflineAudioContext(1, length, sampleRate);
    renderSynth(offline, def.synthesis, variant);
    const buffer = await offline.startRendering();
    this.buffers.set(`${def.id}:${variant}`, buffer);
  }
}

function renderSynth(ctx: OfflineAudioContext, spec: SynthSpec, variant: Variant): void {
  const freq = variant === "accent" ? spec.accentFreq : spec.normalFreq;
  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0, 0);
  gainNode.gain.linearRampToValueAtTime(spec.gain, spec.attack);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, spec.attack + spec.decay);
  gainNode.connect(ctx.destination);

  if (spec.type === "noise") {
    const buffer = ctx.createBuffer(1, ctx.sampleRate * (spec.attack + spec.decay + 0.02), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      // High-pass-ish noise via differentiated white noise
      data[i] = (Math.random() * 2 - 1) * 0.7;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    // Light shaping with a band-pass-ish biquad
    const bp = ctx.createBiquadFilter();
    bp.type = "highpass";
    bp.frequency.value = freq;
    bp.Q.value = 1.4;
    src.connect(bp).connect(gainNode);
    src.start(0);
    src.stop(spec.attack + spec.decay + 0.02);
    return;
  }

  if (spec.type === "fm") {
    const carrier = ctx.createOscillator();
    const modulator = ctx.createOscillator();
    const modGain = ctx.createGain();
    carrier.type = "sine";
    modulator.type = "sine";
    carrier.frequency.value = freq;
    modulator.frequency.value = freq * (spec.modFreq ?? 1.5);
    modGain.gain.value = spec.modDepth ?? 200;
    modulator.connect(modGain).connect(carrier.frequency);
    carrier.connect(gainNode);
    modulator.start(0);
    carrier.start(0);
    modulator.stop(spec.attack + spec.decay + 0.02);
    carrier.stop(spec.attack + spec.decay + 0.02);
    return;
  }

  const osc = ctx.createOscillator();
  osc.type = spec.type;
  osc.frequency.setValueAtTime(freq + (spec.pitchEnv ?? 0), 0);
  if (spec.pitchEnv) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, freq),
      spec.attack + spec.decay,
    );
  }
  osc.connect(gainNode);
  osc.start(0);
  osc.stop(spec.attack + spec.decay + 0.02);
}
