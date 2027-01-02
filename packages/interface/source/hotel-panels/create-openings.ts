import type { RoomVisit } from '@volt/world';
import { type Accessor, createMemo, createSignal, getOwner, runWithOwner } from 'solid-js';
import type { OpenPanelMap, PanelName, PanelOpening } from '../panel-names.ts';

export interface Openings {
  readonly openPanels: OpenPanelMap;
  readonly open: (name: PanelName, section?: string) => void;
  readonly toggle: (name: PanelName, section?: string) => void;
}

const TAKEN_PLACES: Partial<Record<PanelName, PanelName>> = {
  camera: 'room-picture',
  'room-picture': 'camera',
  catalogue: 'warehouse',
  warehouse: 'catalogue',
};

const addOpening = (
  openings: ReadonlyMap<PanelName, PanelOpening>,
  name: PanelName,
  section: string | undefined,
): ReadonlyMap<PanelName, PanelOpening> => {
  const shown = new Map(openings).set(name, { section });
  const closed = TAKEN_PLACES[name];
  if (closed) shown.delete(closed);
  return shown;
};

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
      setOpenings((shown) => addOpening(shown, name, section));
    },
    toggle: (name, section) => {
      setOpenings((previous) => {
        if (!previous.has(name) || section) return addOpening(previous, name, section);
        const shown = new Map(previous);
        shown.delete(name);
        return shown;
      });
    },
  };
};
