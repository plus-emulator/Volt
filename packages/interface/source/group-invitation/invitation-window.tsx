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
import { useWindowTexts, useWording } from '../window-texts.tsx';
import styles from './invitation-window.module.css';
import { QuietChoice } from './quiet-choice.tsx';

interface InvitationWindowProps {
  readonly invitation: RoomGroupInvitation;
  readonly controls: GroupControls;
}

const INVITATION_RULES: WindowRules = { size: [450, 'auto'], place: 'center', margins: [36, 3, 3] };

const InvitedGroup = (props: Pick<InvitationWindowProps, 'invitation'>) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['group']}>
      <span class={styles['badge']}>
        <GroupBadgeImage code={props.invitation.badge} />
      </span>
      <div class={styles['words']}>
        <span>{readText('groups.invitation.question')}</span>
        <strong class={styles['name']}>{props.invitation.groupName}</strong>
        <span class={styles['description']}>{props.invitation.description}</span>
      </div>
    </div>
  );
};

export const InvitationWindow = (props: InvitationWindowProps) => {
  loadPanelArt('groups');
  const readText = useWindowTexts();
  const write = useWording();
  const { invitations, members } = props.controls;
  const isAnswered = followSource(invitations, (source) => source.isAnswered(props.invitation.id));
  const refusal = followSource(invitations, (source) => source.refusal);
  const answer = (isAccepted: boolean): void => members.answerInvitation(props.invitation.id, isAccepted);
  return (
    <Panel
      title={readText('groups.invitation.title')}
      frame="deep-blue"
      rules={INVITATION_RULES}
      onClose={members.postponeInvitation}
    >
      <div class={styles['invitation']}>
        <InvitedGroup invitation={props.invitation} />
        <Show when={refusal()}>
          {(reason) => <p class={styles['refusal']}>{write(nameReason(`groups.result.${reason()}`))}</p>}
        </Show>
        <div class={styles['answers']}>
          <PushButton isMainAction isDisabled={isAnswered()} onPress={() => answer(true)}>
            {readText('groups.invitation.accept')}
          </PushButton>
          <PushButton isDisabled={isAnswered()} onPress={() => answer(false)}>
            {readText('groups.invitation.reject')}
          </PushButton>
          <PushButton onPress={members.postponeInvitation}>{readText('groups.invitation.later')}</PushButton>
        </div>
        <QuietChoice onChoose={members.quietInvitations} />
      </div>
    </Panel>
  );
};
