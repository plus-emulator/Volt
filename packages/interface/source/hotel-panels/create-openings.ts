import type { RoomVisit } from '@volt/world';
import { type Accessor, createMemo, createSignal, getOwner, runWithOwner } from 'solid-js';
import type { OpenPanelMap, PanelName, PanelOpening } from '../panel-names.ts';

export interface Openings {
  readonly openPanels: OpenPanelMap;
  readonly open: (name: PanelName, section?: string) => void;
  readonly toggle: (name: PanelName, section?: string) => void;
}

const followEach = (openings: Accessor<ReadonlyMap<PanelName, PanelOpening>>): OpenPanelMap => {
  const owner = getOwner();
  const followed = new Map<PanelName, Accessor<PanelOpening | undefined>>();
  return {
    get: (name) => {
      const opening = followed.get(name) ?? runWithOwner(owner, () => createMemo(() => openings().get(name)));
      followed.set(name, opening);
      return opening();
    },
    has: (name) => openings().has(name),
    keys: () => openings().keys(),
  };
};

export const createOpenings = (props: { readonly visit: RoomVisit }): Openings => {
  const phase = createMemo(() => props.visit.phase);
  const [openings, setOpenings] = createSignal<ReadonlyMap<PanelName, PanelOpening>>((previous) => {
    const shown = new Map(previous);
    if (phase() !== 'outside') {
      shown.delete('navigator');
      shown.delete('create-room');
    }
    if (phase() !== 'inside') {
      shown.delete('floor');
      shown.delete('raid-protection');
      shown.delete('video-screen');
      shown.delete('wired');
    }
    return shown;
  });
  return {
    openPanels: followEach(openings),
    open: (name, section) => {
      setOpenings((shown) => new Map(shown).set(name, { section }));
    },
    toggle: (name, section) => {
      setOpenings((previous) => {
        const shown = new Map(previous);
        if (!shown.delete(name) || section) shown.set(name, { section });
        return shown;
      });
    },
  };
};
