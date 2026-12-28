const FRAMES_PER_SECOND = 24;
const ROUNDING_TOLERANCE = 1e-6;
const FRAME_MILLISECONDS = 1000 / FRAMES_PER_SECOND;

export const readClockFrame = (now: number): number => Math.floor(now / FRAME_MILLISECONDS + ROUNDING_TOLERANCE);

export const findFrameStart = (clockFrame: number): number => clockFrame * FRAME_MILLISECONDS;
