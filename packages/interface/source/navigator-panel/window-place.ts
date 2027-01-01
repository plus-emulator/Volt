import type { NavigatorWindow } from '@volt/world';
import { createMemo } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { WindowRules } from '../panel/window-rules.ts';

type WindowPlace = Pick<NavigatorWindow, 'x' | 'y' | 'height'>;

const LEAST_HEIGHT = 500;
const FIRST_PLACE: WindowPlace = { x: 68, y: 42, height: 628 };
const HAS_PLACE = matchMedia('(width >= 60rem) and (height >= 30rem) and (not (pointer: coarse))');

const describeRules = ({ height, x, y }: WindowPlace): WindowRules => ({
  place: [x, y],
  size: ['auto', Math.max(LEAST_HEIGHT, Math.min(height, innerHeight))],
  resize: { height: [LEAST_HEIGHT] },
  isKeptInside: true,
});

export const followSavedRules = ({ navigator }: NavigatorControls) => {
  const window = followSource(navigator, (source) => source.window);
  const savedWindow = createMemo<NavigatorWindow | undefined>((saved) => saved ?? window());
  return createMemo(() => describeRules(savedWindow() ?? FIRST_PLACE));
};

const readPlace = (panel: Element): WindowPlace => {
  const { height, x, y } = panel.getBoundingClientRect();
  return { x: Math.round(x), y: Math.round(y), height: Math.round(height) };
};

export const createPlaceKeeper = ({ commands, navigator }: NavigatorControls) => {
  let pressedPlace: WindowPlace | undefined;
  return {
    press: (panel: Element | null): void => {
      pressedPlace = panel && HAS_PLACE.matches ? readPlace(panel) : undefined;
    },
    release: (panel: Element | null): void => {
      const { window } = navigator;
      if (!panel || !window || !pressedPlace) return;
      const { height, x, y } = readPlace(panel);
      const hasMoved = x !== pressedPlace.x || y !== pressedPlace.y || height !== pressedPlace.height;
      if (hasMoved) commands.rememberWindow({ ...window, x, y, height });
      pressedPlace = undefined;
    },
  };
};
