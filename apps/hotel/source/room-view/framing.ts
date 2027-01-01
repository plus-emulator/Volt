import type { Point } from '@volt/scene';

export interface Framing {
  readonly focus: Point;
  readonly zoom: number;
  readonly sway: Point;
}

export interface Director {
  readonly direct: (focus: Point, now: number) => Framing;
  readonly findNextChange: (now: number) => number;
}
