import type { FurnitureClass, FurnitureClassifier } from '@volt/interface';
import type { FurnitureNames } from './furniture-names.ts';
import { loadFurnitureTexts } from './furniture-texts.ts';
import { loadMessageTexts } from './message-texts.ts';

const COLUMNS: readonly FurnitureClass[] = ['furnitureType', 'clothingType', 'design', 'environment'];

const TITLE_KEYS: Readonly<Record<FurnitureClass, string>> = {
  furnitureType: 'product.type.plural',
  clothingType: 'product.type.plural',
  design: 'product.design',
  environment: 'product.environment',
};

const writeTitle = (value: string): string => {
  const words = value.replaceAll('_', ' ');
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}`;
};

export const loadFurnitureClassifier = async (
  packedUrl: string,
  names: FurnitureNames,
): Promise<FurnitureClassifier> => {
  const [classes, titles] = await Promise.all([
    loadFurnitureTexts(`${packedUrl}/furniture-classes.txt`, names),
    loadMessageTexts(`${packedUrl}/furniture-class-titles.txt`),
  ]);
  return {
    classify: ({ kind, typeId }, by) => classes[kind].get(typeId)?.split('|')[COLUMNS.indexOf(by)] ?? '',
    nameClass: (by, value) => titles.get(`${TITLE_KEYS[by]}.${value}`) ?? writeTitle(value),
  };
};
