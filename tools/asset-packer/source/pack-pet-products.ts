import { packFurnitureColumn } from './pack-furniture-column.ts';
import type { JsonObject } from './read-json.ts';

const HORSE_PRODUCT_TYPES: ReadonlySet<unknown> = new Set([13, 14, 15, 16]);

export const packPetProducts = ({ roomitemtypes }: JsonObject): string =>
  packFurnitureColumn({ roomitemtypes }, ({ customparams, specialtype }) =>
    HORSE_PRODUCT_TYPES.has(specialtype) ? String(customparams).trim() : '',
  );
