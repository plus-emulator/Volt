import { createCountdown } from '../create-countdown.ts';
import { UnitClock } from '../unit-clock/unit-clock.tsx';

export const Countdown = (props: { readonly endsAt: number }) => {
  const secondsLeft = createCountdown(() => props.endsAt);
  return <UnitClock seconds={secondsLeft()} />;
};
