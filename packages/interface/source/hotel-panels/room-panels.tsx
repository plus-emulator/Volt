import type { Player, RoomVisit } from '@volt/world';
import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { CameraControls } from '../camera-controls.ts';
import type { CatalogueControls, WarehouseCatalogueControls } from '../catalogue-controls.ts';
import type { FloorPreviewOpener } from '../floor-preview.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { type ChooserSources, OpenChoosers } from './open-choosers.tsx';
import type { PanelName } from './panel-names.ts';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const CameraPanel = lazy(() => import('../camera-panel/camera-panel.tsx'), { export: 'CameraPanel' });
const FloorEditor = lazy(() => import('../floor-editor/floor-editor.tsx'), { export: 'FloorEditor' });
const RoomPanel = lazy(() => import('../room-panel/room-panel.tsx'), { export: 'RoomPanel' });
const WiredMenuPanel = lazy(() => import('../wired-menu-panel/wired-menu-panel.tsx'), { export: 'WiredMenuPanel' });

interface RoomPanelsProps extends ChooserSources {
  readonly camera: CameraControls;
  readonly findSection: (name: PanelName) => string | undefined;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly navigation: NavigatorControls;
  readonly openFloorPreview: FloorPreviewOpener;
  readonly ownership: OwnershipControls;
  readonly player: Player;
  readonly reputation: RoomReputationControls;
  readonly safety: SafetyControls;
  readonly shop: CatalogueControls;
  readonly warehouse: WarehouseCatalogueControls;
  readonly wiredMenu: WiredMenuControls;
  readonly visit: RoomVisit;
}

const OpenWarehouse = (props: Pick<RoomPanelsProps, 'building' | 'openPanels' | 'onToggle' | 'warehouse'>) => {
  const { isChoosing, stopChoosing } = props.warehouse.warehouse;
  const close = (): void => {
    if (isChoosing()) stopChoosing();
    else props.onToggle('warehouse');
  };
  return (
    <LoadedPanel>
      <Show when={(isChoosing() || props.openPanels.has('warehouse')) && !props.building.isCarrying()}>
        <CataloguePanel controls={props.warehouse} onClose={close} />
      </Show>
    </LoadedPanel>
  );
};

export const RoomPanels = (props: RoomPanelsProps) => (
  <Show when={props.visit.phase === 'inside'}>
    <LoadedPanel>
      <Show when={props.openPanels.has('camera')}>
        <CameraPanel controls={props.camera} room={props.room} onClose={() => props.onToggle('camera')} />
      </Show>
    </LoadedPanel>
    <LoadedPanel>
      <Show when={props.openPanels.has('room')}>
        <RoomPanel
          {...props}
          events={props.shop.events}
          onOpenChatHistory={() => props.onToggle('safety')}
          onReport={() => props.safety.reports.start({ kind: 'room', roomId: props.visit.roomId })}
          onEditFloor={() => props.onToggle('floor')}
          onClose={() => props.onToggle('room')}
        />
      </Show>
    </LoadedPanel>
    <LoadedPanel>
      <Show when={props.openPanels.has('floor')}>
        <FloorEditor
          controls={props.ownership}
          openFloorPreview={props.openFloorPreview}
          player={props.player}
          room={props.room}
          onClose={() => props.onToggle('floor')}
        />
      </Show>
    </LoadedPanel>
    <LoadedPanel>
      <Show when={props.openPanels.has('wired')}>
        <WiredMenuPanel
          controls={props.wiredMenu}
          wantedPage={props.findSection('wired')}
          onClose={() => props.onToggle('wired')}
        />
      </Show>
    </LoadedPanel>
    <OpenWarehouse {...props} />
    <OpenChoosers {...props} />
  </Show>
);
