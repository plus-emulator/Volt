import { For, lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PanelCall } from '../panel/panel-call.ts';
import type { RewardWindows } from '../reward-panel/create-reward-windows.ts';

const RewardPanel = lazy(() => import('../reward-panel/reward-panel.tsx'), { export: 'RewardPanel' });

interface OpenRewardsProps {
  readonly windows: RewardWindows;
  readonly controls: HotelControls;
}

export const OpenRewards = (props: OpenRewardsProps) => (
  <For each={props.windows.opened()} keyed={({ reward }) => reward}>
    {(shown) => (
      <PanelCall value={() => shown().calls}>
        <LoadedPanel when>
          <RewardPanel
            reward={shown().reward}
            slot={shown().slot}
            loadDescriber={props.controls.building.loadDescriber}
            links={props.controls.links}
            onClose={() => props.windows.close(shown().reward)}
          />
        </LoadedPanel>
      </PanelCall>
    )}
  </For>
);
