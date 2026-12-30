import type { GroupRole, ListedGroup } from '@volt/world';
import { Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { TextReader } from '../window-texts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupRowActions } from './group-row-actions.tsx';
import styles from './groups-panel.module.css';

interface GroupRowProps {
  readonly group: ListedGroup;
  readonly controls: GroupControls;
  readonly word: TextReader;
  readonly onEnterRoom: (roomId: number) => void;
}

const ROLE_KEYS: Readonly<Partial<Record<GroupRole, WindowTextKey>>> = {
  member: 'groups.role.1',
  administrator: 'groups.role.2',
  owner: 'groups.role.3',
};

export const GroupRow = (props: GroupRowProps) => {
  const isInvitation = () => props.group.invitationId > 0;
  const roleKey = () => (isInvitation() ? 'groups.role.invited' : ROLE_KEYS[props.group.role]);
  const describeInviter = (): string => {
    if (props.group.inviterId === 0) return props.word('groups.invitation.by_wired');
    return props.group.inviterName
      ? props.word('groups.invitation.by_user', { name: props.group.inviterName })
      : props.word('groups.invitation.by_user_unavailable');
  };
  const byline = (): string => {
    if (isInvitation()) return describeInviter();
    return props.group.creationDate ? props.word('groups.created', { date: props.group.creationDate }) : '';
  };
  return (
    <li class={styles['row']}>
      <button
        class={styles['open']}
        type="button"
        aria-label={`Group ${props.group.name}`}
        onClick={() => props.controls.commands.open(props.group.id)}
      >
        <span class={styles['badge']}>
          <GroupBadgeImage code={props.group.badge} />
        </span>
        <b class={styles['name']}>{props.group.name}</b>
        <span class={styles['members']}>{props.word('groups.members', { count: props.group.memberCount })}</span>
      </button>
      <Show when={roleKey()}>{(key) => <span class={styles['role']}>{props.word(key())}</span>}</Show>
      <p class={styles['description']}>{props.group.description}</p>
      <Show when={byline()}>{(text) => <span class={styles['byline']}>{text()}</span>}</Show>
      <GroupRowActions
        group={props.group}
        controls={props.controls}
        word={props.word}
        onEnterRoom={props.onEnterRoom}
      />
      <span class={styles['details']}>
        <PushButton onPress={() => props.controls.commands.open(props.group.id)}>
          {props.word('groups.details')}
        </PushButton>
      </span>
    </li>
  );
};
