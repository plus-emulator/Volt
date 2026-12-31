import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface DucketLimitQuestionProps {
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

export const DucketLimitQuestion = (props: DucketLimitQuestionProps) => {
  const readText = useWindowTexts();
  return (
    <ConfirmationCard
      question={readText('generic.alert.title')}
      consequence={readText('earning.exceeding_limit')}
      confirmTitle={readText('generic.ok')}
      onConfirm={props.onConfirm}
      onClose={props.onClose}
    />
  );
};
