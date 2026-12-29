import type { OwnedEffect } from '@volt/world';
import { For, Show } from 'solid-js';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { Well } from '../well/well.tsx';
import styles from './effect-chooser.module.css';

interface EffectListProps {
  readonly title: string;
  readonly effects: readonly OwnedEffect[];
  readonly chosenId: number | undefined;
  readonly countEffect: (effect: OwnedEffect) => number;
  readonly nameEffect: (effectId: number) => string;
  readonly locateIcon: (effectId: number) => string;
  readonly onChoose: (effectId: number) => void;
}

export const EffectList = (props: EffectListProps) => (
  <section class={styles['list']} aria-label={props.title}>
    <h3 class={styles['title']}>{props.title}</h3>
    <Well>
      <div class={styles['effects']}>
        <For each={props.effects} keyed={({ id }) => id}>
          {(effect) => (
            <IconCell
              title={props.nameEffect(effect().id)}
              label={props.nameEffect(effect().id)}
              iconUrl={props.locateIcon(effect().id)}
              isSelected={effect().id === props.chosenId}
              onSelect={() => props.onChoose(effect().id)}
            >
              <Show when={props.countEffect(effect()) > 1}>
                <span class={styles['count']}>{props.countEffect(effect())}</span>
              </Show>
            </IconCell>
          )}
        </For>
      </div>
    </Well>
  </section>
);
