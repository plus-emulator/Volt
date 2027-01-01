import type { PluginApi } from '@volt/plugin-api';
import { type Accessor, createEffect, createMemo, createSignal, untrack } from 'solid-js';
import type { BarPanelChoice } from './bar-panel-choice.ts';
import type { BuildProfiles } from './build-profiles.ts';
import type { SlotView } from './generated/messages.ts';
import { holdFurniture } from './hold-furniture.ts';
import type { HeightChoice } from './set-height.ts';
import { readSlotFurniture } from './slot-furniture.ts';

export interface SlotHolder {
  readonly heldSlot: Accessor<SlotView | undefined>;
  readonly press: (slot: number) => void;
  readonly fill: (slot: number) => void;
  readonly stop: () => void;
}

interface ChosenSlot {
  readonly profileId: number;
  readonly slot: number;
}

interface HolderParts {
  readonly profiles: BuildProfiles;
  readonly height: HeightChoice;
  readonly panels: BarPanelChoice;
}

export const createSlotHolder = (hotel: PluginApi, { height, panels, profiles }: HolderParts): SlotHolder => {
  const { active } = profiles;
  const { choice } = height;
  const { warehouse } = hotel;
  const [chosenSlot, setChosenSlot] = createSignal<ChosenSlot>();
  const findSlot = (slot: number): SlotView | undefined => active()?.slots.find((filled) => filled.slot === slot);
  const heldSlot = createMemo(() => {
    const chosen = chosenSlot();
    return chosen && chosen.profileId === active()?.id ? findSlot(chosen.slot) : undefined;
  });
  const heldFurniture = createMemo(() => {
    const slot = heldSlot();
    return slot && readSlotFurniture(slot, choice().isOn ? choice().height : undefined);
  });
  const stop = (): void => {
    setChosenSlot(undefined);
  };
  const fill = (slot: number): void => {
    stop();
    panels.show({ name: 'picker', slot });
  };
  const togglePicker = (slot: number): void => {
    const shown = panels.shown();
    if (shown?.name === 'picker' && shown.slot === slot) panels.close();
    else fill(slot);
  };

  createEffect(heldFurniture, (furniture) => furniture && holdFurniture(hotel, furniture));
  createEffect(warehouse.heldFurniture, (shownFurniture) => {
    if (shownFurniture !== untrack(heldFurniture)) stop();
  });

  return {
    heldSlot,
    stop,
    fill,
    press: (slot) => {
      const profile = active();
      if (!profile) return;
      if (!findSlot(slot)) {
        togglePicker(slot);
        return;
      }
      panels.close();
      if (heldSlot()?.slot === slot) stop();
      else setChosenSlot({ profileId: profile.id, slot });
    },
  };
};
