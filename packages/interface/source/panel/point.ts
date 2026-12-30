export interface Point {
  readonly x: number;
  readonly y: number;
}

export const isSamePoint = (first: Point | undefined, second: Point | undefined): boolean =>
  first?.x === second?.x && first?.y === second?.y;
