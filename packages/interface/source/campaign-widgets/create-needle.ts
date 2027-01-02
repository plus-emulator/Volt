import { type Accessor, createEffect, createSignal, untrack } from 'solid-js';
import { isPageStill } from '../is-page-still.ts';

const REST_MILLISECONDS = 1500;
const CLIMB_MILLISECONDS = 1000;

export const createNeedle = (findFrame: Accessor<number>, canClimb: boolean): Accessor<number> => {
  const [frame, setFrame] = createSignal(0);
  createEffect(findFrame, (last) => {
    const steps = last - untrack(frame);
    if (!canClimb || steps <= 0 || isPageStill()) {
      setFrame(last);
      return undefined;
    }
    let climb: ReturnType<typeof setInterval> | undefined;
    const rest = setTimeout(() => {
      let current = last - steps;
      climb = setInterval(() => {
        current += 1;
        setFrame(current);
        if (current === last) clearInterval(climb);
      }, CLIMB_MILLISECONDS / steps);
    }, REST_MILLISECONDS);
    return () => {
      clearTimeout(rest);
      clearInterval(climb);
    };
  });
  return frame;
};
