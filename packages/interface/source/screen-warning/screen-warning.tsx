import { waitForReading } from '../countdown-button/countdown-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { readPlainText } from '../read-plain-text.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';

interface ScreenWarningProps {
  readonly onUnderstand: () => void;
}

export const ScreenWarning = (props: ScreenWarningProps) => {
  const readText = useWindowTexts();
  const secondsLeft = waitForReading();
  return (
    <ModalCard
      title={readText('wired.ui.safety.title')}
      look="news"
      frame="red"
      rules={{ isKeptInside: true }}
      text={`${readPlainText(readText('wired.ui.safety.message'))}\n\n${readText('wired.ui.safety.session')}`}
      isLocked={secondsLeft() > 0}
      onClose={props.onUnderstand}
    >
      {(close) => (
        <PushButton isMainAction isDisabled={secondsLeft() > 0} onPress={close}>
          {secondsLeft() > 0
            ? readText('wired.ui.safety.countdown', { seconds: secondsLeft() })
            : readText('wired.ui.safety.acknowledge')}
        </PushButton>
      )}
    </ModalCard>
  );
};
