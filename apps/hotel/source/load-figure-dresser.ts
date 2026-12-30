import type { PlayerDetails } from '@volt/world';
import { loadText } from './load-text.ts';
import type { ArtSources } from './room-art.ts';

export type FigureDresser = (player: PlayerDetails, typeId: number) => string;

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

export const loadFigureDresser = async ({
  assetUrl,
  names,
}: Pick<ArtSources, 'assetUrl' | 'names'>): Promise<FigureDresser> => {
  const cells = (await loadText(`${assetUrl}/packed/furniture-garments.txt`)).split('\n');
  const cellsByTypeId = new Map<number, string>();
  for (const [position, typeId] of [...(await names).floor.keys()].entries()) {
    const cell = cells[position]?.trim();
    if (cell) cellsByTypeId.set(typeId, cell);
  }
  return (player, typeId) => {
    const cell = cellsByTypeId.get(typeId);
    return cell ? wearGarments(player, cell) : player.figure;
  };
};
