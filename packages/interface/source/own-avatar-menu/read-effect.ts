import { type Avatar, isRiding } from '@volt/world';

const FLOATING_EFFECTS: ReadonlySet<number> = new Set([28, 29, 30, 184, 185]);

export const isFloating = ({ effectNumber }: Avatar): boolean => FLOATING_EFFECTS.has(effectNumber);

export const hasChosenEffect = (avatar: Avatar): boolean =>
  avatar.effectNumber > 0 && !isFloating(avatar) && !isRiding(avatar);
