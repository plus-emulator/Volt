import type { GroupListName, GroupRole, ListedGroup } from '@volt/world';
import { Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import etchedStyles from '../etched-box/etched-box.module.css';
import type { GroupControls } from '../group-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupRowActions } from './group-row-actions.tsx';
import styles from './groups-panel.module.css';

interface GroupRowProps {
  readonly list: GroupListName;
  readonly group: ListedGroup;
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
}

const ROLE_KEYS: Readonly<Partial<Record<GroupRole, WindowTextKey>>> = {
  invited: 'groups.role.invited',
  member: 'groups.role.1',
  administrator: 'groups.role.2',
  owner: 'groups.role.3',
};

const describeInviter = (readText: TextReader, { inviterId, inviterName }: ListedGroup): string => {
  if (inviterId === 0) return readText('groups.invitation.by_wired');
  return inviterName
    ? readText('groups.invitation.by_user', { name: inviterName })
    : readText('groups.invitation.by_user_unavailable');
};

const Byline = (props: Pick<GroupRowProps, 'group' | 'list'>) => {
  const readText = useWindowTexts();
  return (
    <Show
      when={props.group.invitationId > 0}
      fallback={
        <Show when={props.list === 'newest' && props.group.creationDate}>
          {(date) => <span class={styles['byline']}>{readText('groups.created', { date: date() })}</span>}
        </Show>
      }
    >
      <span
        class={styles['byline']}
        title={
          props.group.inviterName
            ? readText('groups.invitation.by_user.tooltip', { name: props.group.inviterName })
            : undefined
        }
      >
        {describeInviter(readText, props.group)}
      </span>
    </Show>
  );
};

export const GroupRow = (props: GroupRowProps) => {
  const readText = useWindowTexts();
  const isInvitation = () => props.group.invitationId > 0;
  const role = (): GroupRole => (isInvitation() ? 'invited' : props.group.role);
  return (
    <li class={[etchedStyles['box'], styles['row']]}>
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
        <span class={styles['members']}>{readText('groups.members', { count: props.group.memberCount })}</span>
      </button>
      <Show when={ROLE_KEYS[role()]}>
        {(key) => (
          <span class={[etchedStyles['box'], styles['role']]} data-role={role()}>
            {readText(key())}
          </span>
        )}
      </Show>
      <p class={styles['description']}>{props.group.description}</p>
      <GroupRowActions group={props.group} controls={props.controls} onEnterRoom={props.onEnterRoom} />
      <Byline {...props} />
      <span class={styles['details']}>
        <PushButton onPress={() => props.controls.commands.open(props.group.id)}>
          {readText('groups.details')}
        </PushButton>
      </span>
    </li>
  );
};
