export type Easing = 'instant' | 'even' | 'slowStart' | 'slowEnd' | 'slowEnds';

export interface Fade {
  readonly from: number;
  readonly to: number;
  readonly startedAt: number;
  readonly easing: Easing;
  readonly milliseconds: number;
}

export interface FadeTiming {
  readonly now: number;
  readonly easing: Easing;
  readonly milliseconds: number;
}

const CURVES: Readonly<Record<Easing, (progress: number) => number>> = {
  instant: () => 1,
  even: (progress) => progress,
  slowStart: (progress) => progress ** 2,
  slowEnd: (progress) => 1 - (1 - progress) ** 2,
  slowEnds: (progress) => (progress < 0.5 ? 2 * progress ** 2 : 1 - 2 * (1 - progress) ** 2),
};

export const NO_FADE: Fade = { from: 0, to: 0, startedAt: 0, easing: 'instant', milliseconds: 0 };

const easeProgress = (easing: Easing, progress: number): number => CURVES[easing](progress);

export const isFading = ({ easing, milliseconds, startedAt }: Fade, now: number): boolean =>
  easing !== 'instant' && now < startedAt + milliseconds;

export const readFade = (fade: Fade, now: number): number => {
  if (!isFading(fade, now)) return fade.to;
  const progress = Math.max(0, (now - fade.startedAt) / fade.milliseconds);
  return fade.from + (fade.to - fade.from) * easeProgress(fade.easing, progress);
};

export const startFade = (previous: Fade, to: number, { easing, milliseconds, now }: FadeTiming): Fade => ({
  from: readFade(previous, now),
  to,
  startedAt: now,
  easing,
  milliseconds,
});

export const holdFade = (value: number): Fade => ({ ...NO_FADE, from: value, to: value });
