import type { LampSettings } from '@volt/scene';

export interface PhotoRoom {
  readonly packets: string;
  readonly lamps: LampSettings | undefined;
}

export interface PhotoView {
  readonly width: number;
  readonly height: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly x: number;
  readonly y: number;
  readonly cropWidth: number;
  readonly cropHeight: number;
  readonly locationX: number;
  readonly locationY: number;
  readonly locationZ: number;
}

export interface ChosenEffect {
  readonly name: string;
  readonly strength: number;
}

export interface CameraJob {
  readonly room: PhotoRoom;
  readonly view: PhotoView;
  readonly effects: readonly ChosenEffect[];
  readonly isZoomed: boolean;
}

const LAMP_PLUGIN = 'lampglow';
const FULL_PERCENTAGE = 100;
const PHOTO_SIZES = new Set([110, 320]);

export const readFields = (value: unknown): ReadonlyMap<string, unknown> =>
  new Map(typeof value === 'object' && value !== null ? Object.entries(value) : []);

const readList = (value: unknown): readonly unknown[] => (Array.isArray(value) ? value : []);

const readNumber = (fields: ReadonlyMap<string, unknown>, name: string): number => {
  const value = fields.get(name);
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`The job has no number "${name}"`);
  return value;
};

const readPhotoSize = (fields: ReadonlyMap<string, unknown>, name: string): number => {
  const size = readNumber(fields, name);
  if (!PHOTO_SIZES.has(size)) throw new RangeError(`The photo page does not draw the size ${size}`);
  return size;
};

const readText = (fields: ReadonlyMap<string, unknown>, name: string): string => {
  const value = fields.get(name);
  if (typeof value !== 'string') throw new TypeError(`The job has no text "${name}"`);
  return value;
};

const readTypes = (value: unknown): ReadonlySet<number> =>
  new Set(readList(value).filter((typeId) => typeof typeId === 'number'));

const readLamps = (plugins: unknown): LampSettings | undefined => {
  const plugin = readList(plugins)
    .map(readFields)
    .find((fields) => fields.get('id') === LAMP_PLUGIN);
  if (!plugin) return undefined;
  const answer = readFields(plugin.get('data'));
  return {
    lampTypes: readTypes(answer.get('lamps')),
    reversedLampTypes: readTypes(answer.get('reversedLamps')),
    brightness: readNumber(answer, 'brightness') / FULL_PERCENTAGE,
    reach: readNumber(answer, 'reach'),
  };
};

const readRoom = (value: unknown): PhotoRoom => {
  const scene = readFields(value);
  return { packets: readText(scene, 'packets'), lamps: readLamps(scene.get('plugins')) };
};

const readView = (value: unknown): PhotoView => {
  const view = readFields(value);
  return {
    width: readNumber(view, 'width'),
    height: readNumber(view, 'height'),
    offsetX: readNumber(view, 'offsetX'),
    offsetY: readNumber(view, 'offsetY'),
    x: readNumber(view, 'x'),
    y: readNumber(view, 'y'),
    cropWidth: readPhotoSize(view, 'cropWidth'),
    cropHeight: readPhotoSize(view, 'cropHeight'),
    locationX: readNumber(view, 'locationX'),
    locationY: readNumber(view, 'locationY'),
    locationZ: readNumber(view, 'locationZ'),
  };
};

const readEffect = (value: unknown): ChosenEffect => {
  const effect = readFields(value);
  return { name: readText(effect, 'name'), strength: readNumber(effect, 'strength') };
};

export const readPreparation = (value: unknown): Pick<CameraJob, 'room'> & { readonly view: PhotoView | undefined } => {
  const preparation = readFields(value);
  const view = preparation.get('viewport');
  return { room: readRoom(preparation.get('scene')), view: view === undefined ? undefined : readView(view) };
};

export const readCameraJob = (value: unknown): CameraJob => {
  const job = readFields(value);
  return {
    room: readRoom(job.get('scene')),
    view: readView(job.get('viewport')),
    effects: readList(job.get('effects')).map(readEffect),
    isZoomed: job.get('zoom') === true,
  };
};
