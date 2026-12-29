import { CountdownButton } from '../countdown-button/countdown-button.tsx';
import { DialogCard } from '../dialog-card/dialog-card.tsx';

interface ScreenWarningProps {
  readonly onUnderstand: () => void;
}

const WARNING = `Players built the windows of this room. They wrote the text and decide what each button does, so beware of scammers.

You see this once per visit to the hotel. You can turn it off in the settings.`;

export const ScreenWarning = (props: ScreenWarningProps) => (
  <DialogCard title="Room safety" text={WARNING} onClose={props.onUnderstand}>
    {(close) => <CountdownButton title="I understand" onPress={close} />}
  </DialogCard>
);
