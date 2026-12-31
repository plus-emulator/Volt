import { type Accessor, createMemo } from 'solid-js';

interface BarPlace {
  readonly stage: number;
  readonly share: number;
}

interface BarMotion extends BarPlace {
  readonly milliseconds: number;
}

const SHARES_PER_SQUARE_MILLISECOND = 1e-5;

const measureMotion = (distance: number): number => 2 * Math.sqrt(Math.abs(distance) / SHARES_PER_SQUARE_MILLISECOND);

export const createBarMotion = (place: Accessor<BarPlace>): Accessor<BarMotion> =>
  createMemo<BarMotion>((previous) => {
    const { share, stage } = place();
    const distance = previous?.stage === stage ? share - previous.share : 0;
    return { stage, share, milliseconds: measureMotion(distance) };
  });
