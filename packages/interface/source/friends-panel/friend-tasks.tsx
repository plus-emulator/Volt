import { Match, Switch } from 'solid-js';
import type { FriendsControls } from '../friends-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './friend-actions.module.css';
import { InvitationForm } from './invitation-form.tsx';
import { RemovalForm } from './removal-form.tsx';

export type FriendTask = 'inviting' | 'removing';

interface FriendTasksProps {
  readonly controls: Pick<FriendsControls, 'invite' | 'remove'>;
  readonly task: FriendTask | undefined;
  readonly chosenIds: ReadonlySet<number>;
  readonly onChangeTask: (task: FriendTask | undefined) => void;
}

export const FriendTasks = (props: FriendTasksProps) => {
  const stop = (): void => props.onChangeTask(undefined);
  const invite = (text: string): void => {
    props.controls.invite([...props.chosenIds], text);
    stop();
  };
  const remove = (): void => {
    props.controls.remove([...props.chosenIds]);
    stop();
  };
  return (
    <Switch
      fallback={
        <div class={styles['actions']}>
          <PushButton onPress={() => props.onChangeTask('inviting')}>Invite friends</PushButton>
          <PushButton onPress={() => props.onChangeTask('removing')}>Remove friends</PushButton>
        </div>
      }
    >
      <Match when={props.task === 'inviting'}>
        <InvitationForm chosenCount={props.chosenIds.size} onSend={invite} onStop={stop} />
      </Match>
      <Match when={props.task === 'removing'}>
        <RemovalForm chosenCount={props.chosenIds.size} onRemove={remove} onStop={stop} />
      </Match>
    </Switch>
  );
};
