export interface Photo {
  readonly path: string;
  readonly takenBy: string;
  readonly takenById: number;
  readonly takenAt: Date | undefined;
}

const CAMERA_PATH = /^\/camera\/([\da-f-]{32,36})\.png$/i;
const MILLISECONDS_PER_SECOND = 1000;

const parseDetails = (furnitureState: string): ReadonlyMap<string, unknown> => {
  try {
    const details: unknown = JSON.parse(furnitureState);
    return new Map(typeof details === 'object' && details !== null ? Object.entries(details) : []);
  } catch {
    return new Map();
  }
};

export const readPhoto = (furnitureState: string): Photo | undefined => {
  const details = parseDetails(furnitureState);
  const readText = (name: string): string => {
    const detail = details.get(name);
    return typeof detail === 'string' ? detail : '';
  };
  const path = readText('w').replace(/_small\.png$/i, '.png');
  if (!CAMERA_PATH.test(path)) return undefined;
  const seconds = Number(details.get('t')) || 0;
  return {
    path,
    takenBy: readText('n') || readText('o'),
    takenById: Number(details.get('oi')) || 0,
    takenAt: seconds > 0 ? new Date(seconds * MILLISECONDS_PER_SECOND) : undefined,
  };
};

export const findPrintId = (path: string): string | undefined => CAMERA_PATH.exec(path)?.[1];

export const findRoomPicturePath = (roomId: number): string => `/camera/thumbnail/${roomId}.png`;

export const findThumbnailPath = ({ path }: Photo): string => path.replace(/\.png$/i, '_small.png');
