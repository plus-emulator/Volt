import type { RoomVisit } from '@volt/world';
import { type Accessor, createEffect, createMemo, createSignal } from 'solid-js';
import type { FriendsSection } from '../friends-panel/friends-section.ts';
import type { PanelName, PanelRequest } from './panel-names.ts';

interface PanelSources {
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly visit: RoomVisit;
}

export interface OpenPanels {
  readonly openPanels: Accessor<ReadonlySet<PanelName>>;
  readonly open: (name: PanelName) => void;
  readonly friendsSection: Accessor<FriendsSection | undefined>;
  readonly findFriends: () => void;
  readonly openFriendsSection: (section: FriendsSection | undefined) => void;
  readonly findSection: (name: PanelName) => string | undefined;
  readonly toggle: (name: PanelName) => void;
}

const NAVIGATOR_ONLY: ReadonlySet<PanelName> = new Set(['navigator']);

export const createOpenPanels = (props: PanelSources): OpenPanels => {
  const phase = createMemo(() => props.visit.phase);
  const [openPanels, setOpenPanels] = createSignal<ReadonlySet<PanelName>>((panels) =>
    phase() === 'outside' ? new Set(panels) : new Set(panels).difference(NAVIGATOR_ONLY),
  );
  const [friendsSection, setFriendsSection] = createSignal<FriendsSection | undefined>('friends');
  const open = (name: PanelName): void => {
    setOpenPanels((panels) => new Set(panels).add(name));
  };
  createEffect(props.panelRequest, (request) => {
    if (request) open(request.name);
  });
  return {
    openPanels,
    open,
    friendsSection,
    findFriends: () => {
      setFriendsSection('search');
      open('friends');
    },
    openFriendsSection: setFriendsSection,
    findSection: (name) => {
      const request = props.panelRequest();
      return request?.name === name ? request.section : undefined;
    },
    toggle: (name) => {
      setOpenPanels((panels) => panels.symmetricDifference(new Set([name])));
    },
  };
};
