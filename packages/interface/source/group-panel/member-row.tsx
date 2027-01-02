import type { GroupMember } from '@volt/world';
import { Show } from 'solid-js';
import faceStyles from '../player-face/cropped-face.module.css';
import { PlayerFace } from '../player-face/player-face.tsx';
import { createRemoval } from '../group-membership/create-removal.ts';
import { RemovalQuestion } from './removal-question.tsx';
import type { OpenGroupProps } from './open-group-props.ts';
import styles from './member-browser.module.css';
import { MemberActions } from './member-buttons.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface MemberRowProps extends OpenGroupProps {
  readonly member: GroupMember;
}

export const MemberRow = (props: MemberRowProps) => {
  const readText = useWindowTexts();
  const question = createRemoval(
    props.controls.groups,
    () => props.details.id,
    () => props.member.accountId,
  );
  return (
    <li class={styles['row']}>
      <button
        class={styles['player']}
        type="button"
        title={readText('group.members.showinfo')}
        aria-label={`Profile of ${props.member.name}`}
        onClick={() => props.controls.profile.commands.open(props.member.accountId)}
      >
        <span class={[styles['face'], faceStyles['cropped']]}>
          <Show when={props.member.figure}>{(figure) => <PlayerFace figure={figure()} />}</Show>
        </span>
        <b class={styles['name']}>{props.member.name}</b>
      </button>
      <MemberActions
        member={props.member}
        details={props.details}
        controls={props.controls}
        onAskRemoval={question.ask}
      />
      <RemovalQuestion name={props.member.name} question={question} />
    </li>
  );
};
