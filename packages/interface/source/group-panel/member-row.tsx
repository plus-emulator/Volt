import type { GroupMember } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { PlayerSummary } from '../friends-panel/player-summary.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { MemberButtons } from './member-buttons.tsx';
import { ROLE_ICONS } from './membership-line.tsx';
import { RemovalCard } from './removal-card.tsx';

interface MemberRowProps extends GroupPanelProps {
  readonly member: GroupMember;
}

const describeMember = ({ memberSince, role }: GroupMember): string => {
  if (role === 'requested') return 'Membership requested';
  if (role === 'invited') return `Invited on ${memberSince}`;
  return memberSince === '' ? '' : `Since ${memberSince}`;
};

export const MemberRow = (props: MemberRowProps) => {
  const removal = followSource(props.controls.openGroup, (openGroup) =>
    openGroup.removal?.accountId === props.member.accountId ? openGroup.removal : undefined,
  );
  return (
    <li class={styles['row']}>
      <button
        class={styles['player']}
        type="button"
        aria-label={`Profile of ${props.member.name}`}
        onClick={() => props.onOpenProfile(props.member.accountId)}
      >
        <PlayerSummary
          name={props.member.name}
          figure={props.member.figure}
          note={describeMember(props.member)}
          isOnline={true}
          loadPortrait={props.loadPortrait}
        />
      </button>
      <Show when={ROLE_ICONS[props.member.role]}>{(icon) => <ArtIcon name={icon().name} title={icon().title} />}</Show>
      <MemberButtons ownRole={props.details.role} {...props} />
      <Show when={removal()}>
        {(asked) => (
          <RemovalCard
            question={`Remove ${props.member.name} from the Group?`}
            confirmTitle="Remove"
            removal={asked()}
            onClose={props.controls.openGroup.forgetRemoval}
            onConfirm={() => props.controls.members.remove(props.details.id, props.member.accountId)}
          />
        )}
      </Show>
    </li>
  );
};
