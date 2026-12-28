import type { FurnitureDescriber } from '@volt/interface';
import type { FurnitureNames } from './furniture-names.ts';

const SECTION_SEPARATOR = '\f';

interface DescriberSource {
  readonly names: Promise<FurnitureNames>;
  readonly titlesUrl: string;
  readonly iconUrl: string;
}

const pairTitles = (names: ReadonlyMap<number, string>, titles: string): ReadonlyMap<number, string> => {
  const titleList = titles.split('\n');
  return new Map([...names.keys()].map((typeId, position) => [typeId, titleList[position] ?? '']));
};

export const loadFurnitureDescriber = async (source: DescriberSource): Promise<FurnitureDescriber> => {
  const [names, response] = await Promise.all([source.names, fetch(source.titlesUrl)]);
  const [floorTitles = '', wallTitles = ''] = (await response.text()).split(SECTION_SEPARATOR);
  const titles = { floor: pairTitles(names.floor, floorTitles), wall: pairTitles(names.wall, wallTitles) };
  return ({ kind, typeId }) => {
    const [className = ''] = names[kind].get(typeId)?.split('|') ?? [];
    return {
      title: titles[kind].get(typeId) || className,
      iconUrl: `${source.iconUrl}/${className.replace('*', '_')}_icon.png`,
    };
  };
};
