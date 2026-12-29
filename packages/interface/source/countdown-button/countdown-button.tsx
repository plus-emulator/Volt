import { createCountdown } from '../create-countdown.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface CountdownButtonProps {
  readonly title: string;
  readonly onPress: () => void;
}

const READING_MILLISECONDS = 5000;

export const CountdownButton = (props: CountdownButtonProps) => {
  const readyAt = performance.now() + READING_MILLISECONDS;
  const secondsLeft = createCountdown(() => readyAt);
  return (
    <PushButton isMainAction isDisabled={secondsLeft() > 0} onPress={props.onPress}>
      {secondsLeft() > 0 ? `${props.title} (${secondsLeft()})` : props.title}
    </PushButton>
  );
};
