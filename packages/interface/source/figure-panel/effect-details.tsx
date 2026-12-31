import type { OwnedEffect } from '@volt/world';
import { Show } from 'solid-js';
import { createEffectClock } from '../effect-clock.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './effect-browser.module.css';

const TIME_LEFT_KEYS = {
  days: 'avatareditor.effects.active.daysleft',
  time: 'avatareditor.effects.active.timeleft',
} as const;

interface EffectDetailsProps {
  readonly effect: OwnedEffect;
  readonly title: string;
}

export const EffectDetails = (props: EffectDetailsProps) => {
  const readText = useWindowTexts();
  const clock = createEffectClock(() => props.effect);
  return (
    <div class={styles['details']}>
      <strong class={styles['name']}>{props.title}</strong>
      <Show when={props.effect.endsAt !== undefined || props.effect.isPermanent}>
        <span class={styles['time']} style={{ '--share': clock.share() }}>
          {clock.describe(readText, TIME_LEFT_KEYS)}
        </span>
      </Show>
    </div>
  );
};
