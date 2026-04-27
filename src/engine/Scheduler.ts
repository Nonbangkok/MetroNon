import type { AudioEngine } from "./AudioEngine";
import { subdivisionDuration, subdivisionsPerBeat } from "./SubdivisionCalculator";
import type { BeatEvent, Section, SubdivisionType, SoundId } from "./types";

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD_SEC = 0.1;

export interface SchedulerSection {
  bpm: number;
  bars: number;
  beatsPerBar: number;
  subdivision: SubdivisionType;
  /** Transition INTO this section from the previous one. */
  transitionType: "instant" | "gradual";
}

export interface SchedulerConfig {
  sections: SchedulerSection[];
  soundId: SoundId;
  /** When true, sequence loops back to section 0 after final section. */
  loop: boolean;
}

export type BeatCallback = (e: BeatEvent) => void;

interface CursorState {
  sectionIndex: number;
  barInSection: number;
  beatInBar: number;
  subInBeat: number;
  /** Audio time at which next event fires */
  nextTime: number;
}

/**
 * Scheduler — Look-ahead scheduling loop.
 *
 * A `setInterval(25ms)` loop pushes notes forward into the Web Audio clock,
 * up to 100ms ahead. Audio time (`AudioContext.currentTime`) is hardware
 * precise and immune to JS main-thread jitter.
 */
export class Scheduler {
  private engine: AudioEngine;
  private config: SchedulerConfig;
  private worker: Worker | null = null;
  private cursor: CursorState | null = null;
  private listeners = new Set<BeatCallback>();
  /** Pending UI events keyed by audio time so we can fire them on schedule. */
  private pendingUi: { time: number; event: BeatEvent }[] = [];
  private uiRafId: number | null = null;

  constructor(engine: AudioEngine, config: SchedulerConfig) {
    this.engine = engine;
    this.config = config;
    this.initWorker();
  }

  private initWorker(): void {
    if (typeof window === "undefined") return;
    // We use a Blob-based worker so we don't need a separate file.
    // The worker simply sends a 'tick' message every X ms.
    const workerCode = `
      let timer = null;
      self.onmessage = (e) => {
        if (e.data.action === 'start') {
          timer = setInterval(() => self.postMessage('tick'), e.data.interval);
        } else if (e.data.action === 'stop') {
          clearInterval(timer);
          timer = null;
        }
      };
    `;
    const blob = new Blob([workerCode], { type: "application/javascript" });
    this.worker = new Worker(URL.createObjectURL(blob));
    this.worker.onmessage = () => this.tick();
  }

  updateConfig(config: SchedulerConfig): void {
    this.config = config;
  }

  /** Update only the upcoming section data without resetting the cursor. */
  patchSections(sections: SchedulerSection[]): void {
    this.config = { ...this.config, sections };
  }

  onBeat(cb: BeatCallback): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  isRunning(): boolean {
    return this.cursor !== null;
  }

  start(): void {
    if (this.cursor !== null) return;
    if (this.config.sections.length === 0) return;
    const startTime = this.engine.now() + 0.08;
    this.cursor = {
      sectionIndex: 0,
      barInSection: 0,
      beatInBar: 0,
      subInBeat: 0,
      nextTime: startTime,
    };
    this.tick();
    this.worker?.postMessage({ action: "start", interval: LOOKAHEAD_MS });
    this.startUiPump();
  }

  stop(): void {
    this.worker?.postMessage({ action: "stop" });
    this.cursor = null;
    this.pendingUi = [];
    this.stopUiPump();
  }

  // -- internals -----------------------------------------------------

  private tick(): void {
    if (!this.cursor) return;
    const horizon = this.engine.now() + SCHEDULE_AHEAD_SEC;
    while (this.cursor && this.cursor.nextTime < horizon) {
      this.scheduleCurrent();
      if (!this.advance()) {
        this.stop();
        return;
      }
    }
  }

  private scheduleCurrent(): void {
    if (!this.cursor) return;
    const { sectionIndex, barInSection, beatInBar, subInBeat, nextTime } = this.cursor;
    const section = this.config.sections[sectionIndex];
    const isAccent = beatInBar === 0 && subInBeat === 0;
    const isSubdivision = subInBeat !== 0;

    this.engine.trigger({
      when: nextTime,
      soundId: this.config.soundId,
      isAccent,
      isSubdivision,
    });

    const subPerBeat = subdivisionsPerBeat(section.subdivision);
    const event: BeatEvent = {
      time: nextTime,
      beatIndex: beatInBar,
      subdivisionIndex: subInBeat,
      subdivisionsPerBeat: subPerBeat,
      sectionIndex,
      barInSection,
      isAccent,
      effectiveBpm: this.effectiveBpm(),
    };
    this.pendingUi.push({ time: nextTime, event });
  }

  private effectiveBpm(): number {
    if (!this.cursor) return 0;
    const { sectionIndex, barInSection, beatInBar, subInBeat } = this.cursor;
    const section = this.config.sections[sectionIndex];
    const next = this.config.sections[sectionIndex + 1];
    if (!next || next.transitionType !== "gradual") return section.bpm;
    // Gradually interpolate over the entire section toward next.bpm
    const subPerBeat = subdivisionsPerBeat(section.subdivision);
    const totalSubs = section.bars * section.beatsPerBar * subPerBeat;
    const subsElapsed =
      barInSection * section.beatsPerBar * subPerBeat + beatInBar * subPerBeat + subInBeat;
    const t = totalSubs === 0 ? 0 : subsElapsed / totalSubs;
    return section.bpm + (next.bpm - section.bpm) * t;
  }

  private advance(): boolean {
    if (!this.cursor) return false;
    const section = this.config.sections[this.cursor.sectionIndex];
    const subDur = subdivisionDuration(this.effectiveBpm(), section.subdivision);
    this.cursor.nextTime += subDur;

    const subPerBeat = subdivisionsPerBeat(section.subdivision);
    this.cursor.subInBeat += 1;
    if (this.cursor.subInBeat >= subPerBeat) {
      this.cursor.subInBeat = 0;
      this.cursor.beatInBar += 1;
      if (this.cursor.beatInBar >= section.beatsPerBar) {
        this.cursor.beatInBar = 0;
        this.cursor.barInSection += 1;
        if (this.cursor.barInSection >= section.bars) {
          this.cursor.barInSection = 0;
          this.cursor.sectionIndex += 1;
          if (this.cursor.sectionIndex >= this.config.sections.length) {
            if (this.config.loop) this.cursor.sectionIndex = 0;
            else return false;
          }
        }
      }
    }
    return true;
  }

  // -- UI event pump (rAF) -------------------------------------------

  private startUiPump(): void {
    if (this.uiRafId !== null) return;
    const loop = () => {
      const now = this.engine.now();
      while (this.pendingUi.length > 0 && this.pendingUi[0].time <= now) {
        const { event } = this.pendingUi.shift()!;
        this.listeners.forEach((cb) => {
          try {
            cb(event);
          } catch {
            /* listener errors should not break the loop */
          }
        });
      }
      this.uiRafId = requestAnimationFrame(loop);
    };
    this.uiRafId = requestAnimationFrame(loop);
  }

  private stopUiPump(): void {
    if (this.uiRafId !== null) {
      cancelAnimationFrame(this.uiRafId);
      this.uiRafId = null;
    }
  }
}

/** Convert a Section[] to SchedulerSection[]. */
export function sectionsToScheduler(sections: Section[]): SchedulerSection[] {
  return sections.map((s) => ({
    bpm: s.bpm,
    bars: s.bars,
    beatsPerBar: s.beatsPerBar,
    subdivision: s.subdivision,
    transitionType: s.transitionType,
  }));
}
