import type { Point } from './projection.ts';
import type { Frame, Sprite, SpriteImage, SpriteOwner } from './sprite.ts';
import type { SceneLayer, SpriteRun, Surface } from './surfaces/surface.ts';

const HALF_OPAQUE = 128;
const ALPHA_SHIFT = 24;

export const isOpaque = ({ sheet, x: left, y: top }: Frame, x: number, y: number): boolean => {
  const colorIndex = sheet.colorIndexes[(top + y) * sheet.width + left + x] ?? 0;
  return (sheet.palette[colorIndex] ?? 0) >>> ALPHA_SHIFT >= HALF_OPAQUE;
};

const hasOpaquePixel = (x: number, y: number, image: SpriteImage): boolean => {
  const { frame, isFlipped, offsetX, offsetY } = image;
  const column = Math.floor(x - offsetX);
  const row = Math.floor(y - offsetY);
  if (column < 0 || row < 0 || column >= frame.width || row >= frame.height) return false;
  return isOpaque(frame, isFlipped ? frame.width - 1 - column : column, row);
};

const isHit = ({ images, x, y }: Sprite, point: Point): boolean => {
  for (const image of images) if (hasOpaquePixel(point.x - x, point.y - y, image)) return true;
  return false;
};

const findOwner = ({ end, sprites, start }: SpriteRun, point: Point): SpriteOwner | undefined => {
  for (let index = end - 1; index >= start; index -= 1) {
    const sprite = sprites[index];
    if (sprite?.owner && isHit(sprite, point)) return sprite.owner;
  }
  return undefined;
};

const findOwnerInRuns = (spriteRuns: readonly SpriteRun[], point: Point): SpriteOwner | undefined => {
  for (let index = spriteRuns.length - 1; index >= 0; index -= 1) {
    const spriteRun = spriteRuns[index];
    const owner = spriteRun && findOwner(spriteRun, point);
    if (owner) return owner;
  }
  return undefined;
};

const isCovered = (point: Point, { across, down, origin }: Surface): boolean => {
  const area = across.x * down.y - across.y * down.x;
  const x = point.x - origin.x;
  const y = point.y - origin.y;
  const partAcross = (x * down.y - y * down.x) / area;
  const partDown = (y * across.x - x * across.y) / area;
  return partAcross >= 0 && partAcross < 1 && partDown >= 0 && partDown < 1;
};

export const findSpriteOwner = (layers: readonly SceneLayer[], point: Point): SpriteOwner | undefined => {
  for (let index = layers.length - 1; index >= 0; index -= 1) {
    const { spriteRuns, surfaces } = layers[index] ?? { spriteRuns: [], surfaces: [] };
    const owner = findOwnerInRuns(spriteRuns, point);
    if (owner || surfaces.some((surface) => isCovered(point, surface))) return owner;
  }
  return undefined;
};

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
    const { images, owner, x, y } = sprite;
    if (!owner || owners.has(nameOwner(owner))) continue;
    const place = { x: point.x - x, y: point.y - y };
    if (images.some((image) => hasPixelNear(image, place, distance))) owners.set(nameOwner(owner), owner);
  }
  return [...owners.values()];
};
