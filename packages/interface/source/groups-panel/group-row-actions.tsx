import type { ListedGroup } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './groups-panel.module.css';

interface GroupRowActionsProps {
  readonly group: ListedGroup;
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
}

export const GroupRowActions = (props: GroupRowActionsProps) => {
  const readText = useWindowTexts();
  const isInvitation = () => props.group.invitationId > 0;
  const isAnswered = followSource(props.controls.invitations, ({ isAnswered: isDone }) =>
    isDone(props.group.invitationId),
  );
  const answer = (isAccepted: boolean): void =>
    props.controls.members.answerInvitation(props.group.invitationId, isAccepted);
  return (
    <Show
      when={isInvitation()}
      fallback={
        <Show when={props.group.roomId > 0}>
          <span class={styles['homeRoom']}>
            <LinkButton onPress={() => props.onEnterRoom(props.group.roomId)}>
              {readText('groups.home_room')}
            </LinkButton>
          </span>
        </Show>
      }
    >
      <span class={styles['answers']}>
        <PushButton isDisabled={isAnswered()} onPress={() => answer(true)}>
          {readText('groups.invitation.accept')}
        </PushButton>
        <PushButton isDisabled={isAnswered()} onPress={() => answer(false)}>
          {readText('groups.invitation.reject')}
        </PushButton>
      </span>
    </Show>
  );
};
