import type { RoomGroupInvitation } from '@volt/world';
import { Show } from 'solid-js';
import { nameReason } from '../announcement-list/name-reason.ts';
import { followSource } from '../follow-source.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { type TextReader, useWindowTexts, useWording } from '../window-texts.tsx';
import styles from './invitation-window.module.css';
import { QuietChoice } from './quiet-choice.tsx';

interface InvitationWindowProps {
  readonly invitation: RoomGroupInvitation;
  readonly controls: GroupControls;
}

const INVITATION_RULES: WindowRules = { size: [450, 'auto'], place: 'center', margins: [36, 3, 3] };

const InvitedGroup = (props: Pick<InvitationWindowProps, 'invitation'> & { readonly word: TextReader }) => (
  <div class={styles['group']}>
    <span class={styles['badge']}>
      <GroupBadgeImage code={props.invitation.badge} />
    </span>
    <div class={styles['words']}>
      <span>{props.word('groups.invitation.question')}</span>
      <strong class={styles['name']}>{props.invitation.groupName}</strong>
      <span class={styles['description']}>{props.invitation.description}</span>
    </div>
  </div>
);

export const InvitationWindow = (props: InvitationWindowProps) => {
  loadPanelArt('groups');
  const word = useWindowTexts();
  const write = useWording();
  const { invitations, members } = props.controls;
  const isAnswered = followSource(invitations, (source) => source.isAnswered(props.invitation.id));
  const refusal = followSource(invitations, (source) => source.refusal);
  const answer = (isAccepted: boolean): void => members.answerInvitation(props.invitation.id, isAccepted);
  return (
    <Panel
      title={word('groups.invitation.title')}
      frame="deep-blue"
      rules={INVITATION_RULES}
      onClose={invitations.postpone}
    >
      <div class={styles['invitation']}>
        <InvitedGroup invitation={props.invitation} word={word} />
        <Show when={refusal()}>
          {(reason) => <p class={styles['refusal']}>{write(nameReason(`groups.result.${reason()}`))}</p>}
        </Show>
        <div class={styles['answers']}>
          <PushButton isMainAction isDisabled={isAnswered()} onPress={() => answer(true)}>
            {word('groups.invitation.accept')}
          </PushButton>
          <PushButton isDisabled={isAnswered()} onPress={() => answer(false)}>
            {word('groups.invitation.reject')}
          </PushButton>
          <PushButton onPress={invitations.postpone}>{word('groups.invitation.later')}</PushButton>
        </div>
        <QuietChoice word={word} onChoose={invitations.keepQuiet} />
      </div>
    </Panel>
  );
};
