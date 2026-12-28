import type { FurnitureDescriber } from '@volt/interface';
import type { FurnitureNames } from './furniture-names.ts';

const SECTION_SEPARATOR = '\f';

interface DescriberSource {
  readonly names: Promise<FurnitureNames>;
  readonly titlesUrl: string;
  readonly iconUrl: string;
}

const pairTitles = (typeIds: Iterable<number>, titles: string): ReadonlyMap<number, string> => {
  const titleList = titles.split('\n');
  return new Map([...typeIds].map((typeId, position) => [typeId, titleList[position] ?? '']));
};

export const loadFurnitureDescriber = async (source: DescriberSource): Promise<FurnitureDescriber> => {
  const [names, response] = await Promise.all([source.names, fetch(source.titlesUrl)]);
  const [floorTitles = '', wallTitles = ''] = (await response.text()).split(SECTION_SEPARATOR);
  const titles = {
    floor: pairTitles(names.floor.keys(), floorTitles),
    wall: pairTitles(names.wall.keys(), wallTitles),
  };
  return ({ kind, typeId }) => {
    const className = names[kind].get(typeId)?.className ?? '';
    return {
      title: titles[kind].get(typeId) || className,
      iconUrl: `${source.iconUrl}/${className.replace('*', '_')}_icon.png`,
    };
  };
};
