import type { FurnitureDescriber, TextReplacer } from '@volt/interface';
import type { FurnitureNames } from '../hotel-files/furniture-names.ts';
import { loadText } from '../hotel-files/load-text.ts';
import { readMessageTexts } from '../hotel-files/message-texts.ts';

interface ProductSources {
  readonly names: Promise<FurnitureNames>;
  readonly loadDescriber: () => Promise<FurnitureDescriber>;
  readonly productTitlesUrl: string;
  readonly replacer: TextReplacer;
}

const FURNITURE_KINDS = ['floor', 'wall'] as const;

export const loadProductNamer = async (
  sources: ProductSources,
): Promise<(productCode: string) => string | undefined> => {
  const [names, describe, productTitles] = await Promise.all([
    sources.names,
    sources.loadDescriber(),
    loadText(sources.productTitlesUrl),
  ]);
  const titles = readMessageTexts(productTitles, '|');
  return (productCode) => {
    const [title] = titles.get(productCode)?.split('|') ?? [];
    if (title) return sources.replacer.show(title);
    for (const kind of FURNITURE_KINDS) {
      const [typeId] = names[kind].entries().find(([, { className }]) => className === productCode) ?? [];
      if (typeId !== undefined) return describe({ kind, typeId }).title;
    }
    return undefined;
  };
};
