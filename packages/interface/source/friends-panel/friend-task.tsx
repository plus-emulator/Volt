import type { Friend } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { QuestionPlace } from './friend-question.tsx';
import { InvitationQuestion } from './invitation-question.tsx';
import { RemovalQuestion } from './removal-question.tsx';

export type FriendTaskName = 'inviting' | 'removing' | 'waiting';

export interface StartedTask {
  readonly name: FriendTaskName;
  readonly friendIds: readonly number[];
  readonly place: QuestionPlace;
}

interface FriendTaskProps {
  readonly task: StartedTask | undefined;
  readonly controls: Pick<FriendsControls, 'invite' | 'remove'>;
  readonly friendsById: ReadonlyMap<number, Friend>;
  readonly onClose: () => void;
}

const MOST_INVITED = 100;

export const FriendTask = (props: FriendTaskProps) => {
  const readText = useWindowTexts();
  const started = (name: FriendTaskName) => (props.task?.name === name ? props.task : undefined);
  const listFriends = ({ friendIds }: StartedTask): readonly Friend[] =>
    friendIds.flatMap((friendId) => props.friendsById.get(friendId) ?? []);
  const listInvited = (task: StartedTask): readonly Friend[] =>
    listFriends(task)
      .filter(({ isOnline }) => isOnline)
      .slice(0, MOST_INVITED);
  return (
    <Switch>
      <Match when={started('inviting')}>
        {(task) => (
          <InvitationQuestion
            friends={listInvited(task())}
            place={task().place}
            onInvite={props.controls.invite}
            onClose={props.onClose}
          />
        )}
      </Match>
      <Match when={started('removing')}>
        {(task) => (
          <RemovalQuestion
            friends={listFriends(task())}
            place={task().place}
            onRemove={props.controls.remove}
            onClose={props.onClose}
          />
        )}
      </Match>
      <Match when={started('waiting')}>
        <PlainAlert
          title={readText('friendlist.invite.frequentalert.title')}
          text={readText('friendlist.invite.frequentalert.text')}
          onClose={props.onClose}
        />
      </Match>
    </Switch>
  );
};
