import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface StopPollCardProps {
  readonly onStop: () => void;
  readonly onClose: () => void;
}

export const StopPollCard = (props: StopPollCardProps) => {
  const readText = useWindowTexts();
  return (
    <ConfirmationCard
      question={readText('poll_cancel_confirm_title')}
      consequence={`${readText('poll_cancel_confirm_short')}\n${readText('poll_cancel_confirm_long')}`}
      confirmTitle={readText('generic.ok')}
      onConfirm={props.onStop}
      onClose={props.onClose}
    />
  );
};
