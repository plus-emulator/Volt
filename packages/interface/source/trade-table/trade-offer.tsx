import type { TradeSide } from '@volt/world';
import { createMemo, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import { StackGrid } from '../inventory-panel/stack-grid.tsx';
import { stackFurniture } from '../stack-furniture.ts';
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

export const TradeOffer = (props: TradeOfferProps) => {
  const stacks = createMemo(() => stackFurniture(props.side.furniture));
  return (
    <section class={styles['offer']}>
      <h3 class={styles['title']}>
        <b>{props.traderName}</b> {props.verb}
      </h3>
      <div class={styles['slots']}>
        <For each={SLOTS}>{(place) => <span class={styles['slot']} style={place} />}</For>
        <div class={styles['furniture']}>
          <StackGrid
            stacks={stacks()}
            selectedKey={undefined}
            describe={props.describe}
            onSelect={({ top }) => props.onWithdraw?.(top.id)}
          />
        </div>
      </div>
      <p class={styles['summary']}>
        <span class={styles['lock']}>
          <ArtIcon name={props.isLocked ? 'offer-locked' : 'offer-open'} title={props.isLocked ? 'Accepted' : ''} />
        </span>
        <span>{props.side.furniture.length} items</span>
        <span>{props.side.credits} credits</span>
      </p>
    </section>
  );
};
