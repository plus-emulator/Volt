import type { GroupMember } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import type { GroupWord } from '../group-words/group-words.ts';
import styles from './member-browser.module.css';
import { MemberActions } from './member-buttons.tsx';
import { RemovalCard } from './removal-card.tsx';

interface MemberRowProps extends GroupPanelProps {
  readonly member: GroupMember;
  readonly word: GroupWord;
}

export const MemberRow = (props: MemberRowProps) => {
  const removal = followSource(props.controls.openGroup, (openGroup) =>
    openGroup.removal?.accountId === props.member.accountId ? openGroup.removal : undefined,
  );
  return (
    <li class={styles['row']}>
      <button
        class={styles['player']}
        type="button"
        title={props.word('group.members.showinfo', 'Show extended profile')}
        aria-label={`Profile of ${props.member.name}`}
        onClick={() => props.onOpenProfile(props.member.accountId)}
      >
        <span class={styles['face']}>
          <Show when={props.member.figure}>
            {(figure) => <SpeakerFace speaker={{ figure: figure(), kind: 'player' }} />}
          </Show>
        </span>
        <b class={styles['name']}>{props.member.name}</b>
      </button>
      <MemberActions ownRole={props.details.role} {...props} />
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
