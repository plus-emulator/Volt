import type { Player, Room, RoomVisit } from '@volt/world';
import { type Accessor, lazy } from 'solid-js';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CameraControls } from '../camera-controls.ts';
import type { CatalogueControls, WarehouseCatalogueControls } from '../catalogue-controls.ts';
import type { FigureControls } from '../figure-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { EffectControls } from '../effect-controls.ts';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import type { GroupControls } from '../group-controls.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import type { HabboPageControls } from '../habbo-page-controls.ts';
import type { MarketplaceControls } from '../marketplace-controls.ts';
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
import { PurseCard } from '../purse-card/purse-card.tsx';
import { TargetedOfferBar } from '../targeted-offer-bar/targeted-offer-bar.tsx';
import { HotelToolbar } from './hotel-toolbar.tsx';
import { OpenFigure } from './open-figure.tsx';
import { OpenFriends } from './open-friends.tsx';
import { OpenInventory } from './open-inventory.tsx';
import { OpenFinishedQuest, OpenQuest } from './open-quest.tsx';
import { OpenSettings } from './open-settings.tsx';
import { OpenShop } from './open-shop.tsx';
import { OpenTargetedOffer } from './open-targeted-offer.tsx';
import { createOpenPanels } from './create-open-panels.ts';
import { OpenPanel } from './open-panel.tsx';
import type { PanelName, PanelRequest } from './panel-names.ts';
import { PlayerPanels } from './player-panels.tsx';
import { RoomPanels } from './room-panels.tsx';

const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

interface HotelPanelsProps {
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly camera: CameraControls;
  readonly figure: FigureControls;
  readonly companions: CompanionControls;
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly effects: EffectControls;
  readonly groups: GroupControls;
  readonly habbicons: HabbiconControls;
  readonly habboPages: HabboPageControls;
  readonly logoutUrl: string | undefined;
  readonly market: MarketplaceControls;
  readonly navigation: NavigatorControls;
  readonly newThings: NewThingsControls;
  readonly openFloorPreview: FloorPreviewOpener;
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
  const findOpening = (name: PanelName) => openPanels().get(name);
  return (
    <>
      <PurseCard
        controls={props.shop}
        logoutUrl={props.logoutUrl}
        parts={props.contributions.parts.purse}
        progress={props.progress.progress}
        onTogglePanel={toggle}
        onOpenSettings={(section) => open('settings', section)}
      >
        <OpenQuest controls={props.progress} links={props.shop.links} />
        <TargetedOfferBar controls={props.shop.targeted} locateImage={props.shop.locateImage} />
      </PurseCard>
      <HotelToolbar {...props} openPanels={openPanels()} onToggle={toggle} onFindFriends={panels.findFriends} />
      <OpenFinishedQuest controls={props.progress} links={props.shop.links} />
      <OpenPanel opening={findOpening('navigator')}>
        <NavigatorPanel controls={props.navigation} ownership={props.ownership} onClose={() => toggle('navigator')} />
      </OpenPanel>
      <OpenShop
        controls={props.shop}
        opening={props.building.isCarrying() ? undefined : findOpening('catalogue')}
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
      <PlayerPanels {...props} openPanels={openPanels()} onToggle={toggle} />
      <RoomPanels {...props} openPanels={openPanels()} onToggle={toggle} />
    </>
  );
};
