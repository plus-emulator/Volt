import type { Cinematic, ScreenEffect } from '@volt/world';
import { createEffect, createSignal, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import styles from './screen-effects.module.css';

const LONGEST_TIMER = 2 ** 31 - 1;

const EffectLayer = (props: { readonly effect: ScreenEffect }) => {
  const [isOver, setIsOver] = createSignal(false);
  createEffect(
    () => props.effect.endsAt,
    (endsAt) => {
      setIsOver(false);
      const timer = setTimeout(() => setIsOver(true), Math.min(endsAt - performance.now(), LONGEST_TIMER));
      return () => clearTimeout(timer);
    },
  );
  const milliseconds = (): number => Math.min(props.effect.endsAt - props.effect.startedAt, LONGEST_TIMER);
  return (
    <Show when={!isOver()}>
      <div
        class={[styles['layer'], props.effect.name === 'blur' && styles['blurring']]}
        style={{ '--strength': props.effect.strength.to, '--fade': `${props.effect.strength.milliseconds}ms` }}
      >
        <For each={[props.effect.startedAt]}>
          {() => <div class={styles[props.effect.name]} style={{ '--duration': `${milliseconds()}ms` }} />}
        </For>
      </div>
    </Show>
  );
};

export const ScreenEffects = (props: { readonly cinematic: Cinematic }) => {
  const effects = followSource(props.cinematic, (source) => source.effects);
  return (
    <For each={effects().filter(({ name }) => name !== 'dizziness')} keyed={({ name }) => name}>
      {(effect) => <EffectLayer effect={effect()} />}
    </For>
  );
};
