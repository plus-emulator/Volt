import type { TradeSide, WiredTrade } from '@volt/world';
import { lazy, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';

const TradeSection = lazy(() => import('../trade-panel/trade-section.tsx'), { export: 'TradeSection' });
const WiredTradeSection = lazy(() => import('../wired-trade/wired-trade-section.tsx'), { export: 'WiredTradeSection' });

interface OpenTradeProps {
  readonly controls: Pick<HotelControls, 'building' | 'room' | 'catalogue' | 'trade' | 'wiredChests'>;
  readonly ownSide: TradeSide | undefined;
  readonly partnerSide: TradeSide | undefined;
  readonly wiredTrade: WiredTrade | undefined;
  readonly onCancelTrade: () => void;
  readonly onCancelWiredTrade: () => void;
}

export const OpenTrade = (props: OpenTradeProps) => (
  <Show
    when={props.wiredTrade}
    fallback={
      <Show when={props.ownSide}>
        {(ownSide) => (
          <LoadedPanel when={props.partnerSide}>
            {(partnerSide) => (
              <TradeSection
                room={props.controls.room}
                building={props.controls.building}
                controls={props.controls.trade}
                openPreview={props.controls.catalogue.openPreview}
                ownSide={ownSide()}
                partnerSide={partnerSide()}
                onCancel={props.onCancelTrade}
              />
            )}
          </LoadedPanel>
        )}
      </Show>
    }
  >
    {(running) => (
      <LoadedPanel when={running().terms} isKeyed>
        <WiredTradeSection
          controls={props.controls.wiredChests}
          trade={running()}
          openPreview={props.controls.catalogue.openPreview}
          onCancel={props.onCancelWiredTrade}
        />
      </LoadedPanel>
    )}
  </Show>
);
