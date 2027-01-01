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

type Follower<Target> = (target: Target, onMove: (top: ScreenPoint | undefined) => void) => () => void;

export interface RoomView {
  readonly zoom: RoomZoom;
  readonly followAvatar: Follower<FollowedAvatar>;
  readonly followFigure: Follower<FollowedAvatar>;
  readonly followHolder: Follower<HolderReference>;
  readonly followHolderFrame: Follower<HolderReference>;
  readonly roomShift: () => ScreenPoint;
  readonly locatePosition: (position: Position) => ScreenPoint;
  readonly locateSpeaker: (roomIndex: number) => number;
}
