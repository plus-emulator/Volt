import type { Posture } from '@volt/world';

interface FurnitureName {
  readonly className: string;
  readonly artName: string;
  readonly colorNumber: number;
  readonly posture: Posture | undefined;
}

export interface FurnitureNames {
  readonly floor: ReadonlyMap<number, FurnitureName>;
  readonly wall: ReadonlyMap<number, FurnitureName>;
}

const isRestingPosture = (value: string | undefined): value is Posture =>
  value === 'sit' || value === 'stand' || value === 'lay';

const parseName = (entry: string): FurnitureName => {
  const [className = '', posture] = entry.split('|');
  const [artName = '', colorNumber = '0'] = className.replaceAll('.', '_').split('*');
  return {
    className,
    artName,
    colorNumber: Number(colorNumber),
    posture: isRestingPosture(posture) ? posture : undefined,
  };
};

const parseNames = (list: string): ReadonlyMap<number, FurnitureName> => {
  const names = new Map<number, FurnitureName>();
  let typeId = 0;
  for (const entry of list.split('\n')) {
    const separator = entry.indexOf('|');
    typeId += separator === 0 ? 1 : Number(entry.slice(0, separator));
    names.set(typeId, parseName(entry.slice(separator + 1)));
  }
  return names;
};

export const loadFurnitureNames = async (url: string): Promise<FurnitureNames> => {
  const response = await fetch(url);
  const [floorList = '', wallList = ''] = (await response.text()).split('\n\n');
  return { floor: parseNames(floorList), wall: parseNames(wallList) };
};
