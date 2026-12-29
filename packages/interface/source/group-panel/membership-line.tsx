import type { GroupDetails, GroupRole } from '@volt/world';
import { Show } from 'solid-js';
import styles from './membership-line.module.css';

interface MembershipLineProps {
  readonly details: GroupDetails;
  readonly onChangeFavourite: (isFavourite: boolean) => void;
  readonly onLeave: () => void;
  readonly onDelete: () => void;
}

const ROLE_TEXTS: Readonly<Record<GroupRole, string>> = {
  none: 'You are not a member of this group',
  requested: 'Membership requested',
  invited: 'You are invited to this group',
  member: 'You are a member of this group',
  administrator: 'You are an administrator of this group',
  owner: 'You are the owner of this group',
};

const MEMBER_ROLES: ReadonlySet<GroupRole> = new Set(['member', 'administrator', 'owner']);

export const MembershipLine = (props: MembershipLineProps) => {
  const isOwner = () => props.details.role === 'owner';
  return (
    <>
      <span class={styles['role']}>{ROLE_TEXTS[props.details.role]}</span>
      <Show when={MEMBER_ROLES.has(props.details.role)}>
        <button
          class={styles['favourite']}
          type="button"
          onClick={() => props.onChangeFavourite(!props.details.isFavourite)}
        >
          {props.details.isFavourite ? 'Remove favourite' : 'Make favourite'}
        </button>
        <button
          class={styles['departure']}
          type="button"
          onClick={() => (isOwner() ? props.onDelete() : props.onLeave())}
        >
          {isOwner() ? 'Delete Group' : 'Leave Group'}
        </button>
      </Show>
    </>
  );
};
