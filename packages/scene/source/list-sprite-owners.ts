import { isOpaque } from './find-sprite-owner.ts';
import type { Point } from './projection.ts';
import type { SpriteImage, SpriteOwner } from './sprite.ts';
import type { SceneLayer } from './surfaces/surface.ts';

const hasPixelNear = ({ frame, isFlipped, offsetX, offsetY }: SpriteImage, point: Point, distance: number): boolean => {
  const column = Math.floor(point.x - offsetX);
  const row = Math.floor(point.y - offsetY);
  const lastRow = Math.min(row + distance, frame.height - 1);
  const lastColumn = Math.min(column + distance, frame.width - 1);
  for (let down = Math.max(0, row - distance); down <= lastRow; down += 1) {
    for (let across = Math.max(0, column - distance); across <= lastColumn; across += 1) {
      if (isOpaque(frame, isFlipped ? frame.width - 1 - across : across, down)) return true;
    }
  }
  return false;
};

const nameOwner = (owner: SpriteOwner): string =>
  owner.kind === 'avatar' ? `avatar ${owner.roomIndex}` : `${owner.kind} ${owner.id}`;

export const listSpriteOwners = (
  layers: readonly SceneLayer[],
  point: Point,
  distance: number,
): readonly SpriteOwner[] => {
  const owners = new Map<string, SpriteOwner>();
  const sprites = layers.flatMap(({ spriteRuns }) =>
    spriteRuns.flatMap((run) => run.sprites.slice(run.start, run.end)),
  );
  for (const sprite of sprites.toReversed()) {
    const { images, isClickThrough, owner, x, y } = sprite;
    if (!owner || isClickThrough || owners.has(nameOwner(owner))) continue;
    const place = { x: point.x - x, y: point.y - y };
    if (images.some((image) => hasPixelNear(image, place, distance))) owners.set(nameOwner(owner), owner);
  }
  return [...owners.values()];
};
