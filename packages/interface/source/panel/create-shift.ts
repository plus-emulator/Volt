import { createSignal } from 'solid-js';

export const createShift = () => {
  const [offset, setOffset] = createSignal({ x: 0, y: 0 });
  return {
    drag: ({ buttons, movementX, movementY }: PointerEvent): void => {
      if (buttons === 1) setOffset(({ x, y }) => ({ x: x + movementX, y: y + movementY }));
    },
    style: () => ({ '--shift-x': `${offset().x}px`, '--shift-y': `${offset().y}px` }),
  };
};
