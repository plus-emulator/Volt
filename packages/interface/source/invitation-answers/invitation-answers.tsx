import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface InvitationAnswersProps {
  readonly invitationId: number;
  readonly isMainAction?: boolean;
  readonly controls: Pick<GroupControls, 'invitations' | 'members'>;
}

export const InvitationAnswers = (props: InvitationAnswersProps) => {
  const readText = useWindowTexts();
  const { invitations, members } = props.controls;
  const isAnswered = followSource(invitations, (source) => source.isAnswered(props.invitationId));
  const answer = (isAccepted: boolean): void => members.answerInvitation(props.invitationId, isAccepted);
  return (
    <>
      <PushButton isMainAction={props.isMainAction ?? false} isDisabled={isAnswered()} onPress={() => answer(true)}>
        {readText('groups.invitation.accept')}
      </PushButton>
      <PushButton isDisabled={isAnswered()} onPress={() => answer(false)}>
        {readText('groups.invitation.reject')}
      </PushButton>
    </>
  );
};
