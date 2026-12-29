import type { TradeSide } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { stackFurniture } from '../inventory-panel/stack-furniture.ts';
import { StackGrid } from '../inventory-panel/stack-grid.tsx';
import styles from './trade-offer.module.css';

interface TradeOfferProps {
  readonly title: string;
  readonly side: TradeSide;
  readonly describe: FurnitureDescriber;
  readonly onWithdraw?: ((furnitureId: number) => void) | undefined;
}

export const TradeOffer = (props: TradeOfferProps) => {
  const stacks = createMemo(() => stackFurniture(props.side.furniture));
  return (
    <section class={styles['offer']} data-accepted={props.side.hasAccepted ? '' : undefined}>
      <h3 class={styles['title']}>{props.title}</h3>
      <div class={styles['furniture']}>
        <StackGrid
          stacks={stacks()}
          selectedKey={undefined}
          describe={props.describe}
          onSelect={({ top }) => props.onWithdraw?.(top.id)}
        />
      </div>
      <p class={styles['summary']}>
        {props.side.furniture.length} {props.side.furniture.length === 1 ? 'item' : 'items'}
        <Show when={props.side.credits > 0}>, worth {props.side.credits} credits</Show>
        <Show when={props.side.hasAccepted}> · Accepted</Show>
      </p>
    </section>
  );
};
