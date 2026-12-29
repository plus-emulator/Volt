import type { RoomListing } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import styles from './room-panel.module.css';
import { SettingsForm, type SettingsPage } from './settings-form.tsx';

interface RemoteSettingsProps {
  readonly listing: RoomListing;
  readonly navigation: NavigatorControls;
  readonly controls: OwnershipControls;
  readonly onClose: () => void;
}

const TABS: readonly SelectOption<SettingsPage>[] = [
  { value: 'general', title: 'General' },
  { value: 'access', title: 'Access' },
  { value: 'club', title: 'Club' },
  { value: 'rules', title: 'Rules' },
];

export const RemoteSettings = (props: RemoteSettingsProps) => {
  const [page, setPage] = createSignal<SettingsPage>('general');
  const settings = followSource(props.controls.ownership, (ownership) => ownership.findSettings(props.listing.id));
  const deleteRoom = (): void => {
    props.controls.deleteRoom(props.listing.id);
    props.onClose();
  };
  onSettled(() => props.controls.openSettings(props.listing.id));
  return (
    <div class={styles['room']}>
      <div class={styles['entry']}>
        <PushButton onPress={props.onClose}>‹ All rooms</PushButton>
        <PushButton onPress={() => props.navigation.enterRoom(props.listing.id)}>Go to this room</PushButton>
      </div>
      <p class={styles['hint']}>You change rights, filtered words and bans inside the room.</p>
      <div class={styles['owner']}>
        <TabBar tabs={TABS} chosen={page()} onChoose={setPage} />
        <Show when={settings()} fallback={<p class={styles['hint']}>Loading the settings…</p>}>
          {(shown) => (
            <SettingsForm
              {...props}
              isInside={false}
              hasGroup={props.listing.group !== undefined}
              page={page()}
              settings={shown()}
              onDelete={deleteRoom}
            />
          )}
        </Show>
      </div>
    </div>
  );
};
