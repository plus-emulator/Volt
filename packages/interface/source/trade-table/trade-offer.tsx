import type { TradeSide } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { FRAMED_SIZE } from '../icon-cell/framed-size.ts';
import { StackCell } from '../inventory-panel/stack-grid.tsx';
import { type FurnitureStack, stackFurniture } from '../stack-furniture.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './trade-offer.module.css';

const SLOTS = Array.from({ length: 9 }, (_slot, position) => ({
  '--row': Math.floor(position / 3),
  '--column': position % 3,
}));

interface TradeOfferProps {
  readonly traderName: string;
  readonly verb: string;
  readonly side: TradeSide;
  readonly isLocked: boolean;
  readonly describe: FurnitureDescriber;
  readonly onWithdraw?: ((furnitureId: number) => void) | undefined;
}

const CreditCell = (props: Pick<TradeSide, 'credits'>) => (
  <span class={styles['credits']} title="Credits">
    {props.credits}
    <ArtIcon name="credit-pile" title="Credits" />
  </span>
);

export const TradeOffer = (props: TradeOfferProps) => {
  const readText = useWindowTexts();
  const offered = createMemo((): readonly { readonly stack?: FurnitureStack }[] => [
    ...(props.side.credits > 0 ? [{}] : []),
    ...stackFurniture(props.side.furniture).map((stack) => ({ stack })),
  ]);
  return (
    <section class={styles['offer']}>
      <h3 class={styles['title']}>
        <b>{props.traderName}</b> {props.verb}
      </h3>
      <div class={styles['slots']}>
        <For each={SLOTS}>{(place) => <span class={styles['slot']} style={place} />}</For>
        <div class={styles['furniture']}>
          <VirtualGrid entries={offered()} cellWidth={FRAMED_SIZE} cellHeight={FRAMED_SIZE}>
            {(entry) => (
              <Show when={entry().stack} fallback={<CreditCell credits={props.side.credits} />}>
                {(stack) => (
                  <StackCell
                    stack={stack()}
                    selectedKey={undefined}
                    describe={props.describe}
                    onSelect={({ top }) => props.onWithdraw?.(top.id)}
                  />
                )}
              </Show>
            )}
          </VirtualGrid>
        </div>
      </div>
      <p class={styles['summary']}>
        <span class={styles['lock']}>
          <ArtIcon name={props.isLocked ? 'offer-locked' : 'offer-open'} title={props.isLocked ? 'Accepted' : ''} />
        </span>
        <span>{readText('inventory.trading.info.itemcount', { value: props.side.furniture.length })}</span>
        <span>{readText('inventory.trading.info.creditvalue', { value: props.side.credits })}</span>
      </p>
    </section>
  );
};
