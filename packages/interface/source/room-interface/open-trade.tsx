import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import type { RoomControls } from '../room-controls.ts';

const TradePanel = lazy(() => import('../trade-panel/trade-panel.tsx'), { export: 'TradePanel' });

interface OpenTradeProps extends Pick<RoomControls, 'building' | 'room' | 'trade'> {
  readonly openPreview: ProductPreviewOpener;
}

export const OpenTrade = (props: OpenTradeProps) => {
  const sides = followSource(props.trade.trade, ({ ownSide, partnerSide }) =>
    ownSide && partnerSide ? { ownSide, partnerSide } : undefined,
  );
  return (
    <LoadedPanel when={sides()}>
      {(shown) => (
        <TradePanel
          room={props.room}
          building={props.building}
          controls={props.trade}
          openPreview={props.openPreview}
          ownSide={shown().ownSide}
          partnerSide={shown().partnerSide}
        />
      )}
    </LoadedPanel>
  );
};
