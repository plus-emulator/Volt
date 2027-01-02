import { type Accessor, createMemo } from 'solid-js';
import type { BuildingControls, FurnitureDescriber } from '../building-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { FLOOR_CATEGORY, LANDSCAPE_CATEGORY, WALLPAPER_CATEGORY } from './furniture-filters.ts';

interface DecorationTextKeys {
  readonly title: WindowTextKey;
  readonly text: WindowTextKey;
}

export const DECORATION_TEXTS: ReadonlyMap<number | undefined, DecorationTextKeys> = new Map([
  [WALLPAPER_CATEGORY, { title: 'inventory.furni.item.wallpaper.name', text: 'inventory.furni.item.wallpaper.desc' }],
  [FLOOR_CATEGORY, { title: 'inventory.furni.item.floor.name', text: 'inventory.furni.item.floor.desc' }],
  [LANDSCAPE_CATEGORY, { title: 'inventory.furni.item.landscape.name', text: 'inventory.furni.item.landscape.desc' }],
]);

const nameDecorations =
  (describe: FurnitureDescriber, readText: TextReader): FurnitureDescriber =>
  (furniture) => {
    const texts = DECORATION_TEXTS.get(furniture.category);
    if (!texts) return describe(furniture);
    const title = readText(texts.title);
    return { title, searched: title.toLowerCase(), iconUrl: describe(furniture).iconUrl };
  };

export const followDescriber = (loadDescriber: BuildingControls['loadDescriber']): Accessor<FurnitureDescriber> => {
  const readText = useWindowTexts();
  const describer = createMemo(() => loadDescriber());
  return createMemo(() => nameDecorations(describer(), readText));
};
