import type { LayerPicture, SpriteImage } from '@volt/scene';
import { cutPicture } from './cut-picture.ts';
import { paintImage } from './paint-image.ts';

interface ForumBoard {
  readonly area: { readonly width: number; readonly height: number };
  readonly isFacingLeft: boolean;
}

const BOARD_SLOPE = 0.5;
const BOARD_STRETCH = 1.1;

export const drawForumBadge = async (
  badge: SpriteImage,
  { area, isFacingLeft }: ForumBoard,
): Promise<LayerPicture | undefined> => {
  const image = await createImageBitmap(paintImage(badge));
  const scale = area.width / image.width;
  const slope = isFacingLeft ? -BOARD_SLOPE : BOARD_SLOPE;
  return cutPicture(area, (context) => {
    context.imageSmoothingEnabled = false;
    context.setTransform(
      scale,
      slope * scale,
      0,
      scale * BOARD_STRETCH,
      0,
      isFacingLeft ? area.width * BOARD_SLOPE : 0,
    );
    context.drawImage(image, 0, 0);
  });
};
