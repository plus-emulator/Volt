import { CountdownButton, waitForReading } from '../countdown-button/countdown-button.tsx';
import { DialogCard } from '../dialog-card/dialog-card.tsx';

interface ScreenWarningProps {
  readonly onUnderstand: () => void;
}

const WARNING = `Players built the windows of this room. They wrote the text and decide what each button does, so beware of scammers.

You see this once per visit to the hotel. You can turn it off in the settings.`;

export const ScreenWarning = (props: ScreenWarningProps) => {
  const secondsLeft = waitForReading();
  return (
    <DialogCard
      title="Room safety"
      look="news"
      text={WARNING}
      isLocked={secondsLeft() > 0}
      onClose={props.onUnderstand}
    >
      {(close) => <CountdownButton title="I understand" secondsLeft={secondsLeft()} onPress={close} />}
    </DialogCard>
  );
};
