import styles from './photo-checkout.module.css';

const FLOWN_PAST = 20;
const ARC_HEIGHT = 100;
const LONGEST_FLIGHT = 500;
const SHORTENING = 25_000;
const FLIGHT_STEPS = 24;
const BOUNCE_MILLISECONDS = 400;
const BOUNCE_FRAMES: Keyframe[] = [
  { offset: 0, translate: '0 -12px', easing: 'ease-in' },
  { offset: 0.364, translate: 'none', easing: 'ease-out' },
  { offset: 0.545, translate: '0 -3px', easing: 'ease-in' },
  { offset: 0.727, translate: 'none', easing: 'ease-out' },
  { offset: 0.818, translate: '0 -1px', easing: 'ease-in' },
  { offset: 1, translate: 'none' },
];

const plotFlight = (width: number, height: number): Keyframe[] =>
  Array.from({ length: FLIGHT_STEPS + 1 }, (_frame, step) => {
    const share = step / FLIGHT_STEPS;
    const rise = ARC_HEIGHT * Math.sin(share * Math.PI);
    return { translate: `${(width + FLOWN_PAST) * share}px ${height * share - rise}px` };
  });

export const throwPoster = (picture: Element): void => {
  const button = document.querySelector('[data-panel="inventory"]');
  const poster = picture.cloneNode();
  if (!(button && poster instanceof HTMLElement)) return;
  const start = picture.getBoundingClientRect();
  const target = button.getBoundingClientRect();
  const [width, height] = [target.x - start.x, target.y - start.y];
  const duration = LONGEST_FLIGHT - Math.min(LONGEST_FLIGHT, SHORTENING / Math.hypot(width, height));
  poster.className = styles['thrown'] ?? '';
  poster.style.left = `${start.x}px`;
  poster.style.top = `${start.y}px`;
  document.body.append(poster);
  poster.animate(plotFlight(width, height), duration).addEventListener('finish', () => {
    poster.remove();
    button.animate(BOUNCE_FRAMES, BOUNCE_MILLISECONDS);
  });
};
