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

const ROLE_ICONS: Readonly<Partial<Record<GroupRole, { readonly name: string; readonly title: string }>>> = {
  administrator: { name: 'group-list-administered', title: 'Administrator' },
  owner: { name: 'group-list-owned', title: 'Group owner' },
};

const MEMBER_ROLES: ReadonlySet<GroupRole> = new Set(['member', 'administrator', 'owner']);

const ROLE_KEYS: Readonly<Partial<Record<GroupRole, WindowTextKey>>> = {
  requested: 'group.membershippending',
  member: 'group.youaremember',
  administrator: 'group.youareadmin',
  owner: 'group.youareowner',
};

export const MembershipLine = (props: MembershipLineProps) => {
  const roleKey = () => ROLE_KEYS[props.details.role];
  const isOwner = () => props.details.role === 'owner';
  return (
    <>
      <span class={styles['role']}>
        <Show when={ROLE_ICONS[props.details.role]}>{(icon) => <ArtIcon name={icon().name} title="" />}</Show>
        <Show when={roleKey()}>{(key) => props.word(key())}</Show>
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
