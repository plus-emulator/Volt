import { type ExchangePart, type ExchangeRule, MOST_PARTS } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { ExchangePartCell } from './exchange-part-cell.tsx';
import styles from './exchange-parts.module.css';

export interface RuleEditing {
  readonly addTitle: string;
  readonly onAdd: () => void;
  readonly onRemove: (position: number) => void;
}

interface ExchangePartsProps {
  readonly title: string;
  readonly parts: ExchangeRule;
  readonly describe: FurnitureDescriber;
  readonly editing?: RuleEditing;
  readonly onPress?: (part: ExchangePart, position: number) => void;
  readonly onRemove?: (() => void) | undefined;
}

export const ExchangeParts = (props: ExchangePartsProps) => {
  loadPanelArt('inventory', 'wired-chest');
  return (
    <div class={styles['slot']}>
      <h5 class={styles['title']}>{props.title}</h5>
      <ul class={styles['parts']}>
        <For each={props.parts}>
          {(part, position) => (
            <ExchangePartCell
              part={part}
              describe={props.describe}
              onPress={props.onPress && (() => props.onPress?.(part, position()))}
              onRemove={props.editing && (() => props.editing?.onRemove(position()))}
            />
          )}
        </For>
        <Show when={props.parts.length < MOST_PARTS && props.editing}>
          {(editing) => (
            <li class={styles['add']}>
              <button type="button" aria-label={editing().addTitle} onClick={() => editing().onAdd()} />
            </li>
          )}
        </Show>
      </ul>
      <Show when={props.onRemove}>
        {(remove) => (
          <button
            class={styles['remove']}
            type="button"
            aria-label={`Remove ${props.title}`}
            onClick={() => remove()()}
          >
            <ArtIcon name="part-remove" title="×" />
          </button>
        )}
      </Show>
    </div>
  );
};
