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

const describeRest = ({ isPermanent, seconds }: OwnedEffect): string =>
  isPermanent ? 'Never runs out' : `Lasts ${describeDuration(seconds / SECONDS_PER_MINUTE)} once you start it`;

export const ChosenEffect = (props: ChosenEffectProps) => {
  const isStarted = () => props.effect.endsAt !== undefined;
  const secondsLeft = createCountdown(() => {
    const { endsAt, isPermanent } = props.effect;
    return isPermanent || endsAt === undefined ? undefined : endsAt - Date.now() + performance.now();
  });
  const isOver = () => isStarted() && !props.effect.isPermanent && secondsLeft() === 0;
  const describeTime = (): string => {
    if (isOver()) return 'Has run out';
    return isStarted() && !props.effect.isPermanent
      ? `${describeDuration(secondsLeft() / SECONDS_PER_MINUTE)} left`
      : describeRest(props.effect);
  };
  return (
    <div class={styles['chosen']}>
      <img class={styles['picture']} src={props.iconUrl} alt="" decoding="async" />
      <span class={styles['words']}>
        <strong>{props.title}</strong>
        <br />
        {describeTime()}
      </span>
      <Switch>
        <Match when={!isStarted()}>
          <PushButton onPress={() => props.commands.start(props.effect.id)}>Start</PushButton>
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
