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
export type StopCallback = () => void;

interface CursorState {
  sectionIndex: number;
  barInSection: number;
  beatInBar: number;
  subInBeat: number;
  /** Audio time at which next event fires */
  nextTime: number;
  /** True only during the very first pass of the first section */
  firstPass: boolean;
  /** Anchor time for the current section to prevent drift */
  sectionStartTime: number;
  /** Count of subdivisions elapsed in current section */
  totalSubElapsedInSection: number;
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
  private stopListeners = new Set<StopCallback>();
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

    // Safety: If the cursor is now out of bounds (e.g. sections were deleted),
    // reset it to the last available section or stop if empty.
    if (this.cursor && this.cursor.sectionIndex >= sections.length) {
      if (sections.length > 0) {
        this.cursor.sectionIndex = 0;
        this.cursor.barInSection = 0;
        this.cursor.beatInBar = 0;
        this.cursor.subInBeat = 0;
      } else {
        this.stop(true);
      }
    }
  }

  onBeat(cb: BeatCallback): () => void {
    this.listeners.add(cb);
    return () => this.listeners.delete(cb);
  }

  onStop(cb: StopCallback): () => void {
    this.stopListeners.add(cb);
    return () => this.stopListeners.delete(cb);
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
      firstPass: true,
      sectionStartTime: startTime,
      totalSubElapsedInSection: 0,
    };
    this.tick();
    this.worker?.postMessage({ action: "start", interval: LOOKAHEAD_MS });
    this.startUiPump();
  }

  stop(clearPending = true): void {
    const wasRunning = this.cursor !== null;
    this.worker?.postMessage({ action: "stop" });
    this.cursor = null;
    if (clearPending) {
      this.pendingUi = [];
      this.stopUiPump();
    }
    // If clearPending is false, the UI pump will naturally stop 
    // in processUiEvents when pendingUi becomes empty.

    if (wasRunning) {
      this.stopListeners.forEach((cb) => {
        try {
          cb();
        } catch {
          /* ignore listener errors */
        }
      });
    }
  }

  // -- internals -----------------------------------------------------

  private tick(): void {
    if (!this.cursor) return;

    // Safeguard: If the scheduler fell behind (e.g., thread block or tab sleep/throttling),
    // skip the missed beats to prevent a machine-gun audio burst.
    const now = this.engine.now();
    if (this.cursor.nextTime < now - SCHEDULE_AHEAD_SEC) {
      this.cursor.nextTime = now;
      this.cursor.sectionStartTime = now;
      this.cursor.totalSubElapsedInSection = 0;
    }

    const horizon = now + SCHEDULE_AHEAD_SEC;
    while (this.cursor && this.cursor.nextTime < horizon) {
      this.scheduleCurrent();
      if (!this.advance()) {
        this.stop(false); // Graceful stop: allow pending UI events to play out
        return;
      }
    }
  }

  private scheduleCurrent(): void {
    if (!this.cursor) return;
    const { sectionIndex, barInSection, beatInBar, subInBeat, nextTime } = this.cursor;
    const section = this.config.sections[sectionIndex];
    if (!section) {
      this.stop();
      return;
    }
    const isAccent = beatInBar === 0 && subInBeat === 0;
    const isSubdivision = subInBeat !== 0;

    this.engine.trigger({
      when: nextTime,
      soundId: this.config.soundId,
      isAccent,
      isSubdivision,
      bpm: this.effectiveBpm(),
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
    const { sectionIndex, barInSection, beatInBar, subInBeat, firstPass } = this.cursor;
    const section = this.config.sections[sectionIndex];
    if (!section) return 0;

    const subPerBeat = subdivisionsPerBeat(section.subdivision);
    const totalSubs = section.bars * section.beatsPerBar * subPerBeat;
    const subsElapsed =
      barInSection * section.beatsPerBar * subPerBeat + beatInBar * subPerBeat + subInBeat;
    const t = totalSubs === 0 ? 0 : subsElapsed / totalSubs;

    // Use smoothstep for the transition curve
    const tAdjusted = t * t * (3 - 2 * t);

    // Special Case: ONLY on the very first start, ramp UP from start - 40 BPM
    if (firstPass && sectionIndex === 0 && section.transitionType === "gradual") {
      const startBpm = section.bpm - 20;
      return startBpm + (section.bpm - startBpm) * tAdjusted;
    }

    // Standard Case: Transition to the NEXT section.
    let nextIndex = sectionIndex + 1;
    if (this.config.loop && nextIndex >= this.config.sections.length) {
      nextIndex = 0;
    }

    const next = this.config.sections[nextIndex];
    if (!next || nextIndex === sectionIndex || next.transitionType !== "gradual") {
      return section.bpm;
    }

    return section.bpm + (next.bpm - section.bpm) * tAdjusted;
  }

  private advance(): boolean {
    if (!this.cursor) return false;
    const section = this.config.sections[this.cursor.sectionIndex];
    if (!section) {
      this.stop();
      return false;
    }

    const currentBpm = this.effectiveBpm();
    if (currentBpm <= 0) {
      this.stop();
      return false;
    }

    const subDur = subdivisionDuration(currentBpm, section.subdivision);
    if (!isFinite(subDur) || subDur <= 0) {
      this.stop();
      return false;
    }

    // Timing Logic:
    // For gradual transitions, we MUST use accumulation because duration changes every tick.
    // For constant BPM, we use absolute calculation relative to sectionStartTime to prevent drift.
    const isGradual =
      section.transitionType === "gradual" ||
      (this.cursor.firstPass && this.cursor.sectionIndex === 0);

    if (isGradual) {
      this.cursor.nextTime += subDur;
    } else {
      this.cursor.totalSubElapsedInSection++;
      this.cursor.nextTime =
        this.cursor.sectionStartTime + this.cursor.totalSubElapsedInSection * subDur;
    }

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
          this.cursor.firstPass = false;

          if (this.cursor.sectionIndex >= this.config.sections.length) {
            if (this.config.loop) {
              this.cursor.sectionIndex = 0;
            } else {
              return false;
            }
          }

          // Reset anchor for the new section
          this.cursor.sectionStartTime = this.cursor.nextTime;
          this.cursor.totalSubElapsedInSection = 0;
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

      if (this.cursor === null && this.pendingUi.length === 0) {
        this.stopUiPump();
        return;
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
