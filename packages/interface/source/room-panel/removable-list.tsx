import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import styles from './removable-list.module.css';

interface RemovableListProps<Entry> {
  readonly entries: readonly Entry[];
  readonly emptyText: string;
  readonly buttonTitle: string;
  readonly onRemove: (entry: Entry) => void;
}

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 48 : 28;

export const RemovableList = <Entry extends { readonly name: string }>(props: RemovableListProps<Entry>) => (
  <Well>
    <Show when={props.entries.length > 0} fallback={<p class={styles['empty']}>{props.emptyText}</p>}>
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
  </Well>
);
