import type { FurnitureFinder } from '@volt/interface';
import type { Posture } from '@volt/world';
import { loadText } from './load-text.ts';

export interface FurnitureName {
  readonly className: string;
  readonly artName: string;
  readonly colorNumber: number;
  readonly posture: Posture | undefined;
}

type FurnitureNameList = Pick<ReadonlyMap<number, FurnitureName>, 'entries' | 'get' | 'keys'>;

export interface FurnitureNames {
  readonly floor: FurnitureNameList;
  readonly wall: FurnitureNameList;
}

export const UNKNOWN_FURNITURE: FurnitureName = { className: '', artName: '', colorNumber: 0, posture: undefined };

export const POSTER_CLASS = 'poster';
const LOOK_OF_UNNUMBERED_POSTER = '1';

const isRestingPosture = (value: string | undefined): value is Posture =>
  value === 'sit' || value === 'stand' || value === 'lay';

class PackedName implements FurnitureName {
  readonly className: string;
  readonly posture: Posture | undefined;

  constructor(entry: string) {
    const [className = '', posture] = entry.split('|');
    this.className = className;
    this.posture = isRestingPosture(posture) ? posture : undefined;
  }

  get artName(): string {
    return this.#splitClassName()[0] ?? '';
  }

  get colorNumber(): number {
    return Number(this.#splitClassName()[1] ?? 0);
  }

  #splitClassName(): readonly string[] {
    return this.className.replaceAll('.', '_').split('*');
  }
}

class PackedNames implements FurnitureNameList {
  readonly #list: string;
  readonly #typeIds: Uint32Array;
  readonly #starts: Uint32Array;

  constructor(list: string) {
    const typeIds: number[] = [];
    const starts: number[] = [];
    let typeId = 0;
    for (let lineStart = 0; lineStart <= list.length; ) {
      const separator = list.indexOf('|', lineStart);
      typeId += separator === lineStart ? 1 : Number(list.slice(lineStart, separator));
      typeIds.push(typeId);
      starts.push(separator + 1);
      const lineEnd = list.indexOf('\n', separator);
      lineStart = lineEnd < 0 ? Number.POSITIVE_INFINITY : lineEnd + 1;
    }
    this.#list = list;
    this.#typeIds = Uint32Array.from(typeIds);
    this.#starts = Uint32Array.from(starts);
  }

  get(typeId: number): FurnitureName | undefined {
    let position = 0;
    let end = this.#typeIds.length;
    while (position < end) {
      const middle = (position + end) >>> 1;
      if ((this.#typeIds[middle] ?? 0) < typeId) position = middle + 1;
      else end = middle;
    }
    return this.#typeIds[position] === typeId ? this.#read(position) : undefined;
  }

  keys(): MapIterator<number> {
    return this.#typeIds.values();
  }

  entries(): MapIterator<[number, FurnitureName]> {
    return this.#typeIds.entries().map(([position, typeId]) => [typeId, this.#read(position)]);
  }

  #read(position: number): FurnitureName {
    const start = this.#starts[position] ?? 0;
    const end = this.#list.indexOf('\n', start);
    return new PackedName(this.#list.slice(start, end < 0 ? undefined : end));
  }
}

export const loadFurnitureNames = async (url: string, onMissing: () => void): Promise<FurnitureNames> => {
  const text = await loadText(url);
  if (!text) onMissing();
  const [floorList = '', wallList = ''] = text.split('\n\n');
  return { floor: new PackedNames(floorList), wall: new PackedNames(wallList) };
};

export const createFurnitureFinder = (names: FurnitureNames): FurnitureFinder => {
  const furnitureByClass = new Map<string, ReturnType<FurnitureFinder>>();
  for (const kind of ['wall', 'floor'] as const) {
    for (const [typeId, { className }] of names[kind].entries()) furnitureByClass.set(className, { kind, typeId });
  }
  return (className) => furnitureByClass.get(className);
};

const namePosterIcon = (state: string): string =>
  `${POSTER_CLASS}${state.replaceAll(/\W/g, '') || LOOK_OF_UNNUMBERED_POSTER}`;

export const nameFurnitureIcon = (className: string, state = ''): string =>
  `${className === POSTER_CLASS ? namePosterIcon(state) : className.replaceAll('.', '_').replace('*', '_')}_icon.png`;

const POSTER_NUMBER = /^\d+$/;

export const nameFurnitureArt = ({ artName }: FurnitureName, state: string): string =>
  artName === POSTER_CLASS && POSTER_NUMBER.test(state) ? `${POSTER_CLASS}${state}` : artName;
