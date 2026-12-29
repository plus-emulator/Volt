import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './removable-list.module.css';

interface RemovableListProps<Entry> {
  readonly entries: readonly Entry[];
  readonly emptyText: string;
  readonly buttonTitle: string;
  readonly onRemove: (entry: Entry) => void;
}

const ROW_HEIGHT = 48;

export const RemovableList = <Entry extends { readonly name: string }>(props: RemovableListProps<Entry>) => (
  <div class={styles['list']}>
    <Show when={props.entries.length > 0} fallback={props.emptyText}>
      <VirtualGrid entries={props.entries} cellHeight={ROW_HEIGHT}>
        {(entry) => (
          <div class={styles['row']}>
            <span class={styles['name']}>{entry().name}</span>
            <PushButton label={`${props.buttonTitle} ${entry().name}`} onPress={() => props.onRemove(entry())}>
              {props.buttonTitle}
            </PushButton>
          </div>
        )}
      </VirtualGrid>
    </Show>
  </div>
);
