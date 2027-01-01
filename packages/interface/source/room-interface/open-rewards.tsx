import { For, lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PanelCall } from '../panel/panel-call.ts';

const RewardPanel = lazy(() => import('../reward-panel/reward-panel.tsx'), { export: 'RewardPanel' });

interface OpenRewardsProps {
  readonly controls: Pick<HotelControls, 'announcements' | 'building' | 'links'>;
}

export const OpenRewards = (props: OpenRewardsProps) => (
  <For each={props.controls.announcements.rewardWindows.opened()} keyed={({ reward }) => reward}>
    {(shown) => (
      <PanelCall value={() => shown().calls}>
        <LoadedPanel when>
          <RewardPanel
            reward={shown().reward}
            slot={shown().slot}
            loadDescriber={props.controls.building.loadDescriber}
            links={props.controls.links}
            onClose={() => props.controls.announcements.rewardWindows.close(shown().reward)}
          />
        </LoadedPanel>
      </PanelCall>
    )}
  </For>
);
