import type { TradeSide } from '@volt/world';
import type { FurnitureDescriber } from '../building-controls.ts';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { TradeOffer } from '../trade-table/trade-offer.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { TradeSideSummary } from './trade-side-summary.tsx';

interface PlayerOffersProps {
  readonly ownSide: TradeSide;
  readonly partnerSide: TradeSide;
  readonly partnerName: string;
  readonly isAwaitingConfirmation: boolean;
  readonly describe: FurnitureDescriber;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly onWithdraw: (furnitureId: number) => void;
}

const OfferTitle = (props: { readonly traderName: string; readonly verb: string }) => (
  <>
    <b>{props.traderName}</b> {props.verb}
  </>
);

export const PlayerOffers = (props: PlayerOffersProps) => {
  const readText = useWindowTexts();
  const isLocked = ({ hasAccepted }: TradeSide): boolean => props.isAwaitingConfirmation || hasAccepted;
  return (
    <>
      <TradeOffer
        title={
          <OfferTitle traderName={readText('inventory.trading.you')} verb={readText('inventory.trading.areoffering')} />
        }
        side={props.ownSide}
        describe={props.describe}
        loadFurniturePainter={props.loadFurniturePainter}
        onWithdraw={isLocked(props.ownSide) ? undefined : props.onWithdraw}
      >
        <TradeSideSummary side={props.ownSide} isLocked={isLocked(props.ownSide)} />
      </TradeOffer>
      <TradeOffer
        title={<OfferTitle traderName={props.partnerName} verb={readText('inventory.trading.isoffering')} />}
        side={props.partnerSide}
        describe={props.describe}
        loadFurniturePainter={props.loadFurniturePainter}
      >
        <TradeSideSummary side={props.partnerSide} isLocked={isLocked(props.partnerSide)} />
      </TradeOffer>
    </>
  );
};
