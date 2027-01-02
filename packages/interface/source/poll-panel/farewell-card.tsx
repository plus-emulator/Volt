import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface FarewellCardProps {
  readonly farewell: string;
  readonly onClose: () => void;
}

export const FarewellCard = (props: FarewellCardProps) => {
  const readText = useWindowTexts();
  return (
    <PlainAlert
      title={readText('poll_thanks_title')}
      text={props.farewell || readText('poll.default.thanks')}
      onClose={props.onClose}
    />
  );
};
