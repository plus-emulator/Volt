import type { TradeSide } from '@volt/world';
import { createMemo } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { StackGrid } from '../inventory-panel/stack-grid.tsx';
import { stackFurniture } from '../stack-furniture.ts';
import styles from './trade-offer.module.css';

interface TradeOfferProps {
  readonly traderName: string;
  readonly verb: string;
  readonly side: TradeSide;
  readonly isLocked: boolean;
  readonly describe: FurnitureDescriber;
  readonly onWithdraw?: ((furnitureId: number) => void) | undefined;
}

export const TradeOffer = (props: TradeOfferProps) => {
  const stacks = createMemo(() => stackFurniture(props.side.furniture));
  return (
    <section class={styles['offer']}>
      <h3 class={styles['title']}>
        <b>{props.traderName}</b> {props.verb}
      </h3>
      <div class={styles['furniture']}>
        <StackGrid
          stacks={stacks()}
          selectedKey={undefined}
          describe={props.describe}
          onSelect={({ top }) => props.onWithdraw?.(top.id)}
        />
      </div>
      <p class={styles['summary']}>
        <span class={styles['lock']}>
          <ArtIcon name={props.isLocked ? 'offer-locked' : 'offer-open'} title={props.isLocked ? 'Accepted' : ''} />
        </span>
        <span>
          {props.side.furniture.length} {props.side.furniture.length === 1 ? 'item' : 'items'}
        </span>
        <span>{props.side.credits} credits</span>
      </p>
    </section>
  );
};
