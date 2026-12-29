import type { ListedGroup } from '@volt/world';
import { Show } from 'solid-js';
import { countMembers } from '../count-members.ts';
import type { GroupControls } from '../group-controls.ts';
import { GroupLink } from '../group-link/group-link.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './groups-panel.module.css';

interface GroupRowProps {
  readonly group: ListedGroup;
  readonly controls: GroupControls;
}

const describeGroup = ({ inviterName, memberCount }: ListedGroup): string =>
  inviterName === '' ? countMembers(memberCount) : `${countMembers(memberCount)}, invited by ${inviterName}`;

export const GroupRow = (props: GroupRowProps) => (
  <li class={styles['card']}>
    <GroupLink group={props.group} note={describeGroup(props.group)} controls={props.controls} />
    <Show when={props.group.description}>{(description) => <p class={styles['description']}>{description()}</p>}</Show>
    <Show when={props.group.invitationId > 0}>
      <div class={styles['buttons']}>
        <PushButton
          isMainAction
          onPress={() => props.controls.members.answerInvitation(props.group.invitationId, true)}
        >
          Accept
        </PushButton>
        <PushButton onPress={() => props.controls.members.answerInvitation(props.group.invitationId, false)}>
          Decline
        </PushButton>
      </div>
    </Show>
  </li>
);
