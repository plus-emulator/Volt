import type { Avatar, HolderReference, Position } from '@volt/world';

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

type FollowedAvatar = Pick<Avatar, 'accountId' | 'kind'>;

export interface RoomZoom {
  readonly level: () => number;
  readonly canChange: (steps: number) => boolean;
  readonly change: (steps: number) => void;
}

export interface RoomView {
  readonly zoom: RoomZoom;
  readonly followAvatar: (avatar: FollowedAvatar, onMove: (head: ScreenPoint | undefined) => void) => () => void;
  readonly followHolder: (holder: HolderReference, onMove: (top: ScreenPoint | undefined) => void) => () => void;
  readonly roomShift: () => ScreenPoint;
  readonly locatePosition: (position: Position) => ScreenPoint;
  readonly locateSpeaker: (roomIndex: number) => number;
}
