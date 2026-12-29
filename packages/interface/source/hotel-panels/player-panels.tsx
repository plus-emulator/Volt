import type { Player } from '@volt/world';
import { lazy, Loading, Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { OpenProgress } from './open-progress.tsx';
import { OpenSnowstorm } from './open-snowstorm.tsx';
import type { PanelName, PanelToggles } from './panel-names.ts';

const EarningsPanel = lazy(() => import('../earnings-panel/earnings-panel.tsx'), { export: 'EarningsPanel' });
const GroupsPanel = lazy(() => import('../groups-panel/groups-panel.tsx'), { export: 'GroupsPanel' });
const HabbiconPanel = lazy(() => import('../habbicon-panel/habbicon-panel.tsx'), { export: 'HabbiconPanel' });
const SafetyPanel = lazy(() => import('../safety-panel/safety-panel.tsx'), { export: 'SafetyPanel' });

interface PlayerPanelsProps extends PanelToggles {
  readonly groups: GroupControls;
  readonly habbicons: HabbiconControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly safety: SafetyControls;
  readonly snowstorm: SnowstormControls;
  readonly view: RoomView;
  readonly findSection: (name: PanelName) => string | undefined;
}

export const PlayerPanels = (props: PlayerPanelsProps) => (
  <>
    <Loading>
      <Show when={props.openPanels.has('groups')}>
        <GroupsPanel controls={props.groups} onClose={() => props.onToggle('groups')} />
      </Show>
    </Loading>
    <Loading>
      <Show when={props.openPanels.has('habbicons')}>
        <HabbiconPanel controls={props.habbicons} onClose={() => props.onToggle('habbicons')} />
      </Show>
    </Loading>
    <OpenProgress
      {...props}
      isOpen={props.openPanels.has('progress')}
      wantedSection={props.findSection('progress')}
      onClose={() => props.onToggle('progress')}
    />
    <Loading>
      <Show when={props.openPanels.has('earnings')}>
        <EarningsPanel controls={props.progress} onClose={() => props.onToggle('earnings')} />
      </Show>
    </Loading>
    <Loading>
      <Show when={props.openPanels.has('safety')}>
        <SafetyPanel controls={props.safety} player={props.player} onClose={() => props.onToggle('safety')} />
      </Show>
    </Loading>
    <OpenSnowstorm
      controls={props.snowstorm}
      isOpen={props.openPanels.has('snowstorm')}
      onClose={() => {
        if (props.openPanels.has('snowstorm')) props.onToggle('snowstorm');
      }}
    />
  </>
);
