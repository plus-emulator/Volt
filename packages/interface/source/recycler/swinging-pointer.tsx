import { createEffect, onCleanup } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { measureSwings, type Swing } from './plan-swings.ts';

const FULL_TURN = 360;
const RETURN_MILLISECONDS = 250;
const RETURN_DELAY_WHEN_DONE = 1000;
const RETURN_DELAY_WHEN_ABORTED = 650;
const isMotionReduced = matchMedia('(prefers-reduced-motion: reduce)');

const drawSwings = (swings: readonly Swing[]): Keyframe[] => {
  const duration = measureSwings(swings);
  let spentTime = 0;
  return [
    { rotate: '0deg', offset: 0 },
    ...swings.map(({ milliseconds, rotation }) => {
      spentTime += milliseconds;
      return { rotate: `${rotation}deg`, offset: spentTime / duration };
    }),
  ];
};

export const SwingingPointer = (props: { readonly swings: readonly Swing[] | undefined }) => {
  let pointer: HTMLElement | undefined;
  let swinging: Animation | undefined;
  onCleanup(() => swinging?.cancel());
  const swing = (swings: readonly Swing[]): void => {
    swinging?.cancel();
    swinging = pointer?.animate(drawSwings(swings), { duration: measureSwings(swings), fill: 'forwards' });
  };
  const turnBack = (): void => {
    if (!pointer || !swinging) return;
    const delay = swinging.playState === 'finished' ? RETURN_DELAY_WHEN_DONE : RETURN_DELAY_WHEN_ABORTED;
    swinging.pause();
    const rotate = `${Number.parseFloat(getComputedStyle(pointer).rotate) % FULL_TURN || 0}deg`;
    swinging.cancel();
    swinging = pointer.animate([{ rotate }, { rotate: '0deg' }], {
      duration: RETURN_MILLISECONDS,
      delay,
      fill: 'backwards',
    });
  };
  createEffect(
    () => props.swings,
    (swings) => {
      if (!swings) turnBack();
      else if (!isMotionReduced.matches) swing(swings);
    },
  );
  return (
    <span
      ref={(element) => {
        pointer = element;
      }}
    >
      <ArtIcon name="recycler-pointer-arrow" title="" />
    </span>
  );
};
