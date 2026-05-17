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
  private disableAccent = false;
  private mix: VolumeMix = { master: 0.85, accent: 1.0, subdivision: 0.6 };

  async ensureReady(): Promise<void> {
    if (this.ready) {
      if (this.ctx.state === "suspended") await this.ctx.resume();
      return;
    }

    // 1. Modern AudioSession API (Safari 17+)
    if (typeof navigator !== "undefined" && "audioSession" in navigator) {
      try {
        (navigator as any).audioSession.type = "playback";
      } catch (e) {
        console.warn("Failed to set audio session type:", e);
      }
    }

    // 2. Silent Audio Kick (Traditional iOS bypass)
    // We play a tiny silent WAV via an <audio> element to promote the session to 'playback'
    if (typeof window !== "undefined") {
      const silentAudio = new Audio(
        "data:audio/wav;base64,UklGRigAAABXQVZFRm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="
      );
      silentAudio.play().catch(() => {
        /* User might need another interaction if this fails */
      });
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

  applyMix(mix: VolumeMix, disableAccent = false): void {
    this.mix = mix;
    this.disableAccent = disableAccent;
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(mix.master, t, 0.01);
    this.accentGain.gain.setTargetAtTime(mix.accent, t, 0.01);
    this.normalGain.gain.setTargetAtTime(1.0, t, 0.01);
    this.subdivGain.gain.setTargetAtTime(mix.subdivision, t, 0.01);
  }

  public scheduledBeats: { time: number; bpm: number }[] = [];

  /** Schedule a click at `when` (AudioContext time). */
  trigger(opts: {
    when: number;
    soundId: SoundId;
    isAccent: boolean;
    isSubdivision: boolean;
    bpm?: number;
  }): void {
    if (!this.ready) return;
    const isActuallyAccent = opts.isAccent && !this.disableAccent;
    const variant = isActuallyAccent ? "accent" : "normal";
    const buffer = this.bank.get(opts.soundId, variant);
    if (!buffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const dest = opts.isSubdivision
      ? this.subdivGain
      : isActuallyAccent
        ? this.accentGain
        : this.normalGain;
    src.connect(dest);
    src.start(opts.when);

    if (!opts.isSubdivision) {
      this.scheduledBeats.push({ time: opts.when, bpm: opts.bpm ?? 120 });
      if (this.scheduledBeats.length > 15) {
        this.scheduledBeats.shift();
      }
    }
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
