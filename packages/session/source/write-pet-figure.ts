import type { OwnedPet } from '@volt/protocol';

export const writePetFigure = ({
  color,
  paletteNumber,
  parts,
  typeId,
}: Pick<OwnedPet, 'color' | 'paletteNumber' | 'parts' | 'typeId'>): string =>
  [
    typeId,
    paletteNumber,
    color,
    parts.length,
    ...parts.flatMap((part) => [part.layerNumber, part.partNumber, part.paletteNumber]),
  ].join(' ');
