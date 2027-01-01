import type { CameraControls, HotelControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';
import { keepText } from './keep-loaded.ts';
import { PLAIN_ZOOM_LEVEL } from './room-zoom.ts';

export const createCameraControls = (
  { session, settings, stage, world }: ControlSources,
  { locateImage }: Pick<HotelControls['catalogue'], 'locateImage'>,
): CameraControls => {
  const { camera: commands, progress } = session.panelCommands;
  return {
    camera: world.camera,
    progress: world.progress,
    purse: world.purse,
    viewfinder: {
      pixelSize: stage.pixelSize,
      open: (frame) => {
        stage.zoom.show(PLAIN_ZOOM_LEVEL);
        commands.open(stage.canvas.locateViewpoint(frame));
      },
      takeShot: (frame, position) => commands.takeShot(stage.canvas.locateViewpoint(frame), position),
      saveRoomPicture: (frame) => commands.saveRoomPicture(stage.canvas.locateViewpoint(frame)),
    },
    commands,
    requestAchievements: progress.requestAchievements,
    loadPhotoEffects: keepText(`${settings.assetUrl}/packed/photo-effects.txt`, async (text) => {
      const { readPhotoEffects } = await import('./photo-effects.ts');
      return readPhotoEffects(text);
    }),
    locateImage,
    openHelp: settings.habboPagesUrl ? () => stage.links.follow('habbopages/camera') : undefined,
    openInventory: () => stage.openPanel('inventory'),
  };
};
