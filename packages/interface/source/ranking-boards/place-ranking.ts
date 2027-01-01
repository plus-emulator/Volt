import type { RankingPlace } from '@volt/world';
import { pinAbove } from '../pin-above.ts';
import type { RoomView, ScreenPoint } from '../room-view.ts';

const CORNER = 0.5;

const locateCorner = ({ locatePosition }: RoomView, { x, y }: Pick<RankingPlace, 'x' | 'y'>): ScreenPoint =>
  locatePosition({ x: x + CORNER, y: y + CORNER, z: 0 });

export const locateRanking = (view: RoomView, place: RankingPlace): ScreenPoint => {
  const corner = locateCorner(view, place);
  const scale = view.roomScale();
  return { x: corner.x + place.shift * scale, y: corner.y - place.altitude * scale };
};

export const findRankingPlace = (view: RoomView, { x, y }: ScreenPoint): RankingPlace => {
  const origin = locateCorner(view, { x: 0, y: 0 });
  const tile = view.findTile({ x: x - origin.x, y: y - origin.y });
  const corner = locateCorner(view, tile);
  const scale = view.roomScale();
  return {
    ...tile,
    shift: Math.round((x - corner.x) / scale),
    altitude: Math.round((corner.y - y) / scale),
  };
};

export const pinRanking = (view: RoomView, place: RankingPlace, isKeptInView: boolean): string => {
  const shift = view.roomShift();
  const spot = locateRanking(view, place);
  if (isKeptInView) return pinAbove(shift, spot);
  return `round(calc(${shift.x + spot.x}px - 50%), 1px) round(calc(${shift.y + spot.y}px - 100%), 1px)`;
};
