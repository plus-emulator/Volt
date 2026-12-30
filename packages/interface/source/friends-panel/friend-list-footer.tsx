import type { Friend } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendFilter } from './friend-filter.tsx';
import styles from './friend-list-footer.module.css';
import { FriendTask, type FriendTaskName } from './friend-task.tsx';

interface FriendListFooterProps {
  readonly controls: Pick<FriendsControls, 'invite' | 'remove'>;
  readonly chosenFriends: readonly Friend[];
  readonly searchText: string;
  readonly onSearch: (text: string) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendListFooter = (props: FriendListFooterProps) => {
  const readText = useWindowTexts();
  const [task, setTask] = createSignal<FriendTaskName>();
  const onlyFriend = () => (props.chosenFriends.length === 1 ? props.chosenFriends[0] : undefined);
  return (
    <footer class={[styles['footer'], styles['tools']]}>
      <PushButton
        label={readText('friendlist.tip.invite')}
        isDisabled={!props.chosenFriends.some(({ isOnline }) => isOnline)}
        onPress={() => setTask('inviting')}
      >
        <ArtIcon name="friend-room-invite" title="Invite" />
      </PushButton>
      <PushButton
        label={readText('friendlist.tip.home')}
        isDisabled={onlyFriend() === undefined}
        onPress={() => props.onOpenProfile(onlyFriend()?.id ?? 0)}
      >
        <ArtIcon name="friend-open-homepage" title="Home" />
      </PushButton>
      <Show when={!isPhone()}>
        <FriendFilter text={props.searchText} onSearch={props.onSearch} />
      </Show>
      <PushButton
        label={readText('friendlist.tip.remove')}
        isDisabled={props.chosenFriends.length === 0}
        onPress={() => setTask('removing')}
      >
        <ArtIcon name="friend-remove-friend" title="Remove" />
      </PushButton>
      <FriendTask {...props} task={task()} onClose={() => setTask(undefined)} />
    </footer>
  );
};
