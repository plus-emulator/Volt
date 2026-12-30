import { createMemo, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { PlateNumber } from '../furniture-card/limited-plate.tsx';
import { FRAMED_SIZE } from '../icon-cell/framed-size.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { GridPages } from './grid-pages.tsx';
import styles from './stack-grid.module.css';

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

export const StackCell = (props: StackCellProps) => {
  const description = createMemo(() => props.describe(props.stack.top));
  return (
    <IconCell
      title={description().title}
      label={`${description().title}, ${props.stack.furniture.length}`}
      iconUrl={description().iconUrl}
      isFramed
      isNew={props.hasNewFurniture?.(props.stack)}
      isSelected={props.stack.key === props.selectedKey}
      onSelect={() => props.onSelect(props.stack)}
      onChoose={() => props.onChoose?.(props.stack)}
    >
      <Show when={props.stack.furniture.length > 1}>
        <span class={styles['size']}>{props.stack.furniture.length}</span>
      </Show>
      <Show when={props.stack.top.limitedEdition}>
        {(edition) => (
          <span class={styles['limited']}>
            <PlateNumber value={edition().serialNumber} />
          </span>
        )}
      </Show>
    </IconCell>
  );
};

export const StackGrid = (props: StackGridProps) => (
  <GridPages entries={props.stacks}>
    {(shown) => (
      <VirtualGrid entries={shown()} cellWidth={FRAMED_SIZE} cellHeight={FRAMED_SIZE}>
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
    )}
  </GridPages>
);
