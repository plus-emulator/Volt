import { type Accessor, createSignal, untrack } from 'solid-js';
import { followStyle } from './follow-style.ts';
import { describeSize, type Limits, type Size, type WindowRules } from './window-rules.ts';

interface Hold {
  readonly start: Size;
  readonly room: Size;
}

const ENDLESS: Size = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY];

const limitLength = (length: number, [least, most = Number.POSITIVE_INFINITY]: Limits, room: number): number =>
  Math.min(Math.max(length, least), most, room);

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
      const { width: widths, height: heights } = limits;
      const pointer: Size = [Math.round(clientX), Math.round(clientY)];
      setSize(
        (shown) =>
          shown && [
            widths ? limitLength(shown[0] + pointer[0] - start[0], widths, room[0]) : shown[0],
            limitLength(shown[1] + pointer[1] - start[1], heights, room[1]),
          ],
      );
      hold = { room, start: pointer };
    },
    drop: (): void => {
      hold = undefined;
    },
  };
};
