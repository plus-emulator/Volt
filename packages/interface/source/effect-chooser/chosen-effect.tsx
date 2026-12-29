import type { OwnedEffect } from '@volt/world';
import { Show } from 'solid-js';
import { describeDuration } from '../describe-duration.ts';
import { describeTimeUntil } from '../describe-time.ts';
import type { EffectControls } from '../effect-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './effect-chooser.module.css';

interface ChosenEffectProps {
  readonly effect: OwnedEffect;
  readonly title: string;
  readonly isWorn: boolean;
  readonly commands: EffectControls['commands'];
}

const SECONDS_PER_MINUTE = 60;

const describeTime = ({ endsAt, isPermanent, seconds }: OwnedEffect): string => {
  if (isPermanent) return 'Never runs out';
  if (endsAt !== undefined) return `Ends ${describeTimeUntil(endsAt)}`;
  return `Lasts ${describeDuration(seconds / SECONDS_PER_MINUTE)} once you start it`;
};

export const ChosenEffect = (props: ChosenEffectProps) => (
  <div class={styles['chosen']}>
    <span>
      <strong>{props.title}</strong>
      <br />
      {describeTime(props.effect)}
    </span>
    <Show
      when={props.effect.endsAt !== undefined}
      fallback={<PushButton onPress={() => props.commands.start(props.effect.id)}>Start</PushButton>}
    >
      <Show
        when={props.isWorn}
        fallback={<PushButton onPress={() => props.commands.wear(props.effect.id)}>Wear</PushButton>}
      >
        <PushButton onPress={props.commands.takeOff}>Take off</PushButton>
      </Show>
    </Show>
  </div>
);
