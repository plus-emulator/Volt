import type { OwnedPet } from './generated/incoming-packets.ts';
import type { PacketReader } from './packet-reader.ts';

export type OptionalPackagedPet =
  Pick<OwnedPet, 'breedNumber' | 'color' | 'paletteNumber' | 'parts' | 'typeId'> | undefined;

export const readOptionalPackagedPet = (reader: PacketReader): OptionalPackagedPet =>
  reader.remainingBytes === 0
    ? undefined
    : {
        typeId: reader.readInteger(),
        paletteNumber: reader.readInteger(),
        color: reader.readString(),
        breedNumber: reader.readInteger(),
        parts: reader.readList(() => ({
          layerNumber: reader.readInteger(),
          partNumber: reader.readInteger(),
          paletteNumber: reader.readInteger(),
        })),
      };
