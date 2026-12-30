import { type Accessor, createSignal, untrack } from 'solid-js';
import { followStyle } from './follow-style.ts';
import { describeSize, type Size, type WindowRules } from './window-rules.ts';

interface Hold {
  readonly start: Size;
  readonly room: Size;
}

const ENDLESS: Size = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY];

export const createSize = (frame: Accessor<HTMLElement | undefined>, rules: () => WindowRules | undefined) => {
  const [size, setSize] = createSignal<Size>();
  let hold: Hold | undefined;
  followStyle(frame, () => describeSize(rules(), size()));
  return {
    hold: ({ clientX, clientY }: PointerEvent): void => {
      const box = untrack(frame)?.getBoundingClientRect();
      if (!box) return;
      setSize([box.width, box.height]);
      hold = {
        start: [Math.round(clientX), Math.round(clientY)],
        room: untrack(rules)?.isKeptInside ? [innerWidth - box.left, innerHeight - box.top] : ENDLESS,
      };
    },
    drag: ({ buttons, clientX, clientY }: PointerEvent): void => {
      const limits = untrack(rules)?.resize;
      if (buttons !== 1 || !hold || !limits) return;
      const { room, start } = hold;
      const pointer: Size = [Math.round(clientX), Math.round(clientY)];
      const grow = (side: 0 | 1, length: number): number =>
        Math.min(Math.max(length + pointer[side] - start[side], limits.least[side]), limits.most[side], room[side]);
      setSize((shown) => shown && [grow(0, shown[0]), grow(1, shown[1])]);
      hold = { room, start: pointer };
    },
    drop: (): void => {
      hold = undefined;
    },
  };
};
