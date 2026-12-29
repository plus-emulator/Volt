import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { WiredChestControls } from '../wired-chest-controls.ts';

const ChestPanel = lazy(() => import('../chest-panel/chest-panel.tsx'), { export: 'ChestPanel' });
const ContractPanel = lazy(() => import('../contract-panel/contract-panel.tsx'), { export: 'ContractPanel' });
const WiredTradePanel = lazy(() => import('../wired-trade-panel/wired-trade-panel.tsx'), { export: 'WiredTradePanel' });
const RewardCard = lazy(() => import('../reward-card/reward-card.tsx'), { export: 'RewardCard' });

export const OpenChests = (props: { readonly controls: WiredChestControls }) => {
  const { building, chests, trading } = props.controls;
  const content = followSource(chests, (source) => source.content);
  return (
    <>
      <Show when={content().chest}>
        {(opened) => (
          <LoadedPanel when={opened().furnitureId} isKeyed>
            <ChestPanel controls={props.controls} chest={opened()} />
          </LoadedPanel>
        )}
      </Show>
      <Show when={content().trade}>
        {(running) => (
          <LoadedPanel when={running().terms} isKeyed>
            <WiredTradePanel controls={props.controls} trade={running()} />
          </LoadedPanel>
        )}
      </Show>
      <LoadedPanel when={content().shownReward} isKeyed>
        {(shown) => (
          <RewardCard
            reward={shown()}
            loadDescriber={building.loadDescriber}
            onClose={() => trading.showReward(undefined)}
          />
        )}
      </LoadedPanel>
      <LoadedPanel when={content().contract} isKeyed>
        {(opened) => <ContractPanel controls={props.controls} contract={opened()} />}
      </LoadedPanel>
    </>
  );
};
