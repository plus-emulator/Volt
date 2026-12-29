import { readPhotoDetails } from './photo-details.ts';

export interface Photo {
  readonly path: string;
  readonly takenBy: string;
  readonly takenById: number;
  readonly takenAt: Date | undefined;
}

const CAMERA_PATH = /^\/camera\/([\da-f-]{32,36})\.png$/i;
const MILLISECONDS_PER_SECOND = 1000;

export const readPhoto = (furnitureState: string): Photo | undefined => {
  const { readNumber, readText } = readPhotoDetails(furnitureState);
  const path = readText('w').replace(/_small\.png$/i, '.png');
  if (!CAMERA_PATH.test(path)) return undefined;
  const seconds = readNumber('t');
  return {
    path,
    takenBy: readText('n') || readText('o'),
    takenById: readNumber('oi'),
    takenAt: seconds > 0 ? new Date(seconds * MILLISECONDS_PER_SECOND) : undefined,
  };
};

export const findPrintId = (path: string): string | undefined => CAMERA_PATH.exec(path)?.[1];

export const findRoomPicturePath = (roomId: number): string => `/camera/thumbnail/${roomId}.png`;

export const findThumbnailPath = ({ path }: Photo): string => path.replace(/\.png$/i, '_small.png');
