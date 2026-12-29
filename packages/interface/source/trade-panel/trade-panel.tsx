import { findPlayerAvatar, type Room, type TradeSide } from '@volt/world';
import { createMemo, Loading } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { ProductPreviewOpener } from '../product-preview.ts';
import type { TradeControls } from '../trade-controls.ts';
import { TradeTable } from '../trade-table/trade-table.tsx';
import { adviseTrader, warnTrader } from './advise-trader.ts';

interface TradePanelProps {
  readonly room: Room;
  readonly building: BuildingControls;
  readonly controls: TradeControls;
  readonly openPreview: ProductPreviewOpener;
  readonly ownSide: TradeSide;
  readonly partnerSide: TradeSide;
}

const hasOffer = ({ credits, furniture }: TradeSide): boolean => furniture.length > 0 || credits > 0;

export const TradePanel = (props: TradePanelProps) => {
  const isAwaitingConfirmation = followSource(props.controls.trade, (trade) => trade.isAwaitingConfirmation);
  const partnerName = createMemo(() => findPlayerAvatar(props.room.avatars, props.partnerSide.accountId)?.name ?? '');
  const state = () => ({
    ownSide: props.ownSide,
    partnerSide: props.partnerSide,
    isAwaitingConfirmation: isAwaitingConfirmation(),
  });
  return (
    <Panel title={`Trading with ${partnerName()}`} onClose={() => props.controls.commands.cancel()}>
      <Loading>
        <TradeTable
          building={props.building}
          commands={props.controls.commands}
          openPreview={props.openPreview}
          ownSide={props.ownSide}
          otherSide={props.partnerSide}
          otherName={partnerName()}
          otherVerb="is offering"
          advice={adviseTrader(state())}
          warning={warnTrader(state())}
          isAwaitingConfirmation={isAwaitingConfirmation()}
          canAccept={hasOffer(props.ownSide) || hasOffer(props.partnerSide)}
          canGoBack={false}
        />
      </Loading>
    </Panel>
  );
};
