import type { PictureOption, PictureValue as SentValue, VariablePicture as SentPicture } from '@volt/protocol';
import type { HolderReference, PictureValue, VariablePicture, VariablePictures } from '@volt/world';
import { readFurnitureHolder } from './apply-clicks-packet.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const MOMENTS: readonly VariablePicture['moment'][] = ['always', 'whenChanged', 'whenPointedAt'];

const readOptions = (options: readonly PictureOption[]): ReadonlyMap<string, string> =>
  new Map(options.map(({ name, value }) => [name, value]));

const readPicture = ({ moment, options, ...picture }: SentPicture): VariablePicture => ({
  ...picture,
  moment: MOMENTS[moment] ?? 'always',
  options: readOptions(options),
});

const readHolder = ({ holderId, isForAvatar }: SentValue): HolderReference =>
  isForAvatar ? { kind: 'avatar', id: holderId } : readFurnitureHolder(holderId);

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

const PICTURE_PACKET_APPLIERS: PacketAppliers<VariablePictures> = {
  variablePicturesListed: (pictures, packet) => pictures.list(packet.pictures.map(readPicture)),
  variablePicturesRemoved: (pictures, { ids }) => pictures.remove(ids),
  pictureValuesChanged: (pictures, { isFirstList, values }, now) =>
    pictures.changeValues(values.map(readValue(isFirstList)), now),
  pictureValuesRemoved: (pictures, { names }) => pictures.removeValues(names),
};

export const applyPicturesPacket = <Kind extends keyof PacketByKind>(
  pictures: VariablePictures,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => PICTURE_PACKET_APPLIERS[kind]?.(pictures, packet, performance.now());
