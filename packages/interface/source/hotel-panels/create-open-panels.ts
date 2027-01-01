import type { RoomVisit } from '@volt/world';
import { type Accessor, createEffect, createSignal } from 'solid-js';
import { dismiss, hideDismissed } from '../dismissals.ts';
import type { FriendsSection } from '../friends-panel/friends-section.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { createOpenings, type Openings } from './create-openings.ts';
import { isInNamedPanels } from './is-in-named-panels.ts';
import type { PanelName } from '../panel-names.ts';

interface PanelSources {
  readonly controls: Pick<HotelControls, 'loadPanelCommands' | 'panelRequest'>;
  readonly visit: RoomVisit;
}

export interface OpenPanels extends Openings {
  readonly approach: (name: PanelName) => void;
  readonly friendsSection: Accessor<FriendsSection | undefined>;
  readonly findFriends: () => void;
  readonly openFriendsSection: (section: FriendsSection | undefined) => void;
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
  const openings = createOpenings(props);
  const { open, openPanels } = openings;
  const [friendsSection, setFriendsSection] = createSignal<FriendsSection | undefined>('friends');
  createEffect(
    () => hideDismissed(props.controls.panelRequest()),
    (request) => {
      if (!request) return;
      dismiss(request);
      open(request.name, request.section);
    },
  );
  const approach = (name: PanelName): void => {
    if (!PANELS_WITHOUT_COMMANDS.has(name)) props.controls.loadPanelCommands();
    if (isInNamedPanels(name)) import('./named-panels.tsx').catch(() => undefined);
  };
  createEffect(openPanels.keys, (names) => {
    for (const name of names) approach(name);
  });
  return {
    ...openings,
    approach,
    friendsSection,
    findFriends: () => {
      setFriendsSection('search');
      open('friends');
    },
    openFriendsSection: setFriendsSection,
  };
};
