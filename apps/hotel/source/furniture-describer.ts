import type { FurnitureDescriber } from '@volt/interface';
import type { FurnitureNames } from './furniture-names.ts';
import { loadFurnitureTexts } from './furniture-texts.ts';

const POSTER_CLASS = 'poster';

interface DescriberSource {
  readonly names: Promise<FurnitureNames>;
  readonly titlesUrl: string;
  readonly iconUrl: string;
}

export const loadFurnitureDescriber = async (source: DescriberSource): Promise<FurnitureDescriber> => {
  const names = await source.names;
  const titles = await loadFurnitureTexts(source.titlesUrl, names);
  return ({ kind, state = '', typeId }) => {
    const className = names[kind].get(typeId)?.className ?? '';
    const iconName = className === POSTER_CLASS ? `${POSTER_CLASS}${state}` : className.replace('*', '_');
    return {
      title: titles[kind].get(typeId) || className,
      iconUrl: `${source.iconUrl}/${iconName}_icon.png`,
    };
  };
};
