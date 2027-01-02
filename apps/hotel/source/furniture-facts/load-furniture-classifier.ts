import { type FurnitureClass, type FurnitureClassifier, ReplacedTexts, type TextReplacer } from '@volt/interface';
import type { FurnitureNames } from '../hotel-files/furniture-names.ts';
import { loadFurnitureTexts, splitFurnitureTexts } from './furniture-texts.ts';
import { loadText } from '../hotel-files/load-text.ts';
import { readMessageTexts } from '../hotel-files/message-texts.ts';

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
  replacer: TextReplacer,
): Promise<FurnitureClassifier> => {
  const [lines, titles] = await Promise.all([
    loadFurnitureTexts(`${packedUrl}/furniture-classes.txt`, names),
    loadText(`${packedUrl}/furniture-class-titles.txt`).then(
      (text) => new ReplacedTexts(readMessageTexts(text), replacer),
    ),
  ]);
  const classes = splitFurnitureTexts(lines, '|');
  return {
    classify: ({ kind, typeId }, by) => classes[kind].get(typeId)?.[COLUMNS.indexOf(by)] ?? '',
    nameClass: (by, value) => titles.get(`${TITLE_KEYS[by]}.${value}`) ?? writeTitle(value),
  };
};
