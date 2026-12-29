import type { RoomListing } from '@volt/world';
import { createSignal } from 'solid-js';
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
  const deleteRoom = (): void => {
    props.controls.deleteRoom(props.listing.id);
    props.onClose();
  };
  return (
    <div class={styles['room']}>
      <div class={styles['entry']}>
        <PushButton onPress={props.onClose}>‹ All rooms</PushButton>
        <PushButton onPress={() => props.navigation.enterRoom(props.listing.id)}>Go to this room</PushButton>
      </div>
      <p class={styles['hint']}>You change rights, filtered words and bans inside the room.</p>
      <div class={styles['owner']}>
        <TabBar tabs={TABS} chosen={page()} onChoose={setPage} />
        <SettingsForm
          {...props}
          isInside={false}
          roomId={props.listing.id}
          hasGroup={props.listing.group !== undefined}
          page={page()}
          onDelete={deleteRoom}
        />
      </div>
    </div>
  );
};
