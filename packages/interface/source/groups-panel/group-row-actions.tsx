import type { ListedGroup } from '@volt/world';
import { Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { InvitationAnswers } from '../invitation-answers/invitation-answers.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import styles from './groups-panel.module.css';

interface GroupRowActionsProps {
  readonly group: ListedGroup;
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
}

export const GroupRowActions = (props: GroupRowActionsProps) => {
  const readText = useWindowTexts();
  const isInvitation = () => props.group.invitationId > 0;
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
        <InvitationAnswers invitationId={props.group.invitationId} controls={props.controls} />
      </span>
    </Show>
  );
};
