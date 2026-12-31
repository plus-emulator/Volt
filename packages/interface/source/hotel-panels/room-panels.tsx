import { chooseVisitedRoom, type Player, type RoomVisit } from '@volt/world';
import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { PanelCall } from '../panel/panel-call.ts';
import type { CameraControls } from '../camera-controls.ts';
import type { CatalogueControls, WarehouseCatalogueControls } from '../catalogue-controls.ts';
import type { FriendsControls } from '../friends-controls.ts';
import type { GroupControls } from '../group-controls.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import type { OwnershipControls } from '../ownership-controls.ts';
import type { RoomReputationControls } from '../room-reputation-controls.ts';
import type { SafetyControls } from '../safety-controls.ts';
import type { WiredMenuControls } from '../wired-menu-controls.ts';
import { SetAside } from '../set-aside/set-aside.tsx';
import { type ChooserSources, OpenChoosers } from './open-choosers.tsx';
import { OpenPanel } from './open-panel.tsx';

const CataloguePanel = lazy(() => import('../catalogue-panel/catalogue-panel.tsx'), { export: 'CataloguePanel' });
const CameraPanel = lazy(() => import('../camera-panel/camera-panel.tsx'), { export: 'CameraPanel' });
const ShareRoomPanel = lazy(() => import('../share-room-panel/share-room-panel.tsx'), { export: 'ShareRoomPanel' });
const RoomPictureCamera = lazy(() => import('../camera-panel/room-picture-camera.tsx'), {
  export: 'RoomPictureCamera',
});
const DonationWindow = lazy(() => import('../donation-window/donation-window.tsx'), { export: 'DonationWindow' });
const FloorEditor = lazy(() => import('../floor-editor/floor-editor.tsx'), { export: 'FloorEditor' });
const RoomPanel = lazy(() => import('../room-panel/room-panel.tsx'), { export: 'RoomPanel' });
const WiredMenuPanel = lazy(() => import('../wired-menu-panel/wired-menu-panel.tsx'), { export: 'WiredMenuPanel' });

interface RoomPanelsProps extends ChooserSources {
  readonly camera: CameraControls;
  readonly friends: FriendsControls;
  readonly groups: GroupControls;
  readonly navigation: NavigatorControls;
  readonly ownership: OwnershipControls;
  readonly player: Player;
  readonly reputation: RoomReputationControls;
  readonly safety: SafetyControls;
  readonly shop: CatalogueControls;
  readonly warehouse: WarehouseCatalogueControls;
  readonly wiredMenu: WiredMenuControls;
  readonly visit: RoomVisit;
}

interface WarehouseWindowProps extends Pick<RoomPanelsProps, 'building' | 'warehouse'> {
  readonly onClose: () => void;
}

const WarehouseWindow = (props: WarehouseWindowProps) => (
  <SetAside isAside={props.building.isCarrying()}>
    <CataloguePanel controls={props.warehouse} onClose={props.onClose} />
  </SetAside>
);

const OpenWarehouse = (props: Pick<RoomPanelsProps, 'building' | 'openPanels' | 'onToggle' | 'warehouse'>) => {
  const { isChoosing, stopChoosing } = props.warehouse.warehouse;
  const close = (): void => {
    if (isChoosing()) stopChoosing();
    else props.onToggle('warehouse');
  };
  return (
    <PanelCall value={() => props.openPanels.get('warehouse')}>
      <LoadedPanel when={isChoosing() || props.openPanels.has('warehouse')}>
        <WarehouseWindow building={props.building} warehouse={props.warehouse} onClose={close} />
      </LoadedPanel>
    </PanelCall>
  );
};

const OpenRoomPanel = (props: RoomPanelsProps) => {
  const close = (): void => props.onToggle('room');
  const closeAfter = (run: () => void) => (): void => {
    run();
    close();
  };
  return (
    <OpenPanel opening={props.openPanels.get('room')}>
      <RoomPanel
        {...props}
        wantedPage={props.openPanels.get('room')?.section}
        onOpenCamera={closeAfter(() => {
          if (!props.openPanels.has('room-picture')) props.onToggle('room-picture');
        })}
        onReport={closeAfter(() => props.safety.reports.start(chooseVisitedRoom(props.visit)))}
        onEditFloor={closeAfter(() => {
          if (!props.openPanels.has('floor')) props.onToggle('floor');
        })}
        onClose={close}
      />
    </OpenPanel>
  );
};

export const RoomPanels = (props: RoomPanelsProps) => (
  <>
    <OpenWarehouse {...props} />
    <Show when={props.visit.phase === 'inside'}>
      <OpenPanel opening={props.openPanels.get('camera')}>
        <CameraPanel controls={props.camera} onClose={() => props.onToggle('camera')} />
      </OpenPanel>
      <OpenPanel opening={props.openPanels.get('share-room')}>
        <ShareRoomPanel roomId={props.visit.roomId} onClose={() => props.onToggle('share-room')} />
      </OpenPanel>
      <OpenPanel opening={props.openPanels.get('room-picture')}>
        <RoomPictureCamera controls={props.camera} onClose={() => props.onToggle('room-picture')} />
      </OpenPanel>
      <OpenRoomPanel {...props} />
      <OpenPanel opening={props.openPanels.get('floor')}>
        <FloorEditor
          controls={props.ownership}
          player={props.player}
          room={props.room}
          onClose={() => props.onToggle('floor')}
        />
      </OpenPanel>
      <OpenPanel opening={props.openPanels.get('wired')}>
        <WiredMenuPanel
          controls={props.wiredMenu}
          opening={props.openPanels.get('wired')}
          onClose={() => props.onToggle('wired')}
        />
      </OpenPanel>
      <OpenPanel opening={props.openPanels.get('donation')}>
        <DonationWindow controls={props.wiredMenu.chests} onClose={() => props.onToggle('donation')} />
      </OpenPanel>
      <OpenChoosers {...props} />
    </Show>
  </>
);
