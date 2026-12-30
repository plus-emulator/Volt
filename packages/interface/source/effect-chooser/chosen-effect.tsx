import type { OwnedEffect } from '@volt/world';
import { Match, Switch } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { describeDuration } from '../describe-duration.ts';
import type { EffectControls } from '../effect-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import styles from './effect-chooser.module.css';

interface ChosenEffectProps {
  readonly effect: OwnedEffect;
  readonly title: string;
  readonly iconUrl: string;
  readonly isWorn: boolean;
  readonly commands: EffectControls['commands'];
}

const describeRest = ({ isPermanent, seconds, unusedCount }: OwnedEffect): string =>
  isPermanent
    ? 'Never runs out'
    : `This effect is not yet activated. One item last for ${describeDuration(seconds / SECONDS_PER_MINUTE)}, once activated. You have ${unusedCount} pieces of these.`;

export const ChosenEffect = (props: ChosenEffectProps) => {
  const isStarted = () => props.effect.endsAt !== undefined;
  const secondsLeft = createCountdown(() => {
    const { endsAt, isPermanent } = props.effect;
    return isPermanent || endsAt === undefined ? undefined : endsAt - Date.now() + performance.now();
  });
  const isOver = () => isStarted() && !props.effect.isPermanent && secondsLeft() === 0;
  const describeTime = (): string => {
    if (isOver()) return 'Has run out';
    const { isPermanent, seconds, unusedCount } = props.effect;
    if (!isStarted() || isPermanent) return describeRest(props.effect);
    const [left, whole] = [secondsLeft(), seconds].map((time) => describeDuration(time / SECONDS_PER_MINUTE));
    return `This effect is activated. Time left ${left}/${whole}. You have ${unusedCount} of these.`;
  };
  return (
    <div class={styles['chosen']}>
      <img class={styles['picture']} src={props.iconUrl} alt={props.title} decoding="async" />
      <span class={styles['words']}>{describeTime()}</span>
      <Switch>
        <Match when={!isStarted()}>
          <PushButton onPress={() => props.commands.start(props.effect.id)}>Activate</PushButton>
        </Match>
        <Match when={props.isWorn}>
          <PushButton onPress={props.commands.takeOff}>Take off</PushButton>
        </Match>
        <Match when={!isOver()}>
          <PushButton onPress={() => props.commands.wear(props.effect.id)}>Wear</PushButton>
        </Match>
      </Switch>
    </div>
  );
};
