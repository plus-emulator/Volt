import type { FurnitureDescriber } from '@volt/interface';
import { type FurnitureNames, nameFurnitureIcon } from './furniture-names.ts';
import { loadFurnitureTexts } from './furniture-texts.ts';

interface DescriberSource {
  readonly names: Promise<FurnitureNames>;
  readonly titlesUrl: string;
  readonly iconUrl: string;
  readonly onFailure: () => void;
}

export const loadFurnitureDescriber = async (source: DescriberSource): Promise<FurnitureDescriber> => {
  const names = await source.names;
  const titles = await loadFurnitureTexts(source.titlesUrl, names, source.onFailure);
  return ({ kind, state, typeId }) => {
    const className = names[kind].get(typeId)?.className ?? '';
    return {
      title: titles[kind].get(typeId) || className,
      iconUrl: `${source.iconUrl}/${nameFurnitureIcon(className, state)}`,
    };
  };
};
