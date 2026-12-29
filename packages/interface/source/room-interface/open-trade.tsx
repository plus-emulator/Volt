import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomControls } from '../room-controls.ts';

const TradePanel = lazy(() => import('../trade-panel/trade-panel.tsx'), { export: 'TradePanel' });

export const OpenTrade = (props: Pick<RoomControls, 'building' | 'room' | 'trade'>) => {
  const sides = followSource(props.trade.trade, ({ ownSide, partnerSide }) =>
    ownSide && partnerSide ? { ownSide, partnerSide } : undefined,
  );
  return (
    <LoadedPanel>
      <Show when={sides()}>
        {(shown) => (
          <TradePanel
            room={props.room}
            building={props.building}
            controls={props.trade}
            ownSide={shown().ownSide}
            partnerSide={shown().partnerSide}
          />
        )}
      </Show>
    </LoadedPanel>
  );
};
