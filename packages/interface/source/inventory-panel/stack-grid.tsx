import { createMemo, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { LimitedMark } from '../limited-mark/limited-mark.tsx';
import { FRAMED_SIZE } from '../icon-cell/framed-size.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { hasOwnColors, TintedIcon } from '../tinted-icon/tinted-icon.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { RarityMark } from '../rarity-mark/rarity-mark.tsx';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { RentMark } from '../rental/rent-mark.tsx';
import { type FurnitureStack } from '../stack-furniture.ts';
import { GridPages } from './grid-pages.tsx';
import styles from './stack-grid.module.css';

interface StackGridProps {
  readonly stacks: readonly FurnitureStack[];
  readonly selectedKey: string | undefined;
  readonly describe: FurnitureDescriber;
  readonly hasNewFurniture?: ((stack: FurnitureStack) => boolean) | undefined;
  readonly onSelect: (stack: FurnitureStack) => void;
  readonly canRecycle?: boolean | undefined;
  readonly onChoose?: ((stack: FurnitureStack) => void) | undefined;
  readonly onPull?: ((stack: FurnitureStack) => void) | undefined;
}

interface StackCellProps extends Omit<StackGridProps, 'stacks'> {
  readonly stack: FurnitureStack;
  readonly hasCard?: boolean;
}

export const StackCell = (props: StackCellProps) => {
  const description = createMemo(() => props.describe(props.stack.top));
  const count = () => props.stack.furniture.length;
  return (
    <IconCell
      title={props.hasCard ? '' : description().title}
      label={`${description().title}, ${count()}`}
      isFaded={count() === 0}
      iconUrl={hasOwnColors(props.stack.top) ? undefined : description().iconUrl}
      isFramed
      isNew={props.hasNewFurniture?.(props.stack)}
      isSelected={props.stack.key === props.selectedKey}
      onSelect={() => props.onSelect(props.stack)}
      onChoose={() => props.onChoose?.(props.stack)}
      onPull={props.onPull && (() => props.onPull?.(props.stack))}
    >
      <Show when={hasOwnColors(props.stack.top)}>
        <TintedIcon furniture={props.stack.top} iconUrl={description().iconUrl} />
      </Show>
      <Show when={count() > 1}>
        <span class={styles['size']} data-part="stack-size">
          {count()}
        </span>
      </Show>
      <Show when={props.stack.top.limitedEdition}>{(edition) => <LimitedMark value={edition().serialNumber} />}</Show>
      <Show when={props.stack.top.seedRarity !== undefined}>
        <RarityMark level={props.stack.top.seedRarity ?? 0} />
      </Show>
      <Show when={props.stack.top.rental}>{(rental) => <RentMark rental={rental()} />}</Show>
      <Show when={props.canRecycle && props.stack.furniture.some(({ canRecycle }) => canRecycle)}>
        <span class={styles['recyclable']}>
          <ArtIcon name="recycle-mark" title="" />
        </span>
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
            canRecycle={props.canRecycle}
            onChoose={props.onChoose}
            onPull={props.onPull}
          />
        )}
      </VirtualGrid>
    )}
  </GridPages>
);
