import type { KeptSwitch } from '@volt/interface';
import { createKeptSwitch } from '../kept-choices/create-kept-switch.ts';
import type { WalkSources } from './follow-arrow-keys.ts';

export const startArrowWalking = (sources: WalkSources): KeptSwitch => {
  const { isOn, turn } = createKeptSwitch('arrow-walking');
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
      turn(isWanted);
      if (isWanted) void follow();
    },
  };
};
