import type { Point } from './projection.ts';

export interface DarkArea {
  readonly depth: number;
  readonly center: Point;
  readonly radius: Point;
  readonly edge: number;
}
