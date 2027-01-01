import type { Player } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { followSource } from '../follow-source.ts';
import { followWornEffect, NO_EFFECT } from '../follow-worn-effect.ts';

export interface EffectChoice {
  readonly chosenId: Accessor<number>;
  readonly hasChanged: Accessor<boolean>;
  readonly choose: (effectId: number) => void;
  readonly wear: () => void;
}

export type FigureHotel = Pick<HotelControls, 'effects' | 'links' | 'room'>;

export const createEffectChoice = (player: Player, hotel: FigureHotel | undefined): EffectChoice | undefined => {
  if (!hotel) return undefined;
  const { effects, room } = hotel;
  const { commands } = effects;
  const owned = followSource(effects.effects, (source) => source.ownedById);
  const roomEffectId = followWornEffect(room, player);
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
