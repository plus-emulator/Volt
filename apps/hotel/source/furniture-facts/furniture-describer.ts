import type { FurnitureDescriber, TextReplacer } from '@volt/interface';
import { type FurnitureNames, nameFurnitureIcon, POSTER_CLASS } from '../hotel-files/furniture-names.ts';
import { loadFurnitureTexts } from './furniture-texts.ts';
import { loadText } from '../hotel-files/load-text.ts';
import { readMessageTexts } from '../hotel-files/message-texts.ts';

interface DescriberSource {
  readonly names: Promise<FurnitureNames>;
  readonly titlesUrl: string;
  readonly posterTitlesUrl: string;
  readonly iconUrl: string;
  readonly replacer: TextReplacer;
}

export const loadFurnitureDescriber = async (source: DescriberSource): Promise<FurnitureDescriber> => {
  const { replacer } = source;
  const names = await source.names;
  const [titles, posterTitles] = await Promise.all([
    loadFurnitureTexts(source.titlesUrl, names),
    loadText(source.posterTitlesUrl).then((text) => readMessageTexts(text)),
  ]);
  return ({ kind, state = '', typeId }) => {
    const className = names[kind].get(typeId)?.className ?? '';
    const posterTitle = className === POSTER_CLASS ? posterTitles.get(state) : undefined;
    const title = posterTitle || titles[kind].get(typeId);
    return {
      get title() {
        return title ? replacer.show(title) : className;
      },
      get searched() {
        return replacer.search(title || className);
      },
      iconUrl: `${source.iconUrl}/${nameFurnitureIcon(className, state)}`,
    };
  };
};
