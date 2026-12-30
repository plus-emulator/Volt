import type { Room, WiredTrade } from '@volt/world';
import { lazy, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { ProductPreviewOpener } from '../product-preview.ts';
import type { TradeControls } from '../trade-controls.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';
import type { TradeSides } from './follow-trades.ts';

const TradeSection = lazy(() => import('../trade-panel/trade-section.tsx'), { export: 'TradeSection' });
const WiredTradeSection = lazy(() => import('../wired-trade/wired-trade-section.tsx'), { export: 'WiredTradeSection' });

interface OpenTradeProps {
  readonly room: Room;
  readonly building: BuildingControls;
  readonly openPreview: ProductPreviewOpener;
  readonly trade: TradeControls;
  readonly wiredChests: WiredChestControls;
  readonly sides: TradeSides | undefined;
  readonly wiredTrade: WiredTrade | undefined;
  readonly onCancelTrade: () => void;
  readonly onCancelWiredTrade: () => void;
}

export const OpenTrade = (props: OpenTradeProps) => (
  <Show
    when={props.wiredTrade}
    fallback={
      <LoadedPanel when={props.sides}>
        {(sides) => (
          <TradeSection
            room={props.room}
            building={props.building}
            controls={props.trade}
            openPreview={props.openPreview}
            {...sides()}
            onCancel={props.onCancelTrade}
          />
        )}
      </LoadedPanel>
    }
  >
    {(running) => (
      <LoadedPanel when={running().terms} isKeyed>
        <WiredTradeSection
          controls={props.wiredChests}
          trade={running()}
          openPreview={props.openPreview}
          onCancel={props.onCancelWiredTrade}
        />
      </LoadedPanel>
    )}
  </Show>
);
