import { packFurnitureColumn } from './pack-furniture-column.ts';
import { isClothes } from './pack-furniture-classes.ts';
import type { JsonObject } from './read-json.ts';

const CREDIT_TYPE = 12;
const NOTE_TYPE = 5;
const CREDIT_CHEST_TYPE = 25;
const RUG_HEIGHT = 0.2;

const hasPrefix = (value: unknown, prefix: string): boolean => typeof value === 'string' && value.startsWith(prefix);

const isCalledRug = ({ category, classname }: JsonObject): boolean =>
  category === 'rug' || category === 'floor' || hasPrefix(classname, 'carpet');

const isFlatAndWide = ({ canstandon, height, xdim, ydim }: JsonObject): boolean =>
  canstandon === true && Number(height) <= RUG_HEIGHT && Number(xdim) > 1 && Number(ydim) > 1;

const isRug = (type: JsonObject): boolean =>
  type['canputstuffon'] === true &&
  type['classname'] !== 'hole' &&
  !hasPrefix(type['classname'], 'tile_walkmagic') &&
  (isCalledRug(type) || isFlatAndWide(type));

const TRAITS: Readonly<Record<string, (type: JsonObject) => boolean>> = {
  seat: ({ cansiton }) => cansiton === true,
  bed: ({ canlayon }) => canlayon === true,
  rug: isRug,
  wired: ({ category, classname }) => hasPrefix(classname, 'wf_') || hasPrefix(category, 'wired_'),
  credits: ({ classname, specialtype }) => specialtype === CREDIT_TYPE || hasPrefix(classname, 'CF_'),
  creditChest: ({ specialtype }) => specialtype === CREDIT_CHEST_TYPE,
  clothes: isClothes,
  collectible: ({ classname }) => hasPrefix(classname, 'nft_'),
  petFood: ({ classname, furniline }) => hasPrefix(classname, 'petfood') || furniline === 'pet_food',
  window: ({ category, classname, furniline }) =>
    hasPrefix(classname, 'window_') || furniline === 'windows' || category === 'window',
  moodLight: ({ category, classname, furniline }) =>
    hasPrefix(classname, 'dimmer_') || furniline === 'dimmers' || category === 'dimmer',
  note: ({ specialtype }) => specialtype === NOTE_TYPE,
  cannotTrade: ({ tradeable }) => tradeable === false,
  cannotRecycle: ({ recyclable }) => recyclable === false,
  canExtendRent: ({ rentbuyout }) => rentbuyout === true,
  canBuyOut: ({ buyout }) => buyout === true,
  painting: ({ classname }) => hasPrefix(classname, 'diamond_painting'),
};

export const packFurnitureTraits = (furnitureCatalogue: JsonObject): string =>
  packFurnitureColumn(furnitureCatalogue, (type) =>
    Object.entries(TRAITS)
      .flatMap(([trait, hasTrait]) => (hasTrait(type) ? [trait] : []))
      .join(' '),
  );
