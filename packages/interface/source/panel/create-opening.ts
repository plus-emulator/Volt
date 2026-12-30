import { type Accessor, createEffect, createSignal, untrack } from 'solid-js';
import { followStyle } from './follow-style.ts';
import { isSamePoint, type Point } from './point.ts';
import { pressPoint } from './press-point.ts';
import type { Place, Position, WindowRules } from './window-rules.ts';

const findPosition = (position: Position, length: number, room: number): number => {
  if (typeof position === 'number') return position;
  if (position === 'center') return Math.round((room - length) / 2);
  return 'end' in position ? room - length - position.end : Math.trunc(position.middle - length / 2);
};

const findCorner = (place: Place, width: number, height: number): Point => {
  const [x, y] = place === 'center' ? [place, place] : place;
  return { x: findPosition(x, width, innerWidth), y: findPosition(y, height, innerHeight) };
};

const readPlace = (rules: WindowRules | undefined): Place | undefined => {
  if (rules?.place !== 'press') return rules?.place;
  const point = pressPoint();
  return point ? [{ middle: point.x }, { middle: point.y }] : 'center';
};

const refit = ({ x, y }: Point, width: number, height: number): Point => ({
  x: Math.max(0, Math.min(x, innerWidth - width)),
  y: Math.max(0, y + height > innerHeight ? Math.floor((innerHeight - height) / 2) : y),
});

export const createOpening = (
  frame: Accessor<HTMLElement | undefined>,
  rules: () => WindowRules | undefined,
  offset: Accessor<Point>,
) => {
  const [corner, setCorner] = createSignal<Point | undefined>(undefined, { equals: isSamePoint });
  let isSettled = false;
  const place = (chosen: Place, width: number, height: number): void => {
    const opened = (isSettled && untrack(corner)) || findCorner(chosen, width, height);
    if (!untrack(rules)?.isRefitted) {
      setCorner(opened);
      return;
    }
    const { x, y } = untrack(offset);
    const shown = { x: opened.x + x, y: opened.y + y };
    const fitting = refit(shown, width, height);
    isSettled ||= fitting.x !== shown.x || fitting.y !== shown.y;
    setCorner({ x: fitting.x - x, y: fitting.y - y });
  };
  createEffect(
    () => ({ target: frame(), chosen: readPlace(rules()) }),
    ({ target, chosen }) => {
      if (!target || !chosen) {
        setCorner(undefined);
        return undefined;
      }
      const observer = new ResizeObserver(([entry]) => {
        const [box] = entry?.borderBoxSize ?? [];
        if (box) place(chosen, box.inlineSize, box.blockSize);
      });
      observer.observe(target, { box: 'border-box' });
      return () => observer.disconnect();
    },
  );
  followStyle(frame, () => {
    const opened = corner();
    return opened && { '--window-start': `${opened.x}px`, '--window-top': `${opened.y}px` };
  });
  return {
    settle: (): void => {
      isSettled = true;
    },
  };
};
