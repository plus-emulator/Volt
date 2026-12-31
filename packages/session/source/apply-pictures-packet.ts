import type { PictureOption, PictureValue as SentValue, VariablePicture as SentPicture } from '@volt/protocol';
import {
  type HolderReference,
  type PictureValue,
  readPick,
  type VariablePicture,
  type VariablePictures,
} from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const MOMENTS: readonly VariablePicture['moment'][] = ['always', 'whenChanged', 'whenPointedAt'];

const ART_NAME = /^[a-z\d_]+(?:\.[a-z\d_]+)?$/;
const COLOR = /^#[\da-f]{6}$/i;
const LEVEL = /^\d{1,5}$/;
const OPTION_PATTERNS: ReadonlyMap<string, RegExp> = new Map([
  ['design', ART_NAME],
  ['icon', ART_NAME],
  ['color', COLOR],
  ['delegated_color', COLOR],
  ['current_level', LEVEL],
]);

const isSafeOption = ({ name, value }: PictureOption): boolean => OPTION_PATTERNS.get(name)?.test(value) ?? true;

const readOptions = (options: readonly PictureOption[]): ReadonlyMap<string, string> =>
  new Map(options.filter(isSafeOption).map(({ name, value }) => [name, value]));

const readPicture = ({ moment, options, ...picture }: SentPicture): VariablePicture => ({
  ...picture,
  moment: MOMENTS[moment] ?? 'always',
  options: readOptions(options),
});

const readHolder = ({ holderId, isForAvatar }: SentValue): HolderReference =>
  isForAvatar ? { kind: 'avatar', id: holderId } : readPick(holderId);

const readValue =
  (isFirstList: boolean) =>
  (value: SentValue): PictureValue => ({
    name: `${value.name}|${value.isForAvatar ? 'u' : 'f'}|${value.holderId}`,
    pictureId: Number.parseInt(value.name, 10),
    holder: readHolder(value),
    isFirst: isFirstList || value.isFirst,
    value: value.value,
    range: value.range,
    options: readOptions(value.options),
  });

export const applyPicturesPacket = createApplier<VariablePictures>({
  variablePicturesListed: (pictures, packet) => pictures.list(packet.pictures.map(readPicture)),
  variablePicturesRemoved: (pictures, { ids }) => pictures.remove(ids),
  pictureValuesChanged: (pictures, { isFirstList, values }, now) =>
    pictures.changeValues(values.map(readValue(isFirstList)), now),
  pictureValuesRemoved: (pictures, { names }) => pictures.removeValues(names),
});
