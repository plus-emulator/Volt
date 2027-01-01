import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { OpenEffects } from './open-effects.tsx';
import { OpenHelp } from './open-help.tsx';
import { OpenProgress } from './open-progress.tsx';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from './panel-names.ts';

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

export interface PlayerPanelsProps extends PanelToggles {
  readonly controls: HotelControls;
}

const SmallPlayerPanels = (props: PlayerPanelsProps) => (
  <>
    <OpenPanel opening={props.openPanels.get('change-name')}>
      <ChangeName
        avatar={props.controls.avatar}
        player={props.controls.player}
        onClose={() => props.onToggle('change-name')}
      />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('create-room')}>
      <CreatorPanel controls={props.controls.navigator} onClose={() => props.onToggle('create-room')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('favourites-full')}>
      <FavouritesFullCard onClose={() => props.onToggle('favourites-full')} />
    </OpenPanel>
  </>
);

export const PlayerPanels = (props: PlayerPanelsProps) => (
  <>
    <OpenPanel opening={props.openPanels.get('groups')}>
      <GroupsPanel
        controls={props.controls.groups}
        announcements={props.controls.announcements}
        player={props.controls.player}
        onEnterRoom={props.controls.navigator.enterRoom}
        onClose={() => props.onToggle('groups')}
      />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('habbicons')}>
      <HabbiconPanel controls={props.controls.habbicons} onClose={() => props.onToggle('habbicons')} />
    </OpenPanel>
    <OpenPanel opening={props.openPanels.get('habbo-page')}>
      <HabboPagePanel
        controls={props.controls.habboPages}
        path={props.openPanels.get('habbo-page')?.section ?? ''}
        onClose={() => props.onToggle('habbo-page')}
      />
    </OpenPanel>
    <OpenProgress controls={props.controls} openPanels={props.openPanels} onToggle={props.onToggle} />
    <OpenPanel opening={props.openPanels.get('club')}>
      <ClubCenter
        controls={props.controls.catalogue}
        badges={props.controls.badges}
        player={props.controls.player}
        onClose={() => props.onToggle('club')}
      />
    </OpenPanel>
    <OpenEffects controls={props.controls} openPanels={props.openPanels} onToggle={props.onToggle} />
    <OpenPanel opening={props.openPanels.get('earnings')}>
      <EarningsPanel controls={props.controls.progress} onClose={() => props.onToggle('earnings')} />
    </OpenPanel>
    <SmallPlayerPanels controls={props.controls} openPanels={props.openPanels} onToggle={props.onToggle} />
    <OpenHelp controls={props.controls} openPanels={props.openPanels} onToggle={props.onToggle} />
    <OpenPanel opening={props.openPanels.get('dragon-adoption')}>
      <DragonAdoptionPanel
        controls={props.controls.catalogue.dragonAdoption}
        onClose={() => props.onToggle('dragon-adoption')}
      />
    </OpenPanel>
  </>
);
