import type { Friend } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { isPhone } from '../is-phone.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { FriendFilter } from './friend-filter.tsx';
import styles from './friend-list-footer.module.css';
import { InvitationCard } from './invitation-card.tsx';

interface FriendListFooterProps {
  readonly controls: Pick<FriendsControls, 'invite' | 'remove'>;
  readonly chosenFriends: readonly Friend[];
  readonly searchText: string;
  readonly onSearch: (text: string) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

const MOST_NAMES = 5;

const describeFriends = (friends: readonly Friend[]): string =>
  friends.length > MOST_NAMES ? `${friends.length} friends` : friends.map(({ name }) => name).join(', ');

export const FriendListFooter = (props: FriendListFooterProps) => {
  const [task, setTask] = createSignal<'inviting' | 'removing'>();
  const invitedFriends = () => props.chosenFriends.filter(({ isOnline }) => isOnline);
  const onlyFriend = () => (props.chosenFriends.length === 1 ? props.chosenFriends[0] : undefined);
  const stop = (): void => setTask(undefined);
  return (
    <footer class={styles['footer']}>
      <PushButton label="Invite friends" isDisabled={invitedFriends().length === 0} onPress={() => setTask('inviting')}>
        <ArtIcon name="friend-room-invite" title="Invite" />
      </PushButton>
      <PushButton
        label="Home page"
        isDisabled={onlyFriend() === undefined}
        onPress={() => props.onOpenProfile(onlyFriend()?.id ?? 0)}
      >
        <ArtIcon name="friend-open-homepage" title="Home" />
      </PushButton>
      <Show when={!isPhone()}>
        <FriendFilter text={props.searchText} onSearch={props.onSearch} />
      </Show>
      <PushButton
        label="Remove friend"
        isDisabled={props.chosenFriends.length === 0}
        onPress={() => setTask('removing')}
      >
        <ArtIcon name="friend-remove-friend" title="Remove" />
      </PushButton>
      <Switch>
        <Match when={task() === 'inviting'}>
          <InvitationCard friends={invitedFriends()} onInvite={props.controls.invite} onClose={stop} />
        </Match>
        <Match when={task() === 'removing'}>
          <ConfirmationCard
            question="Confirm remove"
            frame="blue"
            consequence={`Remove friends: ${describeFriends(props.chosenFriends)}?`}
            confirmTitle="OK"
            onConfirm={() => props.controls.remove(props.chosenFriends.map(({ id }) => id))}
            onClose={stop}
          />
        </Match>
      </Switch>
    </footer>
  );
};
