import type { Player, Room, RoomVisit } from '@volt/world';
import { type Accessor, lazy, Loading, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CameraControls } from '../camera-controls.ts';
import type { CatalogueControls, WarehouseCatalogueControls } from '../catalogue-controls.ts';
import type { FigureControls } from '../figure-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import type { GroupControls } from '../group-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { StaffControls } from '../staff-controls.ts';
import type { RoomView } from '../room-view.ts';
import { PurseCard } from '../purse-card/purse-card.tsx';
import { HotelToolbar } from './hotel-toolbar.tsx';
import { OpenFigure } from './open-figure.tsx';
import { OpenFriends } from './open-friends.tsx';
import { OpenProgress } from './open-progress.tsx';
import { OpenInventory } from './open-inventory.tsx';
import { OpenSettings } from './open-settings.tsx';
import { OpenShop } from './open-shop.tsx';
import { OpenTargetedOffer } from './open-targeted-offer.tsx';
import { createOpenPanels } from './create-open-panels.ts';
import type { PanelName, PanelRequest } from './panel-names.ts';
import { RoomPanels } from './room-panels.tsx';

const GroupsPanel = lazy(() => import('../groups-panel/groups-panel.tsx'), { export: 'GroupsPanel' });
const HabbiconPanel = lazy(() => import('../habbicon-panel/habbicon-panel.tsx'), { export: 'HabbiconPanel' });
const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });
const SafetyPanel = lazy(() => import('../safety-panel/safety-panel.tsx'), { export: 'SafetyPanel' });

interface HotelPanelsProps {
  readonly avatar: AvatarControls;
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly camera: CameraControls;
  readonly figure: FigureControls;
  readonly companions: CompanionControls;
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly habbicons: HabbiconControls;
  readonly market: MarketplaceControls;
  readonly navigation: NavigatorControls;
  readonly openFloorPreview: FloorPreviewOpener;
  readonly ownership: OwnershipControls;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly player: Player;
  readonly preferences: PreferenceControls;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly room: Room;
  readonly safety: SafetyControls;
  readonly staff: StaffControls;
  readonly shop: CatalogueControls;
  readonly canBuild: boolean;
  readonly view: RoomView;
  readonly visit: RoomVisit;
  readonly warehouse: WarehouseCatalogueControls;
}

export const HotelPanels = (props: HotelPanelsProps) => {
  const { openPanels, toggle } = createOpenPanels(props);
  const isOpen = (name: PanelName): boolean => openPanels().has(name);
  return (
    <>
      <PurseCard controls={props.shop} parts={props.contributions.parts.purse} onTogglePanel={toggle} />
      <HotelToolbar {...props} openPanels={openPanels()} onToggle={toggle} />
      <Loading>
        <Show when={isOpen('navigator')}>
          <NavigatorPanel controls={props.navigation} onClose={() => toggle('navigator')} />
        </Show>
      </Loading>
      <OpenShop
        controls={props.shop}
        isOpen={isOpen('catalogue') && !props.building.isCarrying()}
        onClose={() => toggle('catalogue')}
      />
      <OpenTargetedOffer controls={props.shop} />
      <OpenInventory {...props} isOpen={isOpen('inventory')} onClose={() => toggle('inventory')} />
      <OpenFigure controls={props.figure} isOpen={isOpen('figure')} onClose={() => toggle('figure')} />
      <OpenFriends {...props} isOpen={isOpen('friends')} onClose={() => toggle('friends')} />
      <OpenSettings
        controls={props.preferences}
        settings={props.contributions.settings}
        isOpen={isOpen('settings')}
        onClose={() => toggle('settings')}
      />
      <Loading>
        <Show when={isOpen('groups')}>
          <GroupsPanel controls={props.groups} onClose={() => toggle('groups')} />
        </Show>
      </Loading>
      <Loading>
        <Show when={isOpen('habbicons')}>
          <HabbiconPanel controls={props.habbicons} onClose={() => toggle('habbicons')} />
        </Show>
      </Loading>
      <OpenProgress {...props} isOpen={isOpen('progress')} onClose={() => toggle('progress')} />
      <Loading>
        <Show when={isOpen('safety')}>
          <SafetyPanel controls={props.safety} player={props.player} onClose={() => toggle('safety')} />
        </Show>
      </Loading>
      <RoomPanels {...props} openPanels={openPanels()} onToggle={toggle} />
    </>
  );
};
