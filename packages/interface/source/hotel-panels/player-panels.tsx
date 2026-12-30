import type { Player } from '@volt/world';
import { lazy } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { HabboPageControls } from '../habbo-page-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { OpenProgress } from './open-progress.tsx';
import { OpenSnowstorm } from './open-snowstorm.tsx';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from './panel-names.ts';

const CalendarPanel = lazy(() => import('../calendar-panel/calendar-panel.tsx'), { export: 'CalendarPanel' });
const ClubCenter = lazy(() => import('../club-center/club-center.tsx'), { export: 'ClubCenter' });
const DragonAdoptionPanel = lazy(() => import('../dragon-adoption-panel/dragon-adoption-panel.tsx'), {
  export: 'DragonAdoptionPanel',
});
const EarningsPanel = lazy(() => import('../earnings-panel/earnings-panel.tsx'), { export: 'EarningsPanel' });
const GroupsPanel = lazy(() => import('../groups-panel/groups-panel.tsx'), { export: 'GroupsPanel' });
const HabboPagePanel = lazy(() => import('../habbo-page-panel/habbo-page-panel.tsx'), { export: 'HabboPagePanel' });
const HabbiconPanel = lazy(() => import('../habbicon-panel/habbicon-panel.tsx'), { export: 'HabbiconPanel' });
const PastChatPanel = lazy(() => import('../past-chat-panel/past-chat-panel.tsx'), { export: 'PastChatPanel' });
const SafetyPanel = lazy(() => import('../safety-panel/safety-panel.tsx'), { export: 'SafetyPanel' });

interface PlayerPanelsProps extends PanelToggles {
  readonly groups: GroupControls;
  readonly habbicons: HabbiconControls;
  readonly habboPages: HabboPageControls;
  readonly navigation: NavigatorControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly safety: SafetyControls;
  readonly shop: CatalogueControls;
  readonly snowstorm: SnowstormControls;
  readonly view: RoomView;
}

export const PlayerPanels = (props: PlayerPanelsProps) => (
  <>
    <OpenPanel opening={props.openPanels.get('groups')}>
      <GroupsPanel
        controls={props.groups}
        onEnterRoom={props.navigation.enterRoom}
        onClose={() => props.onToggle('groups')}
      />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('habbicons')}>
      <HabbiconPanel controls={props.habbicons} onClose={() => props.onToggle('habbicons')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('habbo-page')}>
      <HabboPagePanel
        controls={props.habboPages}
        path={props.openPanels.get('habbo-page')?.section ?? ''}
        onClose={() => props.onToggle('habbo-page')}
      />
    </OpenPanel>
    <OpenProgress
      {...props}
      opening={props.openPanels.get('progress')}
      onOpenCalendar={() => {
        if (!props.openPanels.has('calendar')) props.onToggle('calendar');
      }}
      onClose={() => props.onToggle('progress')}
    />
    <OpenPanel opening={props.openPanels.get('calendar')}>
      <CalendarPanel controls={props.progress} onClose={() => props.onToggle('calendar')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('club')}>
      <ClubCenter controls={props.shop} player={props.player} onClose={() => props.onToggle('club')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('earnings')}>
      <EarningsPanel controls={props.progress} onClose={() => props.onToggle('earnings')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('safety')}>
      <SafetyPanel controls={props.safety} player={props.player} onClose={() => props.onToggle('safety')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('past-chat')}>
      <PastChatPanel controls={props.safety} player={props.player} onClose={() => props.onToggle('past-chat')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('dragon-adoption')}>
      <DragonAdoptionPanel
        controls={props.shop.dragonAdoption}
        openPreview={props.shop.openPreview}
        onClose={() => props.onToggle('dragon-adoption')}
      />
    </OpenPanel>
    <OpenSnowstorm
      controls={props.snowstorm}
      opening={props.openPanels.get('snowstorm')}
      onClose={() => {
        if (props.openPanels.has('snowstorm')) props.onToggle('snowstorm');
      }}
    />
  </>
);
