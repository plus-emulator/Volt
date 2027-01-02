import type { Friend } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { isUprightPhone } from '../is-phone.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendFilter } from './friend-filter.tsx';
import styles from './friend-list-footer.module.css';
import { FriendTask, type FriendTaskName, type StartedTask } from './friend-task.tsx';
import { hasInvitedLately } from './invitation-pause.ts';

interface FriendListFooterProps {
  readonly controls: Pick<FriendsControls, 'commands'>;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly chosenFriends: readonly Friend[];
  readonly searchText: string;
  readonly onSearch: (text: string) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const FriendListFooter = (props: FriendListFooterProps) => {
  const readText = useWindowTexts();
  const [footer, setFooter] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [task, setTask] = createSignal<StartedTask>();
  const onlyFriend = () => (props.chosenFriends.length === 1 ? props.chosenFriends[0] : undefined);
  const start = (name: FriendTaskName): void => {
    const list = footer()?.closest('section')?.getBoundingClientRect();
    if (!list) return;
    setTask({
      name,
      friendIds: props.chosenFriends.map(({ id }) => id),
      place: { middleX: list.x + list.width / 2, middleY: list.y + list.height / 2 },
    });
  };
  return (
    <footer ref={setFooter} class={[styles['footer'], styles['tools']]} data-part="tray">
      <PushButton
        label={readText('friendlist.tip.invite')}
        isDisabled={!props.chosenFriends.some(({ isOnline }) => isOnline)}
        onPress={() => start(hasInvitedLately() ? 'waiting' : 'inviting')}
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
      <Show when={!isUprightPhone()}>
        <FriendFilter text={props.searchText} onSearch={props.onSearch} />
      </Show>
      <PushButton
        label={readText('friendlist.tip.remove')}
        isDisabled={props.chosenFriends.length === 0}
        onPress={() => start('removing')}
      >
        <ArtIcon name="friend-remove-friend" title="Remove" />
      </PushButton>
      <FriendTask {...props} task={task()} onClose={() => setTask(undefined)} />
    </footer>
  );
};
