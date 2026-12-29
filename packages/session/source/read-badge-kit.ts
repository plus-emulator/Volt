import type { BadgePart as PartEntry, BadgePartsListedPacket } from '@volt/protocol';
import type { BadgeKit, BadgePart } from '@volt/world';

const IMAGE_EXTENSION = /\.\w+$/;

const readParts = (parts: readonly PartEntry[], codeIds: readonly number[]): readonly BadgePart[] =>
  parts.map(({ firstImage, id, secondImage }, index) => ({
    id,
    codeId: codeIds[index] ?? id,
    images: [firstImage, secondImage].map((image) => image.replace(IMAGE_EXTENSION, '')),
  }));

export const readBadgeKit = (packet: BadgePartsListedPacket): BadgeKit => ({
  bases: readParts(packet.bases, packet.baseCodeIds),
  symbols: readParts(packet.symbols, packet.symbolCodeIds),
  partColors: packet.partColors,
  firstColors: packet.firstColors,
  secondColors: packet.secondColors,
});
