import { For, Show } from 'solid-js';
import type { ShownMaterial } from './create-workshop.ts';
import styles from './material-cells.module.css';

interface MaterialCellsProps {
  readonly label: string;
  readonly materials: readonly ShownMaterial[];
  readonly onSelect: (position: number) => void;
}

export const MaterialCells = (props: MaterialCellsProps) => (
  <fieldset class={styles['cells']} aria-label={props.label}>
    <For each={props.materials} keyed={false}>
      {(material, position) => (
        <button
          class={styles['cell']}
          type="button"
          title={material().title}
          aria-label={[material().title, material().count].filter(Boolean).join(', ')}
          aria-pressed={material().isSelected ? 'true' : undefined}
          data-missing={material().isMissing ? '' : undefined}
          onClick={() => props.onSelect(position)}
        >
          <Show when={material().iconUrl}>{(iconUrl) => <img src={iconUrl()} alt="" decoding="async" />}</Show>
          <Show when={material().count}>{(count) => <span class={styles['count']}>{count()}</span>}</Show>
        </button>
      )}
    </For>
  </fieldset>
);
