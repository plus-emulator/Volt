import type { Player, RoomVisit } from '@volt/world';
import { createSignal, lazy, Loading, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import type { BadgeControls } from '../badge-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { ProfileControls } from '../profile-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { Toolbar } from '../toolbar/toolbar.tsx';
import { PanelButtons, type PanelName } from './panel-buttons.tsx';

const ActionPanel = lazy(() => import('../action-panel/action-panel.tsx'), { export: 'ActionPanel' });
const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const FriendsPanel = lazy(() => import('../friends-panel/friends-panel.tsx'), { export: 'FriendsPanel' });
const InventoryPanel = lazy(() => import('../inventory-panel/inventory-panel.tsx'), { export: 'InventoryPanel' });
const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

interface HotelPanelsProps {
  readonly avatar: AvatarControls;
  readonly badges: BadgeControls;
  readonly building: BuildingControls;
  readonly friends: FriendsControls;
  readonly navigation: NavigatorControls;
  readonly player: Player;
  readonly profile: ProfileControls;
  readonly shop: CatalogueControls;
  readonly canBuild: boolean;
  readonly view: RoomView;
  readonly visit: RoomVisit;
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
        <Show when={props.visit.phase !== 'outside'}>
          <PushButton onPress={props.navigation.leaveRoom}>Leave</PushButton>
        </Show>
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
          <InventoryPanel {...props} onClose={() => toggle('inventory')} />
        </Show>
      </Loading>
      <Loading>
        <Show when={isOpen('friends')}>
          <FriendsPanel
            controls={props.friends}
            onOpenProfile={props.profile.open}
            loadPortrait={props.view.loadPortrait}
            onClose={() => toggle('friends')}
          />
        </Show>
      </Loading>
      <Loading>
        <Show when={isOpen('actions') && props.visit.phase === 'inside'}>
          <ActionPanel avatar={props.avatar} onClose={() => toggle('actions')} />
        </Show>
      </Loading>
    </>
  );
};
