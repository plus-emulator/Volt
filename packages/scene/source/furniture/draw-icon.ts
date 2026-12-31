import type { SpriteImage } from '../sprite.ts';
import { type FurnitureArt, LAYER_LETTERS } from './furniture-art.ts';
import { findOwnTint, type OwnColors } from './own-tint.ts';

const OPAQUE = 255;
const WHITE = 0xffffff;

export const drawTintedIcon = (
  { assets, iconLayers, name }: FurnitureArt,
  furniture: OwnColors,
): readonly SpriteImage[] => {
  const tints = iconLayers.map(({ tag }) => findOwnTint(tag, furniture));
  if (tints.every((tint) => tint === undefined)) return [];
  const layers = iconLayers.flatMap(({ alpha, blend, x, y }, layerIndex) => {
    const asset = assets.get(`${name}_icon_${LAYER_LETTERS[layerIndex]}`);
    if (!asset) return [];
    const tint = tints[layerIndex] ?? WHITE;
    return [{ ...asset, offsetX: asset.offsetX + x, offsetY: asset.offsetY + y, tint, alpha: alpha / OPAQUE, blend }];
  });
  return layers.length === iconLayers.length ? layers : [];
};
