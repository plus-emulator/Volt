import type { DrawUrgency, FrameBudget } from '@volt/scene';
import type { FrameAtlas } from './frame-atlas.ts';

const FEWEST_PIXELS_PER_FRAME = 131_072;
const MOST_PIXELS_PER_FRAME = 524_288;
const UPLOADING_MILLISECONDS = 8;
const SHORTEST_UPLOAD_MILLISECONDS = 1;
const DRAWING_MILLISECONDS = 2;
const EXTRA_BUILDING_MILLISECONDS = 4;
const LATE_DRAWING_MILLISECONDS = 6;
const FIRST_POSES_PER_FRAME = 3;

export interface DrawTiming {
  readonly deadline: number;
  readonly urgency: DrawUrgency;
}

export class FramePace {
  #pixelsPerFrame = FEWEST_PIXELS_PER_FRAME;
  #hasPostponed = false;
  #isBuilding = false;

  plan(deadline: number, waitingPixelCount: number): FrameBudget {
    const hasDeadline = Number.isFinite(deadline);
    const composingDeadline = this.#findComposingDeadline(deadline);
    return {
      canWait: hasDeadline && !this.#hasPostponed,
      hasTimeLeft: () => performance.now() < composingDeadline,
      mostNewPixels: hasDeadline ? this.#pixelsPerFrame - waitingPixelCount : Number.POSITIVE_INFINITY,
      mostFirstPoses: hasDeadline ? FIRST_POSES_PER_FRAME : Number.POSITIVE_INFINITY,
    };
  }

  postpone(isBuilding: boolean): void {
    this.#hasPostponed = !isBuilding;
    this.#isBuilding = isBuilding;
  }

  upload(atlas: FrameAtlas, { deadline, urgency }: DrawTiming, hasPicture: boolean): boolean {
    const { waitingPixelCount } = atlas;
    const mustFinish = urgency === 'now' && hasPicture && waitingPixelCount <= this.#pixelsPerFrame * 2;
    const startedAt = performance.now();
    atlas.uploadWaitingFrames(mustFinish ? Number.POSITIVE_INFINITY : deadline);
    this.#measure(waitingPixelCount - atlas.waitingPixelCount, performance.now() - startedAt);
    this.#isBuilding = false;
    this.#hasPostponed = atlas.hasWaitingFrames;
    return !this.#hasPostponed;
  }

  #measure(uploadedPixelCount: number, duration: number): void {
    if (uploadedPixelCount === 0) return;
    const pixelsPerMillisecond = uploadedPixelCount / Math.max(SHORTEST_UPLOAD_MILLISECONDS, duration);
    const pixelsPerFrame = pixelsPerMillisecond * UPLOADING_MILLISECONDS;
    this.#pixelsPerFrame = Math.min(MOST_PIXELS_PER_FRAME, Math.max(FEWEST_PIXELS_PER_FRAME, pixelsPerFrame));
  }

  #findComposingDeadline(deadline: number): number {
    if (this.#isBuilding) return deadline + EXTRA_BUILDING_MILLISECONDS;
    return deadline - (this.#hasPostponed ? LATE_DRAWING_MILLISECONDS : DRAWING_MILLISECONDS);
  }
}
