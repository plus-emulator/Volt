import type { CameraControls, HotelControls } from '@volt/interface';
import { addStylesheet } from './add-stylesheet.ts';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from './keep-loaded.ts';
import { PLAIN_ZOOM_LEVEL } from './room-zoom.ts';

export const createCameraControls = (
  { session, settings, stage, world }: ControlSources,
  { locateImage }: Pick<HotelControls['shop'], 'locateImage'>,
): CameraControls => {
  const { camera: commands } = session;
  let isArtAdded = false;
  return {
    camera: world.camera,
    progress: world.progress,
    purse: world.purse,
    viewfinder: {
      pixelSize: stage.pixelSize,
      open: (frame) => {
        if (!isArtAdded) addStylesheet(`${settings.assetUrl}/packed/camera.css`);
        isArtAdded = true;
        stage.zoom.show(PLAIN_ZOOM_LEVEL);
        commands.open(stage.canvas.locateViewpoint(frame));
      },
      takeShot: (frame) => commands.takeShot(stage.canvas.locateViewpoint(frame)),
      saveRoomPicture: (frame) => commands.saveRoomPicture(stage.canvas.locateViewpoint(frame)),
    },
    commands,
    requestAchievements: session.progress.requestAchievements,
    loadPhotoEffects: keepText(`${settings.assetUrl}/packed/photo-effects.txt`, async (text) => {
      const { readPhotoEffects } = await import('./photo-effects.ts');
      return readPhotoEffects(text);
    }),
    locateImage,
  };
};
