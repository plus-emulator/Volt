import type { Friend } from '@volt/world';
import { createSignal, Match, Switch } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './friend-list-footer.module.css';
import { InvitationForm } from './invitation-form.tsx';
import { RemovalForm } from './removal-form.tsx';

interface FriendListFooterProps {
  readonly controls: Pick<FriendsControls, 'invite' | 'remove'>;
  readonly chosenFriends: readonly Friend[];
  readonly hasEveryoneChosen: boolean;
  readonly onChooseEveryone: () => void;
  readonly onSearch: (text: string) => void;
}

export const FriendListFooter = (props: FriendListFooterProps) => {
  const [task, setTask] = createSignal<'inviting' | 'removing'>();
  const [searchText, setSearchText] = createSignal('');
  const invitedFriends = () => props.chosenFriends.filter(({ isOnline }) => isOnline);
  const stop = (): void => {
    setTask(undefined);
  };
  const search = (text: string): void => {
    setSearchText(text);
    props.onSearch(text);
  };
  return (
    <footer class={styles['footer']}>
      <Switch
        fallback={
          <>
            <TextField type="search" label="Search friends" text={searchText()} onInput={search} />
            <div class={styles['buttons']}>
              <PushButton onPress={props.onChooseEveryone}>
                {props.hasEveryoneChosen ? 'Unselect all' : 'Select all'}
              </PushButton>
              <PushButton
                label="Invite friends"
                isDisabled={invitedFriends().length === 0}
                onPress={() => setTask('inviting')}
              >
                Invite
              </PushButton>
              <PushButton
                label="Remove friends"
                isDisabled={props.chosenFriends.length === 0}
                onPress={() => setTask('removing')}
              >
                Remove
              </PushButton>
            </div>
          </>
        }
      >
        <Match when={task() === 'inviting'}>
          <InvitationForm friends={invitedFriends()} onInvite={props.controls.invite} onStop={stop} />
        </Match>
        <Match when={task() === 'removing'}>
          <RemovalForm friends={props.chosenFriends} onRemove={props.controls.remove} onStop={stop} />
        </Match>
      </Switch>
    </footer>
  );
};
