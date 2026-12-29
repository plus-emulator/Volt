import type { ArrowWalking } from '@volt/interface';
import { createSignal } from 'solid-js';
import type { WalkSources } from './follow-arrow-keys.ts';
import { keepChoice, readChoice } from './kept-choice.ts';

const CHOICE_KEY = 'arrow-walking';
const ON = 'on';

export const createArrowWalking = (sources: WalkSources): ArrowWalking => {
  const [isOn, setIsOn] = createSignal(readChoice(CHOICE_KEY) === ON);
  let isFollowing = false;
  const follow = async (): Promise<void> => {
    if (isFollowing) return;
    isFollowing = true;
    const { followArrowKeys } = await import('./follow-arrow-keys.ts');
    followArrowKeys(sources, isOn);
  };
  if (isOn()) void follow();
  return {
    isOn,
    turn: (isWanted) => {
      setIsOn(isWanted);
      if (isWanted) void follow();
      keepChoice(CHOICE_KEY, isWanted ? ON : '');
    },
  };
};
