import type { NewcomerGifts } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { findLandmark, type Landmark } from './landmarks.ts';
import type { WindowTexts } from './window-text-provider.tsx';

export interface Tip {
  readonly landmark: Landmark;
  readonly textKey: string;
}

export interface Tips {
  readonly waiting: Accessor<readonly Tip[]>;
  readonly add: (tips: readonly Tip[]) => void;
  readonly close: (tip: Tip) => void;
  readonly closeAt: (landmark: Landmark) => void;
  readonly forget: () => void;
}

export interface Signpost {
  readonly landmark: Accessor<Landmark | undefined>;
  readonly pointAt: (name: string) => void;
}

interface NewcomerCommands {
  readonly takeGifts: (choices: readonly number[]) => void;
  readonly putOffGifts: () => void;
  readonly answerMissedGifts: (answer: 'never' | 'wanted') => void;
  readonly putOffMissedGifts: () => void;
  readonly proceed: (botId: number, value: string) => void;
  readonly leaveOnTour: (botId: number) => void;
}

export interface NewcomerControls {
  readonly gifts: NewcomerGifts;
  readonly tips: Tips;
  readonly signpost: Signpost;
  readonly commands: NewcomerCommands;
  readonly loadTexts: () => Promise<WindowTexts>;
  readonly loadGiftTitles: () => Promise<(productCode: string) => string | undefined>;
}

const MOST_TIPS = 40;

export const createTips = (finish: () => void): Tips => {
  const [waiting, setWaiting] = createSignal<readonly Tip[]>([]);
  let tips: readonly Tip[] = [];
  const change = (changed: readonly Tip[]): void => {
    tips = changed;
    setWaiting(changed);
  };
  const show = (changed: readonly Tip[]): void => {
    change(changed);
    if (changed.length === 0) finish();
  };
  const keep = (isKept: (tip: Tip) => boolean): void => {
    const kept = tips.filter(isKept);
    if (kept.length < tips.length) show(kept);
  };
  return {
    waiting,
    add: (added) => show([...tips, ...added].slice(0, MOST_TIPS)),
    close: (closed) => keep((tip) => tip !== closed),
    closeAt: (landmark) => keep((tip) => tip.landmark !== landmark),
    forget: () => change([]),
  };
};

export const createSignpost = (): Signpost => {
  const [landmark, setLandmark] = createSignal<Landmark>();
  return { landmark, pointAt: (name) => setLandmark(findLandmark(name)) };
};
