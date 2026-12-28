import type { RoomVisit } from '@volt/world';
import { createSignal, For, lazy, Loading, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { Toolbar } from '../toolbar/toolbar.tsx';

const ActionPanel = lazy(() => import('../action-panel/action-panel.tsx'), { export: 'ActionPanel' });
const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const InventoryPanel = lazy(() => import('../inventory-panel/inventory-panel.tsx'), { export: 'InventoryPanel' });
const NavigatorPanel = lazy(() => import('../navigator-panel/navigator-panel.tsx'), { export: 'NavigatorPanel' });

interface HotelPanelsProps {
  readonly avatar: AvatarControls;
  readonly building: BuildingControls;
  readonly navigation: NavigatorControls;
  readonly shop: CatalogueControls;
  readonly canBuild: boolean;
  readonly visit: RoomVisit;
}

type PanelName = 'navigator' | 'catalogue' | 'inventory' | 'actions';

const PANEL_BUTTONS: readonly { readonly name: PanelName; readonly title: string }[] = [
  { name: 'navigator', title: 'Rooms' },
  { name: 'catalogue', title: 'Shop' },
  { name: 'inventory', title: 'Inventory' },
  { name: 'actions', title: 'Actions' },
];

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
        <For each={PANEL_BUTTONS}>
          {({ name, title }) => (
            <PushButton isPressed={isOpen(name)} onPress={() => toggle(name)}>
              {title}
            </PushButton>
          )}
        </For>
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
          <InventoryPanel building={props.building} canBuild={props.canBuild} onClose={() => toggle('inventory')} />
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
