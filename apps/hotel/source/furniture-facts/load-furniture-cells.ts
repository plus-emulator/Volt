import { loadText } from '../hotel-files/load-text.ts';
import type { ArtSources } from '../room-view/room-art.ts';

export const loadFurnitureCells = async (
  { assetUrl, names }: Pick<ArtSources, 'assetUrl' | 'names'>,
  fileName: string,
): Promise<ReadonlyMap<number, string>> => {
  const cells = (await loadText(`${assetUrl}/packed/${fileName}`)).split('\n');
  const cellsByTypeId = new Map<number, string>();
  for (const [position, typeId] of [...(await names).floor.keys()].entries()) {
    const cell = cells[position]?.trim();
    if (cell) cellsByTypeId.set(typeId, cell);
  }
  return cellsByTypeId;
};
