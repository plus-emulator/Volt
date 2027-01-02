import type { TradeSide } from '@volt/world';
import { createMemo, type Element as SolidElement, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { FRAMED_SIZE } from '../icon-cell/framed-size.ts';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { type FurnitureStack, stackFurniture } from '../stack-furniture.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { createHoveredStack } from './create-hovered-stack.ts';
import { OfferedStack } from './offered-stack.tsx';
import styles from './trade-offer.module.css';

const SLOTS = Array.from({ length: 9 }, (_slot, position) => ({
  '--row': Math.floor(position / 3),
  '--column': position % 3,
}));

interface TradeOfferProps {
  readonly title: SolidElement;
  readonly side: TradeSide;
  readonly children: SolidElement;
  readonly describe: FurnitureDescriber;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly onWithdraw?: ((furnitureId: number) => void) | undefined;
}

const CreditCell = (props: Pick<TradeSide, 'credits'>) => (
  <span class={styles['credits']} title="Credits">
    {props.credits}
    <ArtIcon name="credit-pile" title="Credits" />
  </span>
);

export const TradeOffer = (props: TradeOfferProps) => {
  const offered = createMemo((): readonly { readonly stack?: FurnitureStack }[] => [
    ...(props.side.credits > 0 ? [{}] : []),
    ...stackFurniture(props.side.furniture).map((stack) => ({ stack })),
  ]);
  const hovered = createHoveredStack();
  return (
    <section class={styles['offer']}>
      <h3 class={styles['title']}>{props.title}</h3>
      <div class={styles['slots']}>
        <For each={SLOTS}>{(place) => <span class={styles['slot']} data-part="trade-slot" style={place} />}</For>
        <div class={styles['furniture']}>
          <VirtualGrid entries={offered()} cellWidth={FRAMED_SIZE} cellHeight={FRAMED_SIZE}>
            {(entry) => (
              <Show when={entry().stack} fallback={<CreditCell credits={props.side.credits} />}>
                {(stack) => (
                  <OfferedStack
                    stack={stack()}
                    hovered={hovered}
                    describe={props.describe}
                    loadFurniturePainter={props.loadFurniturePainter}
                    onWithdraw={props.onWithdraw}
                  />
                )}
              </Show>
            )}
          </VirtualGrid>
        </div>
      </div>
      {props.children}
    </section>
  );
};
