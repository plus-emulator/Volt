import type { PastSpeech } from '@volt/world';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import type { ModerationControls } from '../moderation-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface IgnoreQuestionProps {
  readonly speaker: PastSpeech['speaker'];
  readonly onIgnore: ModerationControls['ignore'];
  readonly onClose: () => void;
}

export const IgnoreQuestion = (props: IgnoreQuestionProps) => {
  const readText = useWindowTexts();
  return (
    <ConfirmationCard
      question={readText('chat.ignore_user.confirm.title')}
      consequence={readText('chat.ignore_user.confirm.info', { username: props.speaker.name })}
      confirmTitle={readText('generic.ok')}
      onConfirm={() => props.onIgnore(props.speaker.accountId)}
      onClose={props.onClose}
    />
  );
};
