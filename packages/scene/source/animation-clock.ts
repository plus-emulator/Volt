const FRAMES_PER_SECOND = 24;
export const CLOCK_FRAMES_PER_POSE = 2;
const ROUNDING_TOLERANCE = 1e-6;
const FRAME_MILLISECONDS = 1000 / FRAMES_PER_SECOND;

export const readClockFrame = (now: number): number => Math.floor(now / FRAME_MILLISECONDS + ROUNDING_TOLERANCE);

export const findFrameStart = (clockFrame: number): number => clockFrame * FRAME_MILLISECONDS;

export const alignToPose = (clockFrame: number): number => clockFrame - (clockFrame % CLOCK_FRAMES_PER_POSE);

export const countPoses = (now: number): number => Math.floor(readClockFrame(now) / CLOCK_FRAMES_PER_POSE);
