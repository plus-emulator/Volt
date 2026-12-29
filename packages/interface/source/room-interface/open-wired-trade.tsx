import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

const WiredTradePanel = lazy(() => import('../wired-trade-panel/wired-trade-panel.tsx'), { export: 'WiredTradePanel' });
const RewardCard = lazy(() => import('../reward-card/reward-card.tsx'), { export: 'RewardCard' });

export const OpenWiredTrade = (props: { readonly controls: WiredChestControls }) => {
  const { building, chests, trading } = props.controls;
  const trade = followSource(chests, ({ content }) => content.trade);
  const reward = followSource(chests, ({ content }) => content.shownReward);
  return (
    <>
      <Show when={trade()}>
        {(running) => (
          <LoadedPanel when={running().terms} isKeyed>
            <WiredTradePanel controls={props.controls} trade={running()} />
          </LoadedPanel>
        )}
      </Show>
      <LoadedPanel when={reward()} isKeyed>
        {(shown) => (
          <RewardCard
            reward={shown()}
            loadDescriber={building.loadDescriber}
            onClose={() => trading.showReward(undefined)}
          />
        )}
      </LoadedPanel>
    </>
  );
};
