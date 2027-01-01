import type { GroupMember } from '@volt/world';
import { Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { followSource } from '../follow-source.ts';
import faceStyles from '../player-face/cropped-face.module.css';
import { PlayerFace } from '../player-face/player-face.tsx';
import { canDismissMember } from './find-member-task.ts';
import type { OpenGroupProps } from './group-panel-props.ts';
import styles from './member-browser.module.css';
import { MemberActions } from './member-buttons.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface MemberRowProps extends OpenGroupProps {
  readonly member: GroupMember;
  readonly onOpenProfile: (accountId: number) => void;
}

export const MemberRow = (props: MemberRowProps) => {
  const readText = useWindowTexts();
  const removal = followSource(props.controls.openGroup, ({ findRemoval }) =>
    findRemoval(props.details.id, props.member.accountId),
  );
  const dismissal = () => (canDismissMember(props.details.role, props.member.role) ? removal() : undefined);
  return (
    <li class={styles['row']}>
      <button
        class={styles['player']}
        type="button"
        title={readText('group.members.showinfo')}
        aria-label={`Profile of ${props.member.name}`}
        onClick={() => props.onOpenProfile(props.member.accountId)}
      >
        <span class={[styles['face'], faceStyles['cropped']]}>
          <Show when={props.member.figure}>{(figure) => <PlayerFace figure={figure()} />}</Show>
        </span>
        <b class={styles['name']}>{props.member.name}</b>
      </button>
      <MemberActions member={props.member} details={props.details} controls={props.controls} />
      <Show when={dismissal()}>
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
