import { packFurnitureColumn } from './pack-furniture-column.ts';
import type { JsonObject } from './read-json.ts';

const CLOTHES_TYPE = 23;

const writeClass = (value: unknown): string =>
  typeof value === 'string'
    ? value
        .trim()
        .toLowerCase()
        .replaceAll(/[\s|]+/g, '_')
    : '';

export const isClothes = ({ specialtype }: JsonObject): boolean => specialtype === CLOTHES_TYPE;

export const packFurnitureClasses = ({ roomitemtypes }: JsonObject): string =>
  packFurnitureColumn({ roomitemtypes }, (type) => {
    const { category, environment, furniline } = type;
    const types = isClothes(type) ? [undefined, category] : [category, undefined];
    return [...types, furniline, environment].map(writeClass).join('|');
  });
