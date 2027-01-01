import { canPayWith, type OwnedFurniture, type WiredTrade } from '@volt/world';
import { createMemo } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { loadPanelArt } from '../panel-art.ts';
import { TradeTable } from '../trade-table/trade-table.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createWiredAnswers } from './create-wired-answers.ts';
import { isPayment } from './is-payment.ts';
import { TimeLeft } from './time-left.tsx';
import { TradeTerms } from './trade-terms.tsx';
import { WiredOffers } from './wired-offers.tsx';

interface WiredTradeSectionProps {
  readonly controls: HotelControls;
  readonly trade: WiredTrade;
  readonly openPreview: ProductPreviewOpener;
  readonly onCancel: () => void;
}

export const WiredTradeSection = (props: WiredTradeSectionProps) => {
  const { building } = props.controls;
  const { loadCreditTypeIds, trading } = props.controls.wiredChests;
  loadPanelArt('wired-trade');
  const readText = useWindowTexts();
  const { answers, checkingLeft, hasConfirmed, isChecking } = createWiredAnswers(trading);
  const creditTypeIds = createMemo(() => loadCreditTypeIds());
  const describer = createMemo(() => building.loadDescriber());
  const typeName = () => readText(`inventory.wired_trading.${isPayment(props.trade.terms) ? 'payment' : 'trade'}`);
  const advise = (): string => {
    if (checkingLeft() > 0) return readText('inventory.wired_trading.note.countdown');
    const note = isChecking() ? 'verify' : 'add_items';
    return readText(`inventory.wired_trading.note.${note}`, { type: typeName().toLowerCase() });
  };
  const canOffer = (owned: OwnedFurniture): boolean =>
    canPayWith(props.trade.terms, owned, owned.kind === 'floor' && creditTypeIds().has(owned.typeId));
  return (
    <TradeTable
      building={building}
      commands={{ offer: trading.offer, ...answers }}
      openPreview={props.openPreview}
      ownSide={props.trade.given}
      canOffer={canOffer}
      advice={advise()}
      isAwaitingConfirmation={isChecking()}
      hasAccepted={hasConfirmed()}
      canAccept={props.trade.canAccept}
      onCancel={props.onCancel}
      note={<TimeLeft endsAt={props.trade.endsAt} />}
    >
      <TradeTerms trade={props.trade} typeName={typeName()} describe={describer()} />
      <WiredOffers
        trade={props.trade}
        isLocked={isChecking()}
        describe={describer()}
        loadFurniturePainter={building.loadFurniturePainter}
        onWithdraw={trading.withdraw}
      />
    </TradeTable>
  );
};
