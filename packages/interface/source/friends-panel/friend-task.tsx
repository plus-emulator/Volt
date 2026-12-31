import type { Friend } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import type { FriendsControls } from '../friends-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { InvitationCard } from './invitation-card.tsx';

export type FriendTaskName = 'inviting' | 'removing';

interface FriendTaskProps {
  readonly task: FriendTaskName | undefined;
  readonly controls: Pick<FriendsControls, 'invite' | 'remove'>;
  readonly chosenFriends: readonly Friend[];
  readonly onClose: () => void;
}

const MOST_NAMES = 5;
const MOST_INVITED = 100;

const describeFriends = (friends: readonly Friend[]): string =>
  friends.length > MOST_NAMES ? `${friends.length} friends` : friends.map(({ name }) => name).join(', ');

export const FriendTask = (props: FriendTaskProps) => {
  const readText = useWindowTexts();
  const invitedFriends = () => props.chosenFriends.filter(({ isOnline }) => isOnline).slice(0, MOST_INVITED);
  return (
    <Switch>
      <Match when={props.task === 'inviting'}>
        <InvitationCard friends={invitedFriends()} onInvite={props.controls.invite} onClose={props.onClose} />
      </Match>
      <Match when={props.task === 'removing'}>
        <ConfirmationCard
          frame="blue"
          question={readText('friendlist.removefriendconfirm.title')}
          consequence={readText('friendlist.removefriendconfirm.userlist', {
            user_names: describeFriends(props.chosenFriends),
          })}
          confirmTitle={readText('generic.ok')}
          onConfirm={() => props.controls.remove(props.chosenFriends.map(({ id }) => id))}
          onClose={props.onClose}
        />
      </Match>
    </Switch>
  );
};
