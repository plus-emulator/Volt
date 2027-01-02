import type { GroupDetails, GroupRole } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { findMembershipStep } from '../group-membership/membership-step.ts';
import styles from './membership-line.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface MembershipLineProps {
  readonly details: GroupDetails;
  readonly onDepart: () => void;
}

const ROLE_ICONS: Readonly<Partial<Record<GroupRole, string>>> = {
  administrator: 'group-list-administered',
  owner: 'group-list-owned',
};

const ROLE_KEYS: Readonly<Record<GroupRole, WindowTextKey>> = {
  none: 'groups.detail.not_member',
  invited: 'groups.detail.not_member',
  blocked: 'groups.detail.not_member',
  requested: 'group.membershippending',
  member: 'groups.detail.role.member',
  administrator: 'groups.detail.role.admin',
  owner: 'groups.detail.role.owner',
};

export const MembershipLine = (props: MembershipLineProps) => {
  const readText = useWindowTexts();
  const step = () => findMembershipStep(props.details);
  return (
    <>
      <span class={styles['role']}>
        <ArtIcon name={ROLE_ICONS[props.details.role] ?? 'group-list-joined'} title="" />
        {readText(ROLE_KEYS[props.details.role])}
      </span>
      <Show when={step() === 'leave' || step() === 'delete'}>
        <span class={styles['action']} data-owner={step() === 'delete' ? '' : undefined}>
          <LinkButton onPress={props.onDepart}>
            {readText(step() === 'delete' ? 'group.delete' : 'group.leave')}
          </LinkButton>
        </span>
      </Show>
    </>
  );
};
