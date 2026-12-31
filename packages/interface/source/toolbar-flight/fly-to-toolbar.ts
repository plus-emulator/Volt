import { bounce } from '../bounce.ts';
import { isPageStill } from '../is-page-still.ts';
import type { ScreenPoint } from '../room-view.ts';

export type FlightGoal = 'inventory' | 'me';

const LONGEST_MILLISECONDS = 500;
const MILLISECONDS_SAVED_PER_NEARNESS = 25_000;
const ARC_HEIGHT = 100;
const LANDING_SHIFT = 20;
const LANDING_PAUSE = 8;
const ICON_JUMP = 12;
const ICON_BOUNCE_MILLISECONDS = 400;
const SINE_OUT = 'cubic-bezier(0.39, 0.575, 0.565, 1)';
const SINE_IN = 'cubic-bezier(0.47, 0, 0.745, 0.715)';

const measureFlight = (across: number, down: number): number =>
  Math.max(0, LONGEST_MILLISECONDS - MILLISECONDS_SAVED_PER_NEARNESS / Math.max(1, Math.hypot(across, down)));

export const flyToToolbar = (picture: HTMLElement, start: ScreenPoint, goal: FlightGoal): void => {
  const icon = document.querySelector(`[data-flight-goal="${goal}"]`);
  if (!icon?.checkVisibility() || isPageStill()) return;
  const { left, top } = icon.getBoundingClientRect();
  const across = left - start.x;
  const down = top - start.y;
  const duration = measureFlight(across, down);
  Object.assign(picture.style, {
    position: 'fixed',
    left: `${start.x}px`,
    top: `${start.y}px`,
    zIndex: String(Number.MAX_SAFE_INTEGER),
    pointerEvents: 'none',
  });
  picture.ariaHidden = 'true';
  document.body.append(picture);
  picture.animate(
    [
      { transform: 'none', easing: SINE_OUT },
      { transform: `translateY(${-ARC_HEIGHT}px)`, easing: SINE_IN },
      { transform: 'none' },
    ],
    duration,
  );
  const flight = picture.animate({ translate: ['0 0', `${across + LANDING_SHIFT}px ${down}px`] }, duration);
  flight.addEventListener('finish', () => picture.remove());
  if (icon.getAnimations().length === 0) {
    bounce(icon, ICON_JUMP, { duration: ICON_BOUNCE_MILLISECONDS, delay: duration + LANDING_PAUSE });
  }
};
