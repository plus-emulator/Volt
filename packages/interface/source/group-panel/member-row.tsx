import type { GroupMember } from '@volt/world';
import { Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import type { TextReader } from '../window-texts.tsx';
import styles from './member-browser.module.css';
import { MemberActions } from './member-buttons.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface MemberRowProps extends GroupPanelProps {
  readonly member: GroupMember;
  readonly word: TextReader;
}

export const MemberRow = (props: MemberRowProps) => {
  const readText = useWindowTexts();
  const removal = followSource(props.controls.openGroup, (openGroup) =>
    openGroup.removal?.accountId === props.member.accountId ? openGroup.removal : undefined,
  );
  return (
    <li class={styles['row']}>
      <button
        class={styles['player']}
        type="button"
        title={props.word('group.members.showinfo')}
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
          <ConfirmationCard
            question={readText('group.kickconfirm.title')}
            consequence={
              asked().furnitureCount > 0
                ? readText('group.kickconfirm.desc', { user: props.member.name, amount: asked().furnitureCount })
                : readText('group.kickconfirm_nofurni.desc', { user: props.member.name })
            }
            confirmTitle={readText('generic.ok')}
            onConfirm={() => props.controls.members.remove(props.details.id, props.member.accountId)}
            onClose={props.controls.openGroup.forgetRemoval}
          />
        )}
      </Show>
    </li>
  );
};
