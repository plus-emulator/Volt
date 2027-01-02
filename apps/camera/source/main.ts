import { loadText } from '@volt/hotel/load-text.ts';
import { isWebAddress } from '@volt/hotel/web-address.ts';
import { Groups } from '@volt/world';
import { readCameraJob, readFields, readPreparation } from './camera-job.ts';
import { ASSET_URL, createPhotoArt } from './photo-art.ts';
import { PhotoLab } from './photo-lab.ts';
import { PhotoStage } from './photo-stage.ts';

const readBadgeAddress = (): string => {
  const address = readFields(Reflect.get(window, 'cameraConfiguration')).get('badge.asset.url');
  return isWebAddress(address) ? address : '';
};

const openCamera = async (): Promise<void> => {
  const groups = new Groups();
  const stage = new PhotoStage(groups, createPhotoArt(groups, readBadgeAddress()));
  const [effectList] = await Promise.all([loadText(`${ASSET_URL}/packed/photo-effects.txt`), stage.open()]);
  const lab = new PhotoLab(effectList);
  const prepare = async (preparation: unknown): Promise<void> => {
    const { room, view } = readPreparation(preparation);
    await stage.show(room);
    if (view) await stage.photograph(view);
  };
  const render = async (value: unknown): Promise<string> => {
    const job = readCameraJob(value);
    await stage.show(job.room);
    const photo = await lab.develop(await stage.photograph(job.view), job);
    return photo.toDataURL().split(',')[1] ?? '';
  };
  Object.assign(window, { canReadRoomPackets: true, cameraPrepare: prepare, cameraRender: render, cameraReady: true });
};

void openCamera();
