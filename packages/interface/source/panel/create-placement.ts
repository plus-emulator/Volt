import type { Accessor } from 'solid-js';
import { createOpening } from './create-opening.ts';
import { createShift } from './create-shift.ts';
import { createSize } from './create-size.ts';
import { followPointer, type Grip } from './follow-pointer.ts';
import { describeMargins, type WindowRules } from './window-rules.ts';

const CONTROLS = 'button, a, input, textarea, select, summary, label, [role], [tabindex="0"]';

const isOnScrollbar = ({ offsetX, offsetY }: PointerEvent, target: HTMLElement): boolean =>
  offsetX >= target.clientWidth || offsetY >= target.clientHeight;

const canHoldBody = (event: PointerEvent): boolean => {
  const { pointerType, target } = event;
  if (!(target instanceof HTMLElement) || target.closest(CONTROLS) || isOnScrollbar(event, target)) return false;
  return pointerType === 'mouse' || target.closest('header') !== null;
};

export const createPlacement = (panel: Accessor<HTMLElement | undefined>, rules: () => WindowRules | undefined) => {
  const size = createSize(panel, rules);
  const dragArea = () => rules()?.dragArea ?? 'title';
  const opening = createOpening(panel, rules, () => shift.offset());
  const shift = createShift(panel, () => rules()?.isKeptInside ?? false, size.isHeld);
  const settleFirst = (grip: Grip): Grip => ({
    ...grip,
    hold: (event) => {
      opening.settle();
      grip.hold(event);
    },
  });
  const mover = settleFirst(shift);
  const sizer = settleFirst(size);
  const body = followPointer(() => (dragArea() === 'window' ? mover : undefined));
  return {
    shift,
    dragArea,
    titleGrip: () => (dragArea() === 'title' ? mover : undefined),
    corner: followPointer(() => sizer),
    body: {
      ...body,
      onPointerDown: (event: PointerEvent): void => {
        if (canHoldBody(event)) body.onPointerDown(event);
      },
    },
    style: () => {
      const known = rules();
      return known && describeMargins(known);
    },
  };
};
