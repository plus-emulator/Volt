import { For, Show } from 'solid-js';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { Well } from '../well/well.tsx';
import type { ShownMaterial } from './create-workshop.ts';
import styles from './workbench-panel.module.css';

interface MaterialGridProps {
  readonly title: string;
  readonly materials: readonly ShownMaterial[];
  readonly onSelect?: (position: number) => void;
}

export const MaterialGrid = (props: MaterialGridProps) => (
  <section class={styles['section']} aria-label={props.title}>
    <strong>{props.title}</strong>
    <Show when={props.materials.length > 0} fallback={<p>None.</p>}>
      <Well>
        <div class={styles['grid']}>
          <For each={props.materials} keyed={false}>
            {(material, position) => (
              <IconCell
                title={material().title}
                label={[material().title, material().note].filter(Boolean).join(', ')}
                iconUrl={material().iconUrl}
                isSelected={material().isSelected ?? false}
                onSelect={() => props.onSelect?.(position)}
              >
                <Show when={material().note}>{(note) => <span class={styles['note']}>{note()}</span>}</Show>
              </IconCell>
            )}
          </For>
        </div>
      </Well>
    </Show>
  </section>
);
