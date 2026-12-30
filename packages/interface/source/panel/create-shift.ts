import { type Accessor, createEffect, createSignal, untrack } from 'solid-js';
import { followStyle } from './follow-style.ts';
import type { Point } from './point.ts';

interface Hold {
  readonly grip: Point;
  readonly least: Point;
  readonly most: Point;
}

const ORIGIN: Point = { x: 0, y: 0 };
const ENDLESS: Point = { x: Number.POSITIVE_INFINITY, y: Number.POSITIVE_INFINITY };
const UNLIMITED = { least: { x: Number.NEGATIVE_INFINITY, y: Number.NEGATIVE_INFINITY }, most: ENDLESS };

const limit = (point: Point, { least, most }: Omit<Hold, 'grip'>): Point => ({
  x: Math.min(Math.max(point.x, least.x), most.x),
  y: Math.min(Math.max(point.y, least.y), most.y),
});

const isSamePoint = (first: Point, second: Point): boolean => first.x === second.x && first.y === second.y;

export const createShift = (frame: Accessor<HTMLElement | undefined>, isKeptInside: () => boolean) => {
  const [offset, setOffset] = createSignal(ORIGIN, { equals: isSamePoint });
  let hold: Hold | undefined;
  const findLimits = (): Omit<Hold, 'grip'> => {
    const box = untrack(isKeptInside) ? untrack(frame)?.getBoundingClientRect() : undefined;
    if (!box) return UNLIMITED;
    const { x, y } = untrack(offset);
    return {
      least: { x: x - box.left, y: y - box.top },
      most: { x: x + innerWidth - box.right, y: y + innerHeight - box.bottom },
    };
  };
  createEffect(
    () => (isKeptInside() ? frame() : undefined),
    (target) => {
      if (!target) return undefined;
      const observer = new ResizeObserver(() => setOffset((shown) => limit(shown, findLimits())));
      observer.observe(document.documentElement);
      observer.observe(target);
      return () => observer.disconnect();
    },
  );
  followStyle(frame, () => ({ '--shift-x': `${offset().x}px`, '--shift-y': `${offset().y}px` }));
  return {
    hold: ({ clientX, clientY }: PointerEvent): void => {
      const { x, y } = untrack(offset);
      hold = { ...findLimits(), grip: { x: x - Math.round(clientX), y: y - Math.round(clientY) } };
    },
    drag: ({ buttons, clientX, clientY }: PointerEvent): void => {
      if (buttons !== 1 || !hold) return;
      setOffset(limit({ x: hold.grip.x + Math.round(clientX), y: hold.grip.y + Math.round(clientY) }, hold));
    },
    drop: (): void => {
      hold = undefined;
    },
    offset,
    reset: (): void => {
      setOffset(ORIGIN);
    },
  };
};
