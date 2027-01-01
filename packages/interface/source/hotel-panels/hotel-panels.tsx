import type { Player, Room, RoomVisit } from '@volt/world';
import { type Accessor, createSignal, lazy } from 'solid-js';
import type { AnnouncementControls } from '../announcement-controls.ts';
import type { AvatarControls } from '../avatar-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CameraControls } from '../camera-controls.ts';
import type { CatalogueControls, WarehouseCatalogueControls } from '../catalogue-controls.ts';
import type { FigureControls } from '../figure-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { EffectControls } from '../effect-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { HabboPageControls } from '../habbo-page-controls.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import type { ModerationControls } from '../moderation-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { ProgressControls } from '../progress-controls.ts';
import type { RoomPicking } from '../room-picking.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import type { StaffControls } from '../staff-controls.ts';
import type { RoomSelection } from '../room-selection.ts';
import type { RoomView } from '../room-view.ts';
import type { TradeControls } from '../trade-controls.ts';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { HotelPurse } from './hotel-purse.tsx';
import { HotelToolbar } from './hotel-toolbar.tsx';
import { OpenFigure } from './open-figure.tsx';
import { OpenFriends } from './open-friends.tsx';
import { OpenInventory } from './open-inventory.tsx';
import { OpenSettings } from './open-settings.tsx';
import { OpenShop } from './open-shop.tsx';
import { OpenTargetedOffer } from './open-targeted-offer.tsx';
import { createOpenPanels } from './create-open-panels.ts';
import { OpenCreator } from './open-creator.tsx';
import { OpenNamedPanels } from './open-named-panels.tsx';
import { OpenPanel } from './open-panel.tsx';
import type { PanelName, PanelRequest } from './panel-names.ts';

const IS_COARSE = matchMedia('(pointer: coarse)').matches;

const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

interface HotelPanelsProps {
  readonly announcements: AnnouncementControls;
  readonly avatar: AvatarControls;
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly camera: CameraControls;
  readonly figure: FigureControls;
  readonly companions: CompanionControls;
  readonly clickAvatar: (roomIndex: number) => void;
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly effects: EffectControls;
  readonly groups: GroupControls;
  readonly habbicons: HabbiconControls;
  readonly habboPages: HabboPageControls;
  readonly loadPanelCommands: () => void;
  readonly logoutUrl: string | undefined;
  readonly market: MarketplaceControls;
  readonly moderation: ModerationControls;
  readonly navigation: NavigatorControls;
  readonly newThings: NewThingsControls;
  readonly ownership: OwnershipControls;
  readonly panelRequest: Accessor<PanelRequest | undefined>;
  readonly picking: RoomPicking;
  readonly player: Player;
  readonly preferences: PreferenceControls;
  readonly profile: ProfileControls;
  readonly progress: ProgressControls;
  readonly reputation: RoomReputationControls;
  readonly room: Room;
  readonly safety: SafetyControls;
  readonly snowstorm: SnowstormControls;
  readonly staff: StaffControls;
  readonly selection: RoomSelection;
  readonly shop: CatalogueControls;
  readonly canBuild: boolean;
  readonly trade: TradeControls;
  readonly view: RoomView;
  readonly visit: RoomVisit;
  readonly warehouse: WarehouseCatalogueControls;
  readonly wiredMenu: WiredMenuControls;
}

export const HotelPanels = (props: HotelPanelsProps) => {
  const panels = createOpenPanels(props);
  const { open, openPanels, toggle } = panels;
  const [isShopWaiting, setIsShopWaiting] = createSignal(false);
  const isShopAside = () => props.building.isCarrying() && (IS_COARSE || !props.building.furnitureTaker());
  const findOpening = (name: PanelName) => openPanels().get(name);
  return (
    <>
      <HotelPurse {...props} panels={panels} />
      <HotelToolbar
        {...props}
        isShopWaiting={isShopWaiting()}
        openPanels={openPanels()}
        onApproach={panels.approach}
        onToggle={toggle}
        onFindFriends={panels.findFriends}
      />
      <OpenPanel opening={findOpening('navigator')}>
        <NavigatorPanel controls={props.navigation} ownership={props.ownership} onClose={() => toggle('navigator')} />
      </OpenPanel>
      <OpenCreator controls={props.navigation} />
      <OpenShop
        controls={props.shop}
        opening={findOpening('catalogue')}
        isAside={isShopAside()}
        onWait={setIsShopWaiting}
        onClose={() => toggle('catalogue')}
      />
      <OpenTargetedOffer controls={props.shop} />
      <OpenInventory
        {...props}
        wiredChests={props.wiredMenu.chests}
        opening={findOpening('inventory')}
        onOpenShop={() => open('catalogue')}
        onStartTrade={() => open('inventory', 'furniture')}
        onClose={() => toggle('inventory')}
      />
      <OpenFigure {...props} opening={findOpening('figure')} onClose={() => toggle('figure')} />
      <OpenFriends {...props} panels={panels} />
      <OpenSettings
        controls={props.preferences}
        contributions={props.contributions}
        opening={findOpening('settings')}
        onClose={() => toggle('settings')}
      />
      <OpenNamedPanels {...props} openPanels={openPanels()} onToggle={toggle} />
    </>
  );
};
