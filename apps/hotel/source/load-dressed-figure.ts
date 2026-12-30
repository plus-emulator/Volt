import type { Player, PlayerDetails } from '@volt/world';
import { loadFurnitureTexts } from './furniture-texts.ts';
import type { ArtSources } from './room-art.ts';

const GARMENT = /^([FMU])([a-z]{2})-(\d+)$/;
const ANY_GENDER = 'U';

const readGarments = (cell: string, gender: string): readonly (readonly [type: string, garmentId: string])[] =>
  cell.split(' ').flatMap((garment) => {
    const [, wearer, type = '', garmentId = ''] = GARMENT.exec(garment) ?? [];
    return wearer === ANY_GENDER || wearer === gender.toUpperCase() ? [[type, garmentId] as const] : [];
  });

const wearGarments = ({ figure, gender }: PlayerDetails, cell: string): string => {
  const worn = new Map(
    figure.split('.').map((garment) => {
      const [type = '', ...choices] = garment.split('-');
      return [type, choices] as const;
    }),
  );
  for (const [type, garmentId] of readGarments(cell, gender)) {
    const [, ...colorIds] = worn.get(type) ?? [];
    worn.set(type, [garmentId, ...colorIds]);
  }
  return [...worn].map(([type, choices]) => [type, ...choices].join('-')).join('.');
};

export const loadDressedFigure = async (
  { assetUrl, names }: Pick<ArtSources, 'assetUrl' | 'names'>,
  { details }: Player,
  typeId: number,
): Promise<string> => {
  const { floor } = await loadFurnitureTexts(`${assetUrl}/packed/furniture-garments.txt`, await names);
  const cell = floor.get(typeId);
  return cell && details ? wearGarments(details, cell) : (details?.figure ?? '');
};
