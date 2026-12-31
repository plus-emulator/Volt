import { findPlayerAvatar } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { FigureControls } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';

export const NO_EFFECT = 0;

export interface EffectChoice {
  readonly chosenId: Accessor<number>;
  readonly hasChanged: Accessor<boolean>;
  readonly choose: (effectId: number) => void;
  readonly wear: () => void;
}

export const createEffectChoice = ({ effects, player }: FigureControls): EffectChoice | undefined => {
  if (!effects) return undefined;
  const { controls, room } = effects;
  const { commands } = controls;
  const owned = followSource(controls.effects, (source) => source.ownedById);
  const roomEffectId = followSource(
    room,
    ({ avatars }) => findPlayerAvatar(avatars, player.details?.id ?? 0)?.effectNumber ?? NO_EFFECT,
  );
  const wornId = (): number => (owned().has(roomEffectId()) ? roomEffectId() : NO_EFFECT);
  const [chosenId, setChosenId] = createSignal(() => wornId());
  const hasChanged = (): boolean => chosenId() !== wornId();
  return {
    chosenId,
    hasChanged,
    choose: setChosenId,
    wear: () => {
      if (!hasChanged()) return;
      const effectId = chosenId();
      if (effectId === NO_EFFECT) commands.takeOff();
      else if (owned().get(effectId)?.endsAt === undefined) commands.start(effectId);
      else commands.wear(effectId);
    },
  };
};
