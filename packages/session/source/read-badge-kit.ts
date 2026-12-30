import type { BadgePart as PartEntry, BadgePartsListedPacket, NumberedColor } from '@volt/protocol';
import type { BadgeKit, BadgePart, GroupColor } from '@volt/world';

const IMAGE_EXTENSION = /\.\w+$/;
const HEX_CODE = /^[\da-f]{6}$/i;

const readParts = (parts: readonly PartEntry[], codeIds: readonly number[]): readonly BadgePart[] =>
  parts.map(({ firstImage, id, secondImage }, index) => ({
    id,
    codeId: codeIds[index] ?? id,
    images: [firstImage, secondImage].map((image) => image.replace(IMAGE_EXTENSION, '')),
  }));

const readColors = (colors: readonly NumberedColor[]): readonly GroupColor[] =>
  colors.filter(({ hexCode }) => HEX_CODE.test(hexCode));

export const readBadgeKit = (packet: BadgePartsListedPacket): BadgeKit => ({
  bases: readParts(packet.bases, packet.baseCodeIds),
  symbols: readParts(packet.symbols, packet.symbolCodeIds),
  partColors: readColors(packet.partColors),
  firstColors: readColors(packet.firstColors),
  secondColors: readColors(packet.secondColors),
});
