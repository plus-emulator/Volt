import type { GroupRole, ListedGroup } from '@volt/world';
import { Show } from 'solid-js';
import { countMembers } from '../count-members.ts';
import type { GroupControls } from '../group-controls.ts';
import { GroupLink } from '../group-link/group-link.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './groups-panel.module.css';

interface GroupRowProps {
  readonly group: ListedGroup;
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
}

const ROLE_TAGS: Readonly<Partial<Record<GroupRole, string>>> = {
  member: 'Member',
  administrator: 'Admin',
  owner: 'Owner',
};

const findTag = ({ invitationId, role }: ListedGroup): string | undefined =>
  invitationId > 0 ? 'Invited' : ROLE_TAGS[role];

export const GroupRow = (props: GroupRowProps) => {
  const isInvitation = () => props.group.invitationId > 0;
  const answer = (isAccepted: boolean): void =>
    props.controls.members.answerInvitation(props.group.invitationId, isAccepted);
  return (
    <li class={styles['card']}>
      <div class={styles['top']}>
        <GroupLink group={props.group} note={countMembers(props.group.memberCount)} controls={props.controls} />
        <Show when={findTag(props.group)}>
          {(tag) => (
            <span class={styles['role']} data-role={isInvitation() ? 'invited' : props.group.role}>
              {tag()}
            </span>
          )}
        </Show>
      </div>
      <Show when={props.group.description}>
        {(description) => <p class={styles['description']}>{description()}</p>}
      </Show>
      <div class={styles['bottom']}>
        <Show when={!isInvitation() && props.group.roomId > 0}>
          <LinkButton onPress={() => props.onEnterRoom(props.group.roomId)}>Go to home room</LinkButton>
        </Show>
        <Show when={props.group.creationDate}>{(date) => <span class={styles['byline']}>Created {date()}</span>}</Show>
        <Show when={isInvitation()}>
          <span class={styles['byline']}>By {props.group.inviterName}</span>
          <PushButton isMainAction onPress={() => answer(true)}>
            Accept
          </PushButton>
          <PushButton onPress={() => answer(false)}>Reject</PushButton>
        </Show>
        <PushButton onPress={() => props.controls.commands.open(props.group.id)}>View group</PushButton>
      </div>
    </li>
  );
};
