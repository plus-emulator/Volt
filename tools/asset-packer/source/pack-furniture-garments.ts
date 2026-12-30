import { packFurnitureColumn } from './pack-furniture-column.ts';
import { isClothes } from './pack-furniture-classes.ts';
import { type JsonObject, readObjects } from './read-json.ts';

export const packFurnitureGarments = ({ roomitemtypes }: JsonObject, figureCatalogue: JsonObject): string => {
  const garments = new Map(
    readObjects(figureCatalogue['setTypes']).flatMap(({ sets, type }) =>
      readObjects(sets).map(({ gender, id }) => [String(id), `${String(gender)}${String(type)}-${String(id)}`]),
    ),
  );
  return packFurnitureColumn({ roomitemtypes }, (type) =>
    isClothes(type)
      ? String(type['customparams'])
          .split(',')
          .flatMap((garmentId) => garments.get(garmentId.trim()) ?? [])
          .join(' ')
      : '',
  );
};
