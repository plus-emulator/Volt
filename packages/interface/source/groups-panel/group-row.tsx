import type { GroupRole, ListedGroup } from '@volt/world';
import { Show } from 'solid-js';
import { countMembers } from '../count-members.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import type { GroupWord } from '../group-words/group-words.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupRowActions } from './group-row-actions.tsx';
import styles from './groups-panel.module.css';

interface GroupRowProps {
  readonly group: ListedGroup;
  readonly controls: GroupControls;
  readonly word: GroupWord;
  readonly onEnterRoom: (roomId: number) => void;
}

const ROLE_TAGS: Readonly<Partial<Record<GroupRole, string>>> = {
  member: 'Member',
  administrator: 'Admin',
  owner: 'Owner',
};

export const GroupRow = (props: GroupRowProps) => {
  const isInvitation = () => props.group.invitationId > 0;
  const tag = () => (isInvitation() ? 'Invited' : ROLE_TAGS[props.group.role]);
  const byline = () =>
    isInvitation()
      ? `By ${props.group.inviterName}`
      : props.group.creationDate
        ? `Created ${props.group.creationDate}`
        : '';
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
        <span class={styles['members']}>{countMembers(props.group.memberCount)}</span>
      </button>
      <Show when={tag()}>{(shown) => <span class={styles['role']}>{shown()}</span>}</Show>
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
          {props.word('groups.details', 'View group')}
        </PushButton>
      </span>
    </li>
  );
};
