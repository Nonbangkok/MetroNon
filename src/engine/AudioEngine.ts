import { SoundBank } from "./SoundBank";
import type { SoundId, VolumeMix } from "./types";

/**
 * AudioEngine — owns the AudioContext lifecycle and the master gain graph.
 *
 *   bufferSource ──► variantGain ──► masterGain ──► destination
 *
 * Variant gain is applied per-trigger so we can scale accent / subdivision
 * independently from master volume.
 */
export class AudioEngine {
  ctx!: AudioContext;
  bank!: SoundBank;
  private masterGain!: GainNode;
  private accentGain!: GainNode;
  private normalGain!: GainNode;
  private subdivGain!: GainNode;
  private ready = false;
  private mix: VolumeMix = { master: 0.85, accent: 1.0, subdivision: 0.6 };

  async ensureReady(): Promise<void> {
    if (this.ready) {
      if (this.ctx.state === "suspended") await this.ctx.resume();
      return;
    }
    const Ctor =
      typeof window !== "undefined"
        ? window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext
        : undefined;
    if (!Ctor) throw new Error("Web Audio API not available");
    this.ctx = new Ctor({ latencyHint: "interactive" });
    if (this.ctx.state === "suspended") await this.ctx.resume();

    this.masterGain = this.ctx.createGain();
    this.accentGain = this.ctx.createGain();
    this.normalGain = this.ctx.createGain();
    this.subdivGain = this.ctx.createGain();

    this.accentGain.connect(this.masterGain);
    this.normalGain.connect(this.masterGain);
    this.subdivGain.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    this.applyMix(this.mix);

    this.bank = new SoundBank(this.ctx);
    await this.bank.loadAll();
    this.ready = true;
  }

  applyMix(mix: VolumeMix): void {
    this.mix = mix;
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(mix.master, t, 0.01);
    this.accentGain.gain.setTargetAtTime(mix.accent, t, 0.01);
    this.normalGain.gain.setTargetAtTime(1.0, t, 0.01);
    this.subdivGain.gain.setTargetAtTime(mix.subdivision, t, 0.01);
  }

  /** Schedule a click at `when` (AudioContext time). */
  trigger(opts: {
    when: number;
    soundId: SoundId;
    isAccent: boolean;
    isSubdivision: boolean;
  }): void {
    if (!this.ready) return;
    const variant = opts.isAccent ? "accent" : "normal";
    const buffer = this.bank.get(opts.soundId, variant);
    if (!buffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const dest = opts.isSubdivision
      ? this.subdivGain
      : opts.isAccent
        ? this.accentGain
        : this.normalGain;
    src.connect(dest);
    src.start(opts.when);
  }

  preview(soundId: SoundId, isAccent = false): void {
    if (!this.ready) return;
    this.trigger({
      when: this.ctx.currentTime + 0.02,
      soundId,
      isAccent,
      isSubdivision: false,
    });
  }

  now(): number {
    return this.ready ? this.ctx.currentTime : 0;
  }

  async dispose(): Promise<void> {
    if (this.ctx) {
      try {
        await this.ctx.close();
      } catch {
        /* noop */
      }
    }
    this.ready = false;
  }
}
