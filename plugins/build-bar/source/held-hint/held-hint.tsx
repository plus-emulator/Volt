import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { BarPanelChoice } from '../bar-panel-choice.ts';
import type { SlotDescriber } from '../slot-describer.ts';
import type { SlotHolder } from '../slot-holder.ts';
import styles from './held-hint.module.css';

interface HeldHintProps {
  readonly hotel: PluginApi;
  readonly holder: SlotHolder;
  readonly panels: BarPanelChoice;
  readonly describe: SlotDescriber;
}

export const HeldHint = (props: HeldHintProps) => {
  const { text } = props.hotel;
  return (
    <Show when={!props.panels.shown() && props.holder.heldSlot()}>
      {(held) => (
        <div class={styles['hint']}>
          <output class={styles['held']}>{text('stop', { name: props.describe(held()).title })}</output>
          <button
            class={styles['options']}
            type="button"
            onClick={() => props.panels.show({ name: 'options', slot: held().slot })}
          >
            {text('options')}
          </button>
        </div>
      )}
    </Show>
  );
};
