import type { FishingLine } from './fishing-line.ts';

const NUDGES: Readonly<Record<string, number>> = { ArrowLeft: -0.06, ArrowRight: 0.06, ArrowUp: 0, ArrowDown: 0 };

const isWriting = ({ target }: KeyboardEvent): boolean =>
  (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) && target.value.trim() !== '';

const hasModifier = ({ altKey, ctrlKey, isComposing, metaKey, shiftKey }: KeyboardEvent): boolean =>
  altKey || ctrlKey || isComposing || metaKey || shiftKey;

const hasFought = (key: string, line: FishingLine): boolean => {
  const state = line.state();
  if (state.phase !== 'fighting') return false;
  if (key === 'Escape') void line.land(false);
  const nudge = NUDGES[key];
  if (nudge !== undefined) state.fight.nudge(nudge);
  return key === 'Escape' || nudge !== undefined;
};

const hasStruck = ({ key, target }: KeyboardEvent, { state, strike }: FishingLine): boolean => {
  const { phase } = state();
  const canStrike = phase === 'biting' || (phase === 'waiting' && !(target instanceof HTMLButtonElement));
  if (key !== ' ' || !canStrike) return false;
  void strike();
  return true;
};

export const hasTakenKey = (event: KeyboardEvent, line: FishingLine): boolean =>
  !isWriting(event) && !hasModifier(event) && (hasFought(event.key, line) || hasStruck(event, line));
