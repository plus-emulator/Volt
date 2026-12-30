import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface FarewellCardProps {
  readonly farewell: string;
  readonly onClose: () => void;
}

export const FarewellCard = (props: FarewellCardProps) => {
  const readText = useWindowTexts();
  return (
    <ModalCard
      title={readText('poll_thanks_title')}
      text={props.farewell || readText('poll.default.thanks')}
      onClose={props.onClose}
    >
      {(close) => <PushButton onPress={close}>{readText('generic.ok')}</PushButton>}
    </ModalCard>
  );
};
