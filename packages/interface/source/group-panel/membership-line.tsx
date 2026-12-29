import type { GroupDetails, GroupRole } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import styles from './membership-line.module.css';

interface MembershipLineProps {
  readonly details: GroupDetails;
  readonly onChangeFavourite: (isFavourite: boolean) => void;
  readonly onLeave: () => void;
  readonly onDelete: () => void;
}

export const ROLE_TEXTS: Readonly<Record<GroupRole, string>> = {
  none: 'You are not a member of this Group',
  requested: 'Membership requested',
  invited: 'You are invited to this Group',
  member: 'You are a member of this Group',
  administrator: 'You are an administrator of this Group',
  owner: 'You are the owner of this Group',
};

export const ROLE_ICONS: Readonly<Partial<Record<GroupRole, { readonly name: string; readonly title: string }>>> = {
  administrator: { name: 'group-list-administered', title: 'Administrator' },
  owner: { name: 'group-list-owned', title: 'Group owner' },
};

const MEMBER_ROLES: ReadonlySet<GroupRole> = new Set(['member', 'administrator', 'owner']);

export const MembershipLine = (props: MembershipLineProps) => {
  const isOwner = () => props.details.role === 'owner';
  return (
    <>
      <span class={styles['role']}>
        <Show when={ROLE_ICONS[props.details.role]}>{(icon) => <ArtIcon name={icon().name} title="" />}</Show>
        {ROLE_TEXTS[props.details.role]}
      </span>
      <Show when={MEMBER_ROLES.has(props.details.role)}>
        <LinkButton onPress={() => props.onChangeFavourite(!props.details.isFavourite)}>
          {props.details.isFavourite ? 'Remove favourite' : 'Make favourite'}
        </LinkButton>
        <LinkButton isAlarming onPress={() => (isOwner() ? props.onDelete() : props.onLeave())}>
          {isOwner() ? 'Delete Group' : 'Leave Group'}
        </LinkButton>
      </Show>
    </>
  );
};
