import { type JsonObject, readNumber, readObject, readObjects, readText } from '../json-object.ts';
import type { Frame } from '../sprite.ts';
import { readSpriteAssets, type SpriteAsset } from '../sprite-asset.ts';

const PATTERN_SIZE = 64;
const WHITE = 0xffffff;

export interface Pattern {
  readonly frame: Frame | undefined;
  readonly tint: number;
}

export interface SurfacePatterns {
  readonly floors: ReadonlyMap<string, Pattern>;
  readonly walls: ReadonlyMap<string, Pattern>;
  readonly tileCursor: SpriteAsset | undefined;
}

export const PLAIN_PATTERN: Pattern = { frame: undefined, tint: WHITE };

const findById = (entries: unknown, id: unknown): JsonObject =>
  readObjects(entries).find((entry) => entry['id'] === id) ?? {};

const readFirst = (entries: unknown): JsonObject => readObjects(entries)[0] ?? {};

const findTextureName = ({ materials, textures }: JsonObject, materialId: unknown): string => {
  const matrix = readFirst(findById(materials, materialId)['matrices']);
  const cell = readFirst(readFirst(matrix['columns'])['cells']);
  return readText(readFirst(findById(textures, cell['textureId'])['bitmaps'])['assetName'], '');
};

export const readSurfacePatterns = (sheetName: string, description: unknown): SurfacePatterns => {
  const assets = readSpriteAssets(sheetName, description);
  const readPatterns = (section: unknown): ReadonlyMap<string, Pattern> => {
    const surfaces = readObject(section);
    return new Map(
      readObjects(surfaces['planes']).map(({ id, visualizations }) => {
        const visualization = readObjects(visualizations).find(({ size }) => size === PATTERN_SIZE) ?? {};
        const { color, materialId } = readFirst(visualization['allLayers']);
        const textureName = findTextureName(surfaces, materialId);
        return [readText(id, ''), { frame: assets.get(textureName)?.frame, tint: readNumber(color, WHITE) }];
      }),
    );
  };
  const { floorData: floorSection, wallData: wallSection } = readObject(readObject(description)['roomVisualization']);
  return {
    floors: readPatterns(floorSection),
    walls: readPatterns(wallSection),
    tileCursor: assets.get('tile_cursor'),
  };
};
