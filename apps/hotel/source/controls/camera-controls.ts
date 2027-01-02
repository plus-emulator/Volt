import type { CameraControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from '../hotel-files/keep-loaded.ts';
import { PLAIN_ZOOM_LEVEL } from '../room-view/room-zoom.ts';

export const createCameraControls = ({ session, settings, stage, world }: ControlSources): CameraControls => {
  const { camera: commands } = session.panelCommands;
  return {
    camera: world.camera,
    viewfinder: {
      pixelSize: stage.pixelSize,
      open: (picture, findOffset) => {
        stage.zoom.show(PLAIN_ZOOM_LEVEL);
        commands.open(stage.canvas.locateViewpoint(picture));
        return stage.canvas.copier.start(picture, findOffset);
      },
      takeShot: (frame, position) => commands.takeShot(stage.canvas.locateViewpoint(frame), position),
      saveRoomPicture: (frame) => commands.saveRoomPicture(stage.canvas.locateViewpoint(frame)),
    },
    commands,
    loadPhotoEffects: keepText(`${settings.assetUrl}/packed/photo-effects.txt`, async (text) => {
      const { readPhotoEffects } = await import('../hotel-files/photo-effects.ts');
      return readPhotoEffects(text);
    }),
  };
};
