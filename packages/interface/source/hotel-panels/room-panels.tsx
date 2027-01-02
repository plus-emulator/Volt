import { createHelpOpener } from '../help-page-opener.ts';
import { chooseVisitedRoom, type RoomVisit } from '@volt/world';
import { lazy, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { OpenPanel } from './open-panel.tsx';
import type { PanelToggles } from '../panel-names.ts';

const CameraPanel = lazy(() => import('../camera-panel/camera-panel.tsx'), { export: 'CameraPanel' });
const ShareRoomPanel = lazy(() => import('../share-room-panel/share-room-panel.tsx'), { export: 'ShareRoomPanel' });
const RoomPictureCamera = lazy(() => import('../camera-panel/room-picture-camera.tsx'), {
  export: 'RoomPictureCamera',
});
const DonationWindow = lazy(() => import('../donation-window/donation-window.tsx'), { export: 'DonationWindow' });
const FloorEditor = lazy(() => import('../floor-editor/floor-editor.tsx'), { export: 'FloorEditor' });
const RaidProtectionWindow = lazy(() => import('../raid-protection/raid-protection-window.tsx'), {
  export: 'RaidProtectionWindow',
});
const RoomPanel = lazy(() => import('../room-panel/room-panel.tsx'), { export: 'RoomPanel' });
const VideoPanel = lazy(() => import('../video-panel/video-panel.tsx'), { export: 'VideoPanel' });
const WiredMenuPanel = lazy(() => import('../wired-menu-panel/wired-menu-panel.tsx'), { export: 'WiredMenuPanel' });

export interface RoomPanelsProps extends PanelToggles {
  readonly controls: HotelControls;
  readonly visit: RoomVisit;
}

const OpenRoomPanel = (props: RoomPanelsProps) => {
  const close = (): void => props.onToggle('room');
  const closeAfter = (run: () => void) => (): void => {
    run();
    close();
  };
  return (
    <OpenPanel name="room" opening={props.openPanels.get('room')}>
      <RoomPanel
        controls={props.controls}
        wantedPage={props.openPanels.get('room')?.section}
        onOpenCamera={closeAfter(() => {
          if (!props.openPanels.has('room-picture')) props.onToggle('room-picture');
        })}
        onReport={closeAfter(() => props.controls.safety.reportWindow.open(chooseVisitedRoom(props.visit)))}
        onEditFloor={closeAfter(() => {
          if (!props.openPanels.has('floor')) props.onToggle('floor');
        })}
        onOpenRaidProtection={() => {
          if (!props.openPanels.has('raid-protection')) props.onToggle('raid-protection');
        }}
        onClose={close}
      />
    </OpenPanel>
  );
};

const OpenRaidProtection = (props: RoomPanelsProps) => (
  <OpenPanel name="raid-protection" opening={props.openPanels.get('raid-protection')}>
    <RaidProtectionWindow
      controls={props.controls}
      roomId={props.visit.roomId}
      onClose={() => {
        if (props.openPanels.has('raid-protection')) props.onToggle('raid-protection');
      }}
    />
  </OpenPanel>
);

export const RoomPanels = (props: RoomPanelsProps) => (
  <Show when={props.visit.phase === 'inside'}>
    <OpenPanel name="camera" opening={props.openPanels.get('camera')}>
      <CameraPanel controls={props.controls} onClose={() => props.onToggle('camera')} />
    </OpenPanel>
    <OpenPanel name="share-room" opening={props.openPanels.get('share-room')}>
      <ShareRoomPanel roomId={props.visit.roomId} onClose={() => props.onToggle('share-room')} />
    </OpenPanel>
    <OpenPanel name="room-picture" opening={props.openPanels.get('room-picture')}>
      <RoomPictureCamera controls={props.controls.camera} onClose={() => props.onToggle('room-picture')} />
    </OpenPanel>
    <OpenRoomPanel {...props} />
    <OpenRaidProtection {...props} />
    <OpenPanel name="floor" opening={props.openPanels.get('floor')}>
      <FloorEditor
        controls={props.controls.ownership}
        player={props.controls.player}
        room={props.controls.room}
        onHelp={createHelpOpener(props.controls, 'builders-club/info')}
        onClose={() => props.onToggle('floor')}
      />
    </OpenPanel>
    <LoadedPanel when={props.openPanels.get('video-screen')?.section} isKeyed>
      {(furnitureId) => (
        <VideoPanel
          furnitureId={Number(furnitureId())}
          controls={props.controls.contents}
          player={props.controls.player}
          room={props.controls.room}
          onClose={() => {
            if (props.openPanels.has('video-screen')) props.onToggle('video-screen');
          }}
        />
      )}
    </LoadedPanel>
    <OpenPanel name="wired" opening={props.openPanels.get('wired')}>
      <WiredMenuPanel
        controls={props.controls}
        opening={props.openPanels.get('wired')}
        onClose={() => props.onToggle('wired')}
      />
    </OpenPanel>
    <OpenPanel name="donation" opening={props.openPanels.get('donation')}>
      <DonationWindow controls={props.controls} onClose={() => props.onToggle('donation')} />
    </OpenPanel>
  </Show>
);
