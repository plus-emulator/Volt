import { createMemo, createSignal, Repeat, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import type { FurnitureStack } from './stack-furniture.ts';
import styles from './stack-grid.module.css';

const COLUMN_COUNT = 6;
const CELL_SIZE = 48;
const RENDERED_ROWS = 8;

interface StackGridProps {
  readonly stacks: readonly FurnitureStack[];
  readonly selectedKey: string | undefined;
  readonly describe: FurnitureDescriber;
  readonly onSelect: (stack: FurnitureStack) => void;
  readonly onPlace: (stack: FurnitureStack) => void;
}

interface StackCellProps extends Omit<StackGridProps, 'stacks'> {
  readonly stack: FurnitureStack;
}

const StackCell = (props: StackCellProps) => {
  const description = createMemo(() => props.describe(props.stack.top));
  return (
    <button
      class={styles['cell']}
      type="button"
      title={description().title}
      aria-label={`${description().title}, ${props.stack.size}`}
      aria-pressed={props.stack.key === props.selectedKey ? 'true' : 'false'}
      onClick={() => props.onSelect(props.stack)}
      onDblClick={() => props.onPlace(props.stack)}
    >
      <img src={description().iconUrl} alt="" decoding="async" />
      <Show when={props.stack.size > 1}>
        <span class={styles['size']}>{props.stack.size}</span>
      </Show>
    </button>
  );
};

export const StackGrid = (props: StackGridProps) => {
  const [firstRow, setFirstRow] = createSignal(0);
  const rowCount = () => Math.ceil(props.stacks.length / COLUMN_COUNT);
  const shownRow = () => Math.max(0, Math.min(firstRow(), rowCount() - RENDERED_ROWS));
  const firstStack = () => shownRow() * COLUMN_COUNT;
  const shownStackCount = () => Math.min(props.stacks.length - firstStack(), RENDERED_ROWS * COLUMN_COUNT);

  return (
    <div
      class={styles['viewport']}
      onScroll={(event) => setFirstRow(Math.floor(event.currentTarget.scrollTop / CELL_SIZE))}
    >
      <div
        class={styles['grid']}
        style={{
          '--cell-size': `${CELL_SIZE}px`,
          'block-size': `${rowCount() * CELL_SIZE}px`,
          'padding-block-start': `${shownRow() * CELL_SIZE}px`,
          'grid-template-columns': `repeat(${COLUMN_COUNT}, ${CELL_SIZE}px)`,
        }}
      >
        <Repeat count={shownStackCount()} from={firstStack()}>
          {(position) => (
            <Show when={props.stacks[position]}>
              {(stack) => (
                <StackCell
                  stack={stack()}
                  selectedKey={props.selectedKey}
                  describe={props.describe}
                  onSelect={props.onSelect}
                  onPlace={props.onPlace}
                />
              )}
            </Show>
          )}
        </Repeat>
      </div>
    </div>
  );
};
