import type { Player, Room, RoomVisit } from '@volt/world';
import { createSignal, lazy, Loading, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { FigureControls } from '../figure-controls.ts';
import type { CompanionControls } from '../companion-controls.ts';
import type { Contributions } from '../contributions.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import type { RoomView } from '../room-view.ts';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { OpenFigure } from './open-figure.tsx';
import { OpenSettings, SettingsButton } from './open-settings.tsx';
import { PanelButtons, type PanelName } from './panel-buttons.tsx';
import { RoomButtons } from './room-buttons.tsx';
import { RoomPanels } from './room-panels.tsx';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const FriendsPanel = lazy(() => import('../friends-panel/friends-panel.tsx'), { export: 'FriendsPanel' });
const InventoryPanel = lazy(() => import('../inventory-panel/inventory-panel.tsx'), { export: 'InventoryPanel' });
const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

interface HotelPanelsProps {
  readonly avatar: AvatarControls;
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly figure: FigureControls;
  readonly companions: CompanionControls;
  readonly contributions: Contributions;
  readonly friends: FriendsControls;
  readonly navigation: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly room: Room;
  readonly shop: CatalogueControls;
  readonly canBuild: boolean;
  readonly view: RoomView;
  readonly visit: RoomVisit;
  readonly warehouse: CatalogueControls;
}

const NAVIGATOR_ONLY: ReadonlySet<PanelName> = new Set(['navigator']);

export const HotelPanels = (props: HotelPanelsProps) => {
  const [openPanels, setOpenPanels] = createSignal<ReadonlySet<PanelName>>((panels) =>
    props.visit.phase === 'outside' ? new Set(panels).add('navigator') : new Set(panels).difference(NAVIGATOR_ONLY),
  );
  const isOpen = (name: PanelName): boolean => openPanels().has(name);
  const toggle = (name: PanelName): void => {
    setOpenPanels((panels) => panels.symmetricDifference(new Set([name])));
  };
  return (
    <>
      <Toolbar>
        <PanelButtons friends={props.friends} openPanels={openPanels()} onToggle={toggle} />
        <ContributedButtons buttons={props.contributions.toolbarButtons} />
        <SettingsButton settings={props.contributions.settings} openPanels={openPanels()} onToggle={toggle} />
        <RoomButtons {...props} openPanels={openPanels()} onToggle={toggle} />
      </Toolbar>
      <Loading>
        <Show when={isOpen('navigator')}>
          <NavigatorPanel controls={props.navigation} onClose={() => toggle('navigator')} />
        </Show>
      </Loading>
      <Loading>
        <Show when={isOpen('catalogue') && !props.building.isCarrying()}>
          <CataloguePanel controls={props.shop} onClose={() => toggle('catalogue')} />
        </Show>
      </Loading>
      <Loading>
        <Show when={isOpen('inventory') && !props.building.isCarrying()}>
          <InventoryPanel {...props} loadFigureImage={props.view.loadFigureImage} onClose={() => toggle('inventory')} />
        </Show>
      </Loading>
      <OpenFigure controls={props.figure} isOpen={isOpen('figure')} onClose={() => toggle('figure')} />
      <Loading>
        <Show when={isOpen('friends')}>
          <FriendsPanel
            controls={props.friends}
            contributions={props.contributions}
            onOpenProfile={props.profile.open}
            loadPortrait={props.view.loadPortrait}
            onClose={() => toggle('friends')}
          />
        </Show>
      </Loading>
      <OpenSettings settings={props.contributions.settings} openPanels={openPanels()} onToggle={toggle} />
      <RoomPanels {...props} openPanels={openPanels()} onToggle={toggle} />
    </>
  );
};
