import { type Accessor, createEffect, createMemo, createSignal, untrack, useContext } from 'solid-js';
import { PanelCall } from './panel-call.ts';

let highestLayer = 0;

const claimHighestLayer = (): number => {
  highestLayer += 1;
  return highestLayer;
};

export const createLayer = (panel: Accessor<HTMLElement | undefined>) => {
  const call = createMemo(useContext(PanelCall));
  const openingCall = untrack(call);
  const isCalledAgain = (wanted: unknown): boolean => wanted !== undefined && wanted !== openingCall;
  const [layer, setLayer] = createSignal<number>((shown) =>
    isCalledAgain(call()) || shown === undefined ? claimHighestLayer() : shown,
  );
  createEffect(call, (wanted) => {
    const element = untrack(panel);
    if (isCalledAgain(wanted) && !element?.contains(document.activeElement)) element?.focus({ preventScroll: true });
  });
  return {
    layer,
    raise: (): void => {
      if (layer() !== highestLayer) setLayer(claimHighestLayer());
    },
  };
};
