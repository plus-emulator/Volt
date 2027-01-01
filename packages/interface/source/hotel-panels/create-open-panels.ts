import type { RoomVisit } from '@volt/world';
import { type Accessor, createEffect, createMemo, createSignal } from 'solid-js';
import type { FriendsSection } from '../friends-panel/friends-section.ts';
import { isInNamedPanels } from './is-in-named-panels.ts';
import type { OpenPanelMap, PanelName } from '../panel-names.ts';
import type { HotelControls } from '../hotel-controls.ts';

interface PanelSources {
  readonly controls: Pick<HotelControls, 'loadPanelCommands' | 'panelRequest'>;
  readonly visit: RoomVisit;
}

export interface OpenPanels {
  readonly openPanels: Accessor<OpenPanelMap>;
  readonly approach: (name: PanelName) => void;
  readonly open: (name: PanelName, section?: string) => void;
  readonly friendsSection: Accessor<FriendsSection | undefined>;
  readonly findFriends: () => void;
  readonly openFriendsSection: (section: FriendsSection | undefined) => void;
  readonly toggle: (name: PanelName, section?: string) => void;
}

const PANELS_WITHOUT_COMMANDS: ReadonlySet<PanelName> = new Set([
  'avatars',
  'create-room',
  'favourites-full',
  'friends',
  'furniture',
  'navigator',
  'past-chat',
  'change-name',
  'habbo-page',
  'licenses',
  'progress',
  'share-room',
]);

export const createOpenPanels = (props: PanelSources): OpenPanels => {
  const phase = createMemo(() => props.visit.phase);
  const [openPanels, setOpenPanels] = createSignal<OpenPanelMap>((panels) => {
    const shown = new Map(panels);
    if (phase() !== 'outside') {
      shown.delete('navigator');
      shown.delete('create-room');
    }
    if (phase() !== 'inside') {
      shown.delete('floor');
      shown.delete('video-screen');
      shown.delete('wired');
    }
    return shown;
  });
  const [friendsSection, setFriendsSection] = createSignal<FriendsSection | undefined>('friends');
  const open = (name: PanelName, section?: string): void => {
    setOpenPanels((panels) => new Map(panels).set(name, { section }));
  };
  createEffect(props.controls.panelRequest, (request) => {
    if (request) open(request.name, request.section);
  });
  const approach = (name: PanelName): void => {
    if (!PANELS_WITHOUT_COMMANDS.has(name)) props.controls.loadPanelCommands();
    if (isInNamedPanels(name)) import('./named-panels.tsx').catch(() => undefined);
  };
  createEffect(openPanels, (panels) => {
    for (const name of panels.keys()) approach(name);
  });
  return {
    openPanels,
    approach,
    open,
    friendsSection,
    findFriends: () => {
      setFriendsSection('search');
      open('friends');
    },
    openFriendsSection: setFriendsSection,
    toggle: (name, section) => {
      setOpenPanels((panels) => {
        const shown = new Map(panels);
        const isShown = shown.delete(name);
        if (!isShown || section) shown.set(name, { section });
        return shown;
      });
    },
  };
};
