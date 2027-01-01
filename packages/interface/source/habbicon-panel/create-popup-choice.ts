import { type Accessor, createSignal } from 'solid-js';
import type { HabbiconChoice } from './habbicon-grid.tsx';

export interface PopupPlace {
  readonly left: number;
  readonly bottom: number;
}

interface ChosenHabbicon {
  readonly habbiconId: number;
  readonly place: PopupPlace;
}

export interface PopupChoice extends HabbiconChoice {
  readonly chosen: Accessor<ChosenHabbicon | undefined>;
  readonly dismiss: () => void;
  readonly dismissOnly: (habbiconId: number) => void;
}

const POPUP_WIDTH = 180;
const POPUP_MARGIN = 4;

const placePopup = (tile: HTMLElement): PopupPlace => {
  const { left, top, width } = tile.getBoundingClientRect();
  const hub = tile.closest('section[aria-label]')?.getBoundingClientRect();
  const leftmost = (hub?.left ?? 0) + POPUP_MARGIN;
  const rightmost = (hub?.right ?? window.innerWidth) - POPUP_WIDTH - POPUP_MARGIN;
  return {
    left: Math.round(Math.max(leftmost, Math.min(rightmost, left + (width - POPUP_WIDTH) / 2))),
    bottom: Math.round(window.innerHeight - top),
  };
};

export const createPopupChoice = (findTitle: HabbiconChoice['findTitle']): PopupChoice => {
  const [chosen, setChosen] = createSignal<ChosenHabbicon>();
  return {
    chosen,
    findTitle,
    isChosen: (habbiconId) => chosen()?.habbiconId === habbiconId,
    choose: (habbiconId, tile) => setChosen({ habbiconId, place: placePopup(tile) }),
    dismiss: () => setChosen(undefined),
    dismissOnly: (habbiconId) => setChosen((shown) => (shown?.habbiconId === habbiconId ? undefined : shown)),
  };
};
