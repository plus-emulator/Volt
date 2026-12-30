import type { GroupDetails, GroupRole } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import styles from './membership-line.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { TextReader } from '../window-texts.tsx';

interface MembershipLineProps {
  readonly details: GroupDetails;
  readonly word: TextReader;
  readonly onDepart: () => void;
}

const ROLE_ICONS: Readonly<Partial<Record<GroupRole, string>>> = {
  administrator: 'group-list-administered',
  owner: 'group-list-owned',
};

const MEMBER_ROLES: ReadonlySet<GroupRole> = new Set(['member', 'administrator', 'owner']);

const ROLE_KEYS: Readonly<Record<GroupRole, WindowTextKey>> = {
  none: 'groups.detail.not_member',
  invited: 'groups.detail.not_member',
  requested: 'group.membershippending',
  member: 'groups.detail.role.member',
  administrator: 'groups.detail.role.admin',
  owner: 'groups.detail.role.owner',
};

export const MembershipLine = (props: MembershipLineProps) => {
  const isOwner = () => props.details.role === 'owner';
  return (
    <>
      <span class={styles['role']}>
        <ArtIcon name={ROLE_ICONS[props.details.role] ?? 'group-list-joined'} title="" />
        {props.word(ROLE_KEYS[props.details.role])}
      </span>
      <Show when={MEMBER_ROLES.has(props.details.role)}>
        <span class={styles['action']} data-owner={isOwner() ? '' : undefined}>
          <LinkButton onPress={props.onDepart}>
            {isOwner() ? props.word('group.delete') : props.word('group.leave')}
          </LinkButton>
        </span>
      </Show>
    </>
  );
};
