import { developPhoto, type PhotoLook } from './develop-photo.ts';

const writePart = (value: number): string => String(value).padStart(2, '0');

const nameFile = (now: Date): string => {
  const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(writePart).join('-');
  const time = [now.getHours(), now.getMinutes(), now.getSeconds()].map(writePart).join('-');
  return `Habbo_${day}_${time}.png`;
};

export const savePhoto = (look: PhotoLook): void => {
  const canvas = document.createElement('canvas');
  canvas.width = look.photo.naturalWidth;
  canvas.height = look.photo.naturalHeight;
  developPhoto(canvas, look);
  canvas.toBlob((file) => {
    if (!file) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = nameFile(new Date());
    link.click();
    URL.revokeObjectURL(link.href);
  });
};
