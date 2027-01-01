import type { RoomCanvas } from '../room-view/room-canvas.ts';

export const saveScreenshot = async (canvas: Pick<RoomCanvas, 'takePicture'>, fileName: string): Promise<void> => {
  const picture = await canvas.takePicture();
  if (!picture) return;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(picture);
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(link.href);
};
