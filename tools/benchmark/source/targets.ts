export const KILOBYTE = 1024;
export const MEGABYTE = 1024 * KILOBYTE;
export const CLOCK_TOLERANCE = 1;

export interface Targets {
  readonly device: 'desktop' | 'phone';
  readonly frameMilliseconds: number;
  readonly scriptMilliseconds: number;
  readonly drawCalls: number;
  readonly textureMegabytes: number;
}

const ROOM_TARGETS = { drawCalls: 10, textureMegabytes: 25 };

export const canReachTarget = (displayInterval: number, { frameMilliseconds }: Targets): boolean =>
  displayInterval <= frameMilliseconds + CLOCK_TOLERANCE;

export const chooseTargets = (): Targets =>
  matchMedia('(pointer: coarse)').matches
    ? { ...ROOM_TARGETS, device: 'phone', frameMilliseconds: 33, scriptMilliseconds: 8 }
    : { ...ROOM_TARGETS, device: 'desktop', frameMilliseconds: 16.7, scriptMilliseconds: 4 };
