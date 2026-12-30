import type { createShift } from './create-shift.ts';
import type { Grip } from './follow-pointer.ts';

const CLOSING_DRAG = 72;

export const createSheetGrip = (shift: ReturnType<typeof createShift>, close: () => void): Grip => ({
  hold: shift.hold,
  drag: shift.drag,
  drop: () => {
    shift.drop();
    if (shift.offset().y > CLOSING_DRAG) close();
    else shift.reset();
  },
});
