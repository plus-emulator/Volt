import { findPlayerAvatar, type OwnedFurniture, type Room, type TradeSide } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import type { TradeControls } from '../trade-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { TradeTable } from '../trade-table/trade-table.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { adviseTrader } from './advise-trader.ts';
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
  const { accept, confirm, offer, reconsider, withdraw } = props.controls.commands;
  const describer = createMemo(() => props.building.loadDescriber());
  const isAwaitingConfirmation = followSource(props.controls.trade, (trade) => trade.isAwaitingConfirmation);
  const partnerName = createMemo(() => findPlayerAvatar(props.room.avatars, props.partnerSide.accountId)?.name ?? '');
  const hasMostLimited = createMemo(() => props.ownSide.furniture.filter(isLimited).length >= MOST_LIMITED);
  const [isOneSided, setOneSided] = createSignal(false);
  const acceptOffers = (): void => {
    if (!hasOffer(props.partnerSide)) setOneSided(true);
    accept();
  };
  const warning = () =>
    props.ownSide.credits > 0 || props.partnerSide.credits > 0
      ? readText('inventory.trading.warning.credits')
      : undefined;
  return (
    <TradeTable
      building={props.building}
      commands={{ offer, accept: acceptOffers, reconsider, confirm }}
      openPreview={props.openPreview}
      ownSide={props.ownSide}
      canOffer={(owned) => !(hasMostLimited() && isLimited(owned))}
      advice={readText(adviseTrader({ ownSide: props.ownSide, isAwaitingConfirmation: isAwaitingConfirmation() }))}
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
        loadFurniturePainter={props.building.loadFurniturePainter}
        onWithdraw={withdraw}
      />
      <Show when={isOneSided()}>
        <PlainAlert
          title={readText('inventory.trading.notification.title')}
          text={readText('inventory.trading.warning.other_not_offering')}
          onClose={() => setOneSided(false)}
        />
      </Show>
    </TradeTable>
  );
};
