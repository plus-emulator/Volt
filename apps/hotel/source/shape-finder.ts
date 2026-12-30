import type { FloorColorFinder, ShapeFinder } from '@volt/interface';
import type { CatalogueProduct } from '@volt/world';
import type { FurnitureNames } from './furniture-names.ts';
import { loadFurnitureTexts } from './furniture-texts.ts';

const HEX_COLOR = /^[\da-f]{6}$/;

const findFurniture = ([product, ...others]: readonly CatalogueProduct[]) =>
  others.length === 0 && (product?.kind === 'floor' || product?.kind === 'wall')
    ? { kind: product.kind, typeId: product.typeId }
    : undefined;

const splitClassName = (className = ''): { readonly shape: string; readonly colorNumber: number } => {
  const [shape = '', colorNumber = ''] = className.split('*');
  return { shape, colorNumber: Number(colorNumber) };
};

export const loadShapeFinder = async (url: string, names: FurnitureNames): Promise<ShapeFinder> => {
  const colors = await loadFurnitureTexts(url, names);
  return ({ products }) => {
    const furniture = findFurniture(products);
    const color = furniture ? (colors[furniture.kind].get(furniture.typeId) ?? '') : '';
    if (!furniture || !HEX_COLOR.test(color)) return undefined;
    return { color, ...splitClassName(names[furniture.kind].get(furniture.typeId)?.className) };
  };
};

export const loadFloorColors = async (url: string, names: FurnitureNames): Promise<FloorColorFinder> => {
  const { floor } = await loadFurnitureTexts(url, names);
  return (typeId) => {
    const color = floor.get(typeId) ?? '';
    return HEX_COLOR.test(color) ? color : undefined;
  };
};
