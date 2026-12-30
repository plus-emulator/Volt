import type { NavigatorWindow } from '@volt/world';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { WindowRules } from '../panel/window-rules.ts';

const LEAST_HEIGHT = 500;
const HAS_PLACE = matchMedia('(width >= 60rem) and (height >= 30rem) and (not (pointer: coarse))');

export const describeRules = ({ height, x, y }: NavigatorWindow): WindowRules => ({
  place: [x, y],
  size: ['auto', Math.max(LEAST_HEIGHT, Math.min(height, innerHeight))],
  resize: { height: [LEAST_HEIGHT] },
  isKeptInside: true,
});

export const rememberPlace = ({ choices, navigator }: NavigatorControls, panel: Element | null): void => {
  if (!panel || !HAS_PLACE.matches) return;
  const box = panel.getBoundingClientRect();
  const { window } = navigator;
  const place = { x: Math.round(box.x), y: Math.round(box.y), height: Math.round(box.height) };
  const isSamePlace = place.x === window.x && place.y === window.y && place.height === window.height;
  if (!isSamePlace) choices.rememberWindow({ ...window, ...place });
};
