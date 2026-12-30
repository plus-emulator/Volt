import { findPlayerAvatar, type OwnedFurniture, type Room, type TradeSide } from '@volt/world';
import { createMemo } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import type { TradeControls } from '../trade-controls.ts';
import { TradeTable } from '../trade-table/trade-table.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { adviseTrader, warnTrader } from './advise-trader.ts';
import { PlayerOffers } from './player-offers.tsx';

interface TradeSectionProps {
  readonly room: Room;
  readonly building: BuildingControls;
  readonly controls: TradeControls;
  readonly openPreview: ProductPreviewOpener;
  readonly ownSide: TradeSide;
  readonly partnerSide: TradeSide;
  readonly onCancel: () => void;
}

const MOST_LIMITED = 9;

const isLimited = ({ limitedEdition }: OwnedFurniture): boolean => limitedEdition !== undefined;

const hasOffer = ({ credits, furniture }: TradeSide): boolean => furniture.length > 0 || credits > 0;

export const TradeSection = (props: TradeSectionProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.building.loadDescriber());
  const isAwaitingConfirmation = followSource(props.controls.trade, (trade) => trade.isAwaitingConfirmation);
  const partnerName = createMemo(() => findPlayerAvatar(props.room.avatars, props.partnerSide.accountId)?.name ?? '');
  const hasMostLimited = createMemo(() => props.ownSide.furniture.filter(isLimited).length >= MOST_LIMITED);
  const state = () => ({
    ownSide: props.ownSide,
    partnerSide: props.partnerSide,
    isAwaitingConfirmation: isAwaitingConfirmation(),
  });
  const warning = () => {
    const key = warnTrader(state());
    return key && readText(key);
  };
  return (
    <TradeTable
      building={props.building}
      commands={props.controls.commands}
      openPreview={props.openPreview}
      ownSide={props.ownSide}
      canOffer={(owned) => !(hasMostLimited() && isLimited(owned))}
      advice={readText(adviseTrader(state()))}
      warning={warning()}
      hasAccepted={props.ownSide.hasAccepted}
      isAwaitingConfirmation={isAwaitingConfirmation()}
      canAccept={hasOffer(props.ownSide) || hasOffer(props.partnerSide)}
      onCancel={props.onCancel}
    >
      <PlayerOffers
        ownSide={props.ownSide}
        partnerSide={props.partnerSide}
        partnerName={partnerName()}
        isAwaitingConfirmation={isAwaitingConfirmation()}
        describe={describer()}
        onWithdraw={props.controls.commands.withdraw}
      />
    </TradeTable>
  );
};
