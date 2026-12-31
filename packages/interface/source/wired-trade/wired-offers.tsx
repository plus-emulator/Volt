import type { TradeSide, WiredTrade } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FurnitureDescriber } from '../building-controls.ts';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { TradeOffer } from '../trade-table/trade-offer.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { isPayment } from './is-payment.ts';
import styles from './wired-offers.module.css';

interface WiredOffersProps {
  readonly trade: WiredTrade;
  readonly isLocked: boolean;
  readonly describe: FurnitureDescriber;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly onWithdraw: (furnitureId: number) => void;
}

const OfferCounts = (props: { readonly side: TradeSide }) => {
  const readText = useWindowTexts();
  return (
    <p class={styles['counts']}>
      <span>{readText('inventory.trading.info.itemcount', { value: props.side.furniture.length })}</span>
      <span>{readText('inventory.trading.info.creditvalue', { value: props.side.credits })}</span>
    </p>
  );
};

export const WiredOffers = (props: WiredOffersProps) => {
  const readText = useWindowTexts();
  const hasReward = () => !isPayment(props.trade.terms);
  return (
    <>
      <TradeOffer
        title={readText('inventory.wired_trading.offering')}
        side={props.trade.given}
        describe={props.describe}
        loadFurniturePainter={props.loadFurniturePainter}
        onWithdraw={props.isLocked ? undefined : props.onWithdraw}
      >
        <OfferCounts side={props.trade.given} />
      </TradeOffer>
      <span class={styles['middle']}>
        <ArtIcon name={hasReward() ? 'trade-split' : 'trade-arrow'} title="" />
        <span class={styles['lock']}>
          <ArtIcon name={props.isLocked ? 'offer-locked' : 'offer-open'} title="" />
        </span>
      </span>
      <Show
        when={hasReward()}
        fallback={
          <span class={styles['payment']}>
            <ArtIcon name={props.trade.terms.isForGame ? 'game-payment' : 'payment'} title="" />
          </span>
        }
      >
        <TradeOffer
          title={readText('inventory.wired_trading.receiving')}
          side={props.trade.received}
          describe={props.describe}
          loadFurniturePainter={props.loadFurniturePainter}
        >
          <OfferCounts side={props.trade.received} />
        </TradeOffer>
      </Show>
    </>
  );
};
