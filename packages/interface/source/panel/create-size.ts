import { type Accessor, createSignal, untrack } from 'solid-js';
import { followStyle } from './follow-style.ts';
import { type ChosenSize, describeSize, type Limits, type Size, type WindowRules } from './window-rules.ts';

interface Hold {
  readonly start: Size;
  readonly room: Size;
}

const ENDLESS: Size = [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY];

const limitLength = (length: number, [least, most = Number.POSITIVE_INFINITY]: Limits, room: number): number =>
  Math.min(Math.max(length, least), most, room);

export const createSize = (frame: Accessor<HTMLElement | undefined>, rules: () => WindowRules | undefined) => {
  const [chosen, setChosen] = createSignal<ChosenSize>();
  let hold: Hold | undefined;
  followStyle(frame, () => describeSize(rules(), chosen()));
  return {
    isHeld: (): boolean => hold !== undefined,
    hold: ({ clientX, clientY }: PointerEvent): void => {
      const box = untrack(frame)?.getBoundingClientRect();
      const openedAt = untrack(rules)?.size;
      if (!box || !openedAt) return;
      setChosen({ openedAt, size: [box.width, box.height] });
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
      setChosen((shown) => {
        if (!shown) return shown;
        const [width, height] = shown.size;
        return {
          openedAt: shown.openedAt,
          size: [
            widths ? limitLength(width + pointer[0] - start[0], widths, room[0]) : width,
            limitLength(height + pointer[1] - start[1], heights, room[1]),
          ],
        };
      });
      hold = { room, start: pointer };
    },
    drop: (): void => {
      hold = undefined;
    },
  };
};
