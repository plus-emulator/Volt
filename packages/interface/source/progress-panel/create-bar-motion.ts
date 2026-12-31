import { type Accessor, createMemo } from 'solid-js';

interface BarPlace {
  readonly stage: number;
  readonly share: number;
}

interface BarMotion extends BarPlace {
  readonly milliseconds: number;
}

const SHARES_PER_SQUARE_MILLISECOND = 1e-5;

export const createBarMotion = (place: Accessor<BarPlace>): Accessor<BarMotion> =>
  createMemo<BarMotion>((previous) => {
    const { share, stage } = place();
    const distance = previous?.stage === stage ? Math.abs(share - previous.share) : 0;
    return { stage, share, milliseconds: 2 * Math.sqrt(distance / SHARES_PER_SQUARE_MILLISECOND) };
  });
