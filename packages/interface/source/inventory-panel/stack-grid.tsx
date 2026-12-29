import { createMemo, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import styles from './stack-grid.module.css';

const CELL_SIZE = matchMedia('(pointer: coarse)').matches ? 48 : 42;

interface StackGridProps {
  readonly stacks: readonly FurnitureStack[];
  readonly selectedKey: string | undefined;
  readonly describe: FurnitureDescriber;
  readonly hasNewFurniture?: ((stack: FurnitureStack) => boolean) | undefined;
  readonly onSelect: (stack: FurnitureStack) => void;
  readonly onChoose?: ((stack: FurnitureStack) => void) | undefined;
}

interface StackCellProps extends Omit<StackGridProps, 'stacks'> {
  readonly stack: FurnitureStack;
}

const StackCell = (props: StackCellProps) => {
  const description = createMemo(() => props.describe(props.stack.top));
  return (
    <IconCell
      title={description().title}
      label={`${description().title}, ${props.stack.furniture.length}`}
      iconUrl={description().iconUrl}
      isNew={props.hasNewFurniture?.(props.stack)}
      isSelected={props.stack.key === props.selectedKey}
      onSelect={() => props.onSelect(props.stack)}
      onChoose={() => props.onChoose?.(props.stack)}
    >
      <Show when={props.stack.furniture.length > 1}>
        <span class={styles['size']}>{props.stack.furniture.length}</span>
      </Show>
    </IconCell>
  );
};

export const StackGrid = (props: StackGridProps) => (
  <div class={styles['stacks']}>
    <VirtualGrid entries={props.stacks} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
      {(stack) => (
        <StackCell
          stack={stack()}
          selectedKey={props.selectedKey}
          describe={props.describe}
          hasNewFurniture={props.hasNewFurniture}
          onSelect={props.onSelect}
          onChoose={props.onChoose}
        />
      )}
    </VirtualGrid>
  </div>
);
