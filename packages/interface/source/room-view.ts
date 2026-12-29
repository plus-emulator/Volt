import type { Avatar, HolderReference, Position } from '@volt/world';

export interface Portrait {
  readonly face: ImageData;
  readonly shirtColor: string;
}

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

type FollowedAvatar = Pick<Avatar, 'accountId' | 'kind'>;

export interface RoomView {
  readonly followAvatar: (avatar: FollowedAvatar, onMove: (head: ScreenPoint | undefined) => void) => () => void;
  readonly followHolder: (holder: HolderReference, onMove: (top: ScreenPoint | undefined) => void) => () => void;
  readonly cameraShift: () => ScreenPoint;
  readonly locatePosition: (position: Position) => ScreenPoint;
  readonly locateSpeaker: (roomIndex: number) => number;
  readonly loadPortrait: (speaker: Pick<Avatar, 'figure' | 'kind'>) => Promise<Portrait | undefined>;
  readonly loadFigureImage: (avatar: Pick<Avatar, 'figure' | 'kind'>) => Promise<ImageData | undefined>;
}
