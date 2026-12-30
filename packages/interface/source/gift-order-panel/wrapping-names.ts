import { SHOP_TEXT_KEYS } from '../window-text-keys/shop-text-keys.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import type { ShapeFinder } from '../catalogue-controls.ts';

export const listPaperColors = (boxTypeIds: readonly number[], findShape: ShapeFinder) =>
  boxTypeIds.flatMap((boxTypeId, position) => {
    const hexCode = findShape({ products: [{ kind: 'floor', typeId: boxTypeId }] })?.color;
    return hexCode ? [{ boxTypeId, hexCode, name: `Colour ${position + 1}` }] : [];
  });

const findWrappingKey = (wanted: string, fallback: WindowTextKey): WindowTextKey =>
  SHOP_TEXT_KEYS.find((key) => key === wanted) ?? fallback;

export const findBoxKey = (boxNumber: number | 'default'): WindowTextKey =>
  findWrappingKey(`catalog.gift_wrapping_new.box.${boxNumber}`, 'catalog.gift_wrapping_new.box.default');

export const findRibbonKey = (ribbonNumber: number): WindowTextKey =>
  findWrappingKey(`catalog.gift_wrapping_new.ribbon.${ribbonNumber}`, 'catalog.gift_wrapping_new.ribbon.10');
