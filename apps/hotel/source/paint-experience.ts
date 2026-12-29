import { indexPixels, type SpriteAsset } from '@volt/scene';
import { paintImage } from './paint-image.ts';

const TEXT_TOP = 19;

export const paintExperience = (bubble: SpriteAsset, amount: number): SpriteAsset => {
  const picture = paintImage(bubble);
  const canvas = new OffscreenCanvas(picture.width, picture.height);
  const context = canvas.getContext('2d');
  if (!context) return bubble;
  context.putImageData(picture, 0, 0);
  context.font = '9px arial, sans-serif';
  context.fillStyle = 'white';
  context.textAlign = 'center';
  context.textBaseline = 'top';
  context.fillText(`+${amount}`, picture.width / 2, TEXT_TOP);
  const { data: channels } = context.getImageData(0, 0, picture.width, picture.height);
  return { ...bubble, frame: indexPixels(new Uint32Array(channels.buffer), picture.width) };
};
