import { For, Show } from 'solid-js';
import { FriendsCount } from '../friends-count/friends-count.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import { GroupsCount } from '../groups-count/groups-count.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { ProgressCount } from '../progress-count/progress-count.tsx';
import { PushButton } from '../push-button/push-button.tsx';

export type PanelName =
  | 'navigator'
  | 'camera'
  | 'catalogue'
  | 'inventory'
  | 'figure'
  | 'floor'
  | 'friends'
  | 'groups'
  | 'habbicons'
  | 'progress'
  | 'actions'
  | 'safety'
  | 'room'
  | 'settings'
  | 'warehouse';

export interface PanelRequest {
  readonly name: PanelName;
}

interface PanelButtonsProps {
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly progress: ProgressControls;
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}

const PANEL_BUTTONS: readonly { readonly name: PanelName; readonly title: string }[] = [
  { name: 'navigator', title: 'Rooms' },
  { name: 'catalogue', title: 'Shop' },
  { name: 'inventory', title: 'Inventory' },
  { name: 'figure', title: 'Clothes' },
  { name: 'friends', title: 'Friends' },
  { name: 'groups', title: 'Groups' },
  { name: 'progress', title: 'Progress' },
  { name: 'actions', title: 'Actions' },
  { name: 'safety', title: 'Safety' },
  { name: 'settings', title: 'Settings' },
];

export const PanelButtons = (props: PanelButtonsProps) => (
  <For each={PANEL_BUTTONS}>
    {({ name, title }) => (
      <PushButton isPressed={props.openPanels.has(name)} onPress={() => props.onToggle(name)}>
        {title}
        <Show when={name === 'friends'}>
          <FriendsCount controls={props.friends} />
        </Show>
        <Show when={name === 'groups'}>
          <GroupsCount controls={props.groups} />
        </Show>
        <Show when={name === 'progress'}>
          <ProgressCount progress={props.progress.progress} />
        </Show>
      </PushButton>
    )}
  </For>
);
