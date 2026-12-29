import type { CameraControls, HotelControls, PhotoEffect } from '@volt/interface';
import { addStylesheet } from './add-stylesheet.ts';
import type { ControlSources } from './hotel-controls.ts';
import { PLAIN_ZOOM_LEVEL } from './room-zoom.ts';

const loadEffects = async (assetUrl: string): Promise<readonly PhotoEffect[]> => {
  const { loadPhotoEffects } = await import('./photo-effects.ts');
  return loadPhotoEffects(`${assetUrl}/packed/photo-effects.txt`);
};

export const createCameraControls = (
  { session, settings, stage, world }: ControlSources,
  { locateImage }: Pick<HotelControls['shop'], 'locateImage'>,
): CameraControls => {
  const { camera: commands } = session;
  let isArtAdded = false;
  let effects: Promise<readonly PhotoEffect[]> | undefined;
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
    loadPhotoEffects: () => {
      effects ??= loadEffects(settings.assetUrl);
      return effects;
    },
    locateImage,
  };
};
