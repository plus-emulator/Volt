import { lazy } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { HabboPageControls } from '../habbo-page-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomView } from '../room-view.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { OpenEffects, type OpenEffectsProps } from './open-effects.tsx';
import { OpenHelp } from './open-help.tsx';
import { OpenProgress } from './open-progress.tsx';
import { OpenPanel } from './open-panel.tsx';

const ChangeName = lazy(() => import('../change-name/change-name.tsx'), { export: 'ChangeName' });
const ClubCenter = lazy(() => import('../club-center/club-center.tsx'), { export: 'ClubCenter' });
const CreatorPanel = lazy(() => import('../navigator-panel/creator-panel.tsx'), { export: 'CreatorPanel' });
const DragonAdoptionPanel = lazy(() => import('../dragon-adoption-panel/dragon-adoption-panel.tsx'), {
  export: 'DragonAdoptionPanel',
});
const EarningsPanel = lazy(() => import('../earnings-panel/earnings-panel.tsx'), { export: 'EarningsPanel' });
const FavouritesFullCard = lazy(() => import('../navigator-alert/favourites-full-card.tsx'), {
  export: 'FavouritesFullCard',
});
const GroupsPanel = lazy(() => import('../groups-panel/groups-panel.tsx'), { export: 'GroupsPanel' });
const HabboPagePanel = lazy(() => import('../habbo-page-panel/habbo-page-panel.tsx'), { export: 'HabboPagePanel' });
const HabbiconPanel = lazy(() => import('../habbicon-panel/habbicon-panel.tsx'), { export: 'HabbiconPanel' });

export interface PlayerPanelsProps extends OpenEffectsProps {
  readonly announcements: AnnouncementControls;
  readonly avatar: AvatarControls;
  readonly groups: GroupControls;
  readonly habbicons: HabbiconControls;
  readonly habboPages: HabboPageControls;
  readonly navigation: NavigatorControls;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly safety: SafetyControls;
  readonly shop: CatalogueControls;
  readonly view: RoomView;
}

export const PlayerPanels = (props: PlayerPanelsProps) => (
  <>
    <OpenPanel opening={props.openPanels.get('groups')}>
      <GroupsPanel
        controls={props.groups}
        announcements={props.announcements}
        player={props.player}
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
    <OpenProgress {...props} />
    <OpenPanel opening={props.openPanels.get('change-name')}>
      <ChangeName avatar={props.avatar} player={props.player} onClose={() => props.onToggle('change-name')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('create-room')}>
      <CreatorPanel controls={props.navigation} onClose={() => props.onToggle('create-room')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('favourites-full')}>
      <FavouritesFullCard onClose={() => props.onToggle('favourites-full')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('club')}>
      <ClubCenter
        controls={props.shop}
        badges={props.progress.badges}
        player={props.player}
        onClose={() => props.onToggle('club')}
      />
    </OpenPanel>
    <OpenEffects {...props} />
    <OpenPanel opening={props.openPanels.get('earnings')}>
      <EarningsPanel controls={props.progress} onClose={() => props.onToggle('earnings')} />
    </OpenPanel>
    <OpenHelp {...props} />
    <OpenPanel opening={props.openPanels.get('dragon-adoption')}>
      <DragonAdoptionPanel controls={props.shop.dragonAdoption} onClose={() => props.onToggle('dragon-adoption')} />
    </OpenPanel>
  </>
);
