import type { Accessor } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface CountdownButtonProps {
  readonly title: string;
  readonly secondsLeft: number;
  readonly onPress: () => void;
}

const READING_MILLISECONDS = 5000;

export const waitForReading = (): Accessor<number> => {
  const readyAt = performance.now() + READING_MILLISECONDS;
  return createCountdown(() => readyAt);
};

export const CountdownButton = (props: CountdownButtonProps) => (
  <PushButton isMainAction isDisabled={props.secondsLeft > 0} onPress={props.onPress}>
    {props.secondsLeft > 0 ? `${props.title} (${props.secondsLeft})` : props.title}
  </PushButton>
);
