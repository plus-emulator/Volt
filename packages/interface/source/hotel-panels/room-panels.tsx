import type { Room, RoomVisit } from '@volt/world';
import { lazy, Loading, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import type { BuildingControls } from '../building-controls.ts';
import type { WarehouseCatalogueControls } from '../catalogue-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { PanelName } from './panel-buttons.tsx';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const ActionPanel = lazy(() => import('../action-panel/action-panel.tsx'), { export: 'ActionPanel' });
const RoomPanel = lazy(() => import('../room-panel/room-panel.tsx'), { export: 'RoomPanel' });

interface RoomPanelsProps {
  readonly avatar: AvatarControls;
  readonly groups: GroupControls;
  readonly navigation: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly room: Room;
  readonly building: BuildingControls;
  readonly warehouse: WarehouseCatalogueControls;
  readonly visit: RoomVisit;
  readonly openPanels: ReadonlySet<PanelName>;
  readonly onToggle: (name: PanelName) => void;
}

const OpenWarehouse = (props: Pick<RoomPanelsProps, 'building' | 'openPanels' | 'onToggle' | 'warehouse'>) => {
  const { isChoosing, stopChoosing } = props.warehouse.warehouse;
  const close = (): void => {
    if (isChoosing()) stopChoosing();
    else props.onToggle('warehouse');
  };
  return (
    <Loading>
      <Show when={(isChoosing() || props.openPanels.has('warehouse')) && !props.building.isCarrying()}>
        <CataloguePanel controls={props.warehouse} onClose={close} />
      </Show>
    </Loading>
  );
};

export const RoomPanels = (props: RoomPanelsProps) => (
  <Show when={props.visit.phase === 'inside'}>
    <Loading>
      <Show when={props.openPanels.has('actions')}>
        <ActionPanel avatar={props.avatar} onClose={() => props.onToggle('actions')} />
      </Show>
    </Loading>
    <Loading>
      <Show when={props.openPanels.has('room')}>
        <RoomPanel
          groups={props.groups}
          navigation={props.navigation}
          ownership={props.ownership}
          room={props.room}
          onClose={() => props.onToggle('room')}
        />
      </Show>
    </Loading>
    <OpenWarehouse {...props} />
  </Show>
);
