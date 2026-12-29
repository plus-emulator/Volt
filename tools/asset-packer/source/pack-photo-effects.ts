import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type JsonObject, loadJson, readObjects } from './read-json.ts';

const OFFSET_COLUMN = 4;
const COLUMNS = 5;
const COLOR_ROWS = 3;
const BRIGHTEST = 255;
const PRECISION = 5;
const FRAME_NAME = /^(?:frame_|finger_)/;
const PLAIN_BLEND = 'source-over';
const BLEND_BY_NUMBER = new Map([
  [2, 'multiply'],
  [4, 'overlay'],
  [9, 'hard-light'],
]);

const [settingsPath, textsPath, outputFolder] = process.argv.slice(2);
if (!settingsPath || !textsPath || !outputFolder) {
  throw new Error('Usage: pack-photo-effects <ui settings> <hotel texts> <output folder>');
}

const scaleOffset = (offset: number, weights: readonly number[]): number => {
  const isInverting = weights.every((weight) => weight <= 0) && weights.some((weight) => weight < 0);
  if (offset === 0 && isInverting) return 1;
  return Math.abs(offset) > 1 ? Number((offset / BRIGHTEST).toFixed(PRECISION)) : offset;
};

const readMatrix = ({ colorMatrix }: JsonObject): readonly number[] => {
  const numbers = Array.isArray(colorMatrix) ? colorMatrix.map(Number) : [];
  return numbers.map((number, position) => {
    const row = position - (position % COLUMNS);
    const isColorOffset = position - row === OFFSET_COLUMN && row < COLOR_ROWS * COLUMNS;
    return isColorOffset ? scaleOffset(number, numbers.slice(row, row + COLOR_ROWS)) : number;
  });
};

const findKind = (name: string, matrix: readonly number[]): string => {
  if (matrix.length > 0) return 'color';
  return FRAME_NAME.test(name) ? 'frame' : 'texture';
};

const describeEffect = (effect: JsonObject, texts: JsonObject): readonly string[] => {
  const name = String(effect['name']);
  const matrix = readMatrix(effect);
  const title = texts[`camera.effect.name.${name}`];
  return [
    findKind(name, matrix),
    name,
    typeof title === 'string' ? title : name,
    String(Number(effect['minLevel']) || 0),
    matrix.join(',') || (BLEND_BY_NUMBER.get(Number(effect['blendMode'])) ?? PLAIN_BLEND),
  ];
};

const [settings, texts] = await Promise.all([loadJson(settingsPath), loadJson(textsPath)]);
const effects = readObjects(settings['camera.available.effects'])
  .filter((effect) => effect['enabled'] === true)
  .map((effect) => describeEffect(effect, texts));
const [frames, others] = [true, false].map((isFrame) => effects.filter(([kind]) => (kind === 'frame') === isFrame));

await mkdir(outputFolder, { recursive: true });
await writeFile(
  join(outputFolder, 'photo-effects.txt'),
  [...(others ?? []), ...(frames ?? [])].map((fields) => fields.join('\t')).join('\n'),
);
console.log(`Packed ${effects.length} photo effects`);
