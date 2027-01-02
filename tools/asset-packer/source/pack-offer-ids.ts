import { packFurnitureColumn } from './pack-furniture-column.ts';
import type { JsonObject } from './read-json.ts';

const packOfferIds = (furnitureCatalogue: JsonObject, field: string): string =>
  packFurnitureColumn(furnitureCatalogue, ({ [field]: offerId }) => (Number(offerId) > 0 ? String(offerId) : ''));

export const packShopOfferIds = (furnitureCatalogue: JsonObject): string => packOfferIds(furnitureCatalogue, 'offerid');

export const packRentOfferIds = (furnitureCatalogue: JsonObject): string =>
  packOfferIds(furnitureCatalogue, 'rentofferid');

export const packWarehouseOfferIds = (furnitureCatalogue: JsonObject): string =>
  packOfferIds(furnitureCatalogue, 'bcofferid');
