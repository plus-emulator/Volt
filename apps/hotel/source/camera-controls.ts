import type { CameraControls, HotelControls, PhotoEffect } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { loadPhotoEffects } from './photo-effects.ts';

export const createCameraControls = (
  { session, settings, stage, world }: ControlSources,
  { locateImage }: Pick<HotelControls['shop'], 'locateImage'>,
): CameraControls => {
  const { camera: commands } = session;
  let effects: Promise<readonly PhotoEffect[]> | undefined;
  return {
    camera: world.camera,
    progress: world.progress,
    purse: world.purse,
    viewfinder: {
      pixelSize: stage.pixelSize,
      open: (frame) => commands.open(stage.locateViewpoint(frame)),
      takeShot: (frame) => commands.takeShot(stage.locateViewpoint(frame)),
      saveRoomPicture: (frame) => commands.saveRoomPicture(stage.locateViewpoint(frame)),
    },
    commands,
    requestAchievements: session.progress.requestAchievements,
    loadPhotoEffects: () => {
      effects ??= loadPhotoEffects(`${settings.assetUrl}/packed/photo-effects.txt`);
      return effects;
    },
    locateImage,
  };
};
