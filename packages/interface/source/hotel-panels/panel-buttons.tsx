import { For, Show } from 'solid-js';
import { FriendsCount } from '../friends-count/friends-count.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

export type PanelName =
  'navigator' | 'catalogue' | 'inventory' | 'figure' | 'friends' | 'actions' | 'room' | 'settings' | 'warehouse';

interface PanelButtonsProps {
  readonly friends: FriendsControls;
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}

const PANEL_BUTTONS: readonly { readonly name: PanelName; readonly title: string }[] = [
  { name: 'navigator', title: 'Rooms' },
  { name: 'catalogue', title: 'Shop' },
  { name: 'inventory', title: 'Inventory' },
  { name: 'figure', title: 'Clothes' },
  { name: 'friends', title: 'Friends' },
  { name: 'actions', title: 'Actions' },
];

export const PanelButtons = (props: PanelButtonsProps) => (
  <For each={PANEL_BUTTONS}>
    {({ name, title }) => (
      <PushButton isPressed={props.openPanels.has(name)} onPress={() => props.onToggle(name)}>
        {title}
        <Show when={name === 'friends'}>
          <FriendsCount controls={props.friends} />
        </Show>
      </PushButton>
    )}
  </For>
);
