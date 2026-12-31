import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type Cutout, cutPicture, outlinePicture } from './outline-picture.ts';
import { type JsonObject, loadJson, readObject, readObjects } from './read-json.ts';
import { type Picture, readPng } from './read-png.ts';

const PLAIN_SIZE = 40;
const SET_ICON_SIZE = 20;
const FACING_LEFT = -1;

export interface SourceHabbicon {
  readonly id: number;
  readonly code: string;
  readonly isFacingLeft: boolean;
  readonly pictures: ReadonlyMap<string, Picture>;
  readonly steps: readonly { readonly frame: string; readonly milliseconds: number }[];
}

const loadSheet = async (path: string): Promise<Picture> => readPng(await readFile(path));

const readCutout = ({ height, width, x, y }: JsonObject, sheet: Picture, size = PLAIN_SIZE): Cutout => {
  const cutoutHeight = Number(height ?? size);
  return {
    left: Number(x),
    top: sheet.height - Number(y) - cutoutHeight,
    width: Number(width ?? size),
    height: cutoutHeight,
  };
};

export const readSetIcons = async (folder: string): Promise<ReadonlyMap<string, Picture>> => {
  const { collectionIcons } = await loadJson(join(folder, 'habbicons.json'));
  const sheet = await loadSheet(join(folder, 'collection_icons_spritesheet.png'));
  return new Map(
    readObjects(collectionIcons).map((entry) => [
      `set-${String(entry['id'])}`,
      outlinePicture(sheet, readCutout(entry, sheet, SET_ICON_SIZE)),
    ]),
  );
};

export const readHabbicons = async (folder: string): Promise<readonly SourceHabbicon[]> => {
  const { habbicons } = await loadJson(join(folder, 'habbicons.json'));
  const previewSheet = await loadSheet(join(folder, 'habbicons_spritesheet.png'));

  const readHabbicon = async (entry: JsonObject): Promise<SourceHabbicon> => {
    const id = Number(entry['id']);
    const preview = readCutout(entry, previewSheet);
    const pictures = new Map([
      [String(id), outlinePicture(previewSheet, preview)],
      [`plain-${id}`, cutPicture(previewSheet, preview)],
    ]);
    const steps = readObjects(readObject(entry['animation'])['steps']).map(({ durationMs, sourceFrame }) => ({
      frame: `${id}_${String(sourceFrame)}`,
      milliseconds: Number(durationMs),
    }));
    if (steps.length > 0) {
      const sheet = await loadSheet(join(folder, 'animation', `${id}.png`));
      const shownFrames = new Set(steps.map(({ frame }) => frame));
      for (const frame of readObjects(entry['frameData'])) {
        const name = `${id}_${String(frame['id'])}`;
        if (shownFrames.has(name)) pictures.set(name, outlinePicture(sheet, readCutout(frame, sheet)));
      }
    }
    return { id, code: String(entry['name']), isFacingLeft: entry['dir'] === FACING_LEFT, pictures, steps };
  };

  return Promise.all(readObjects(habbicons).map(readHabbicon));
};
