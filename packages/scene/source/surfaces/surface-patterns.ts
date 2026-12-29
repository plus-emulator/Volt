import { readNumber, readObject, readObjects, readText } from '../json-object.ts';
import type { Frame } from '../sprite.ts';
import { type ArtBundle, readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';
import type { SidedAsset } from './landscape.ts';
import { findTextureNames, nameSides, readFirst } from './material-textures.ts';

const PATTERN_SIZE = 64;
const WHITE = 0xffffff;

export interface Pattern {
  readonly frame: Frame | undefined;
  readonly tint: number;
}

export interface SurfacePatterns {
  readonly floors: ReadonlyMap<string, Pattern>;
  readonly walls: ReadonlyMap<string, Pattern>;
  readonly masks: ReadonlyMap<string, SidedAsset>;
  readonly tileCursor: SpriteAsset | undefined;
}

export const EMPTY_PATTERNS: SurfacePatterns = {
  floors: new Map(),
  walls: new Map(),
  masks: new Map(),
  tileCursor: undefined,
};

export const PLAIN_PATTERN: Pattern = { frame: undefined, tint: WHITE };

export const readSurfacePatterns = (bundle: ArtBundle): SurfacePatterns => {
  const assets = readSpriteAssets(bundle);
  const readPatterns = (section: unknown): ReadonlyMap<string, Pattern> => {
    const surfaces = readObject(section);
    return new Map(
      readObjects(surfaces['planes']).map(({ id, visualizations }) => {
        const visualization = readObjects(visualizations).find(({ size }) => size === PATTERN_SIZE) ?? {};
        const { color, materialId } = readFirst(visualization['allLayers']);
        const { west: textureName } = findTextureNames(surfaces, materialId);
        return [readText(id, ''), { frame: assets.get(textureName)?.frame, tint: readNumber(color, WHITE) }];
      }),
    );
  };
  const {
    floorData: floorSection,
    maskData: maskSection,
    wallData: wallSection,
  } = readObject(readObject(bundle.description)['roomVisualization']);
  const masks = readObjects(readObject(maskSection)['masks']).map(({ id, visualizations }) => {
    const { north, west } = nameSides(readFirst(visualizations)['bitmaps']);
    return [readText(id, ''), { west: assets.get(west), north: assets.get(north) }] as const;
  });
  return {
    floors: readPatterns(floorSection),
    walls: readPatterns(wallSection),
    masks: new Map(masks),
    tileCursor: assets.get('tile_cursor'),
  };
};
