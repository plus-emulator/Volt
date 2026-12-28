export interface FurnitureNames {
  readonly floor: ReadonlyMap<number, string>;
  readonly wall: ReadonlyMap<number, string>;
}

const parseNames = (list: string): ReadonlyMap<number, string> => {
  const names = new Map<number, string>();
  let typeId = 0;
  for (const entry of list.split('\n')) {
    const separator = entry.indexOf('|');
    typeId += separator === 0 ? 1 : Number(entry.slice(0, separator));
    names.set(typeId, entry.slice(separator + 1));
  }
  return names;
};

export const loadFurnitureNames = async (url: string): Promise<FurnitureNames> => {
  const response = await fetch(url);
  const [floorList = '', wallList = ''] = (await response.text()).split('\n\n');
  return { floor: parseNames(floorList), wall: parseNames(wallList) };
};
