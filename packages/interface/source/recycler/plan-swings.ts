export interface Swing {
  readonly rotation: number;
  readonly milliseconds: number;
}

export interface SpinPlan {
  readonly swings: readonly Swing[];
  readonly isWild: boolean;
}

const WILD_SPIN: SpinPlan = { swings: [{ rotation: -10_940, milliseconds: 5000 }], isWild: true };
const WIDEST_ROTATION = 88;
const EDGE = 5;
const LAST_SWING_FROM = 68;
const LAST_SWING_AFTER = 2700;
const DONE_FROM = 82;
const DONE_AFTER = 3000;
const FIRST_CHANCE_TO_RISE = 0.2;
const CHANCE_TO_RISE = 0.35;
const CHANCE_PER_MILLISECOND = 8e-5;

const pickBetween = (least: number, most: number): number => Math.floor(least + Math.random() * (most - least));

const isRising = (rotation: number, spentTime: number): boolean => {
  if (rotation <= EDGE - WIDEST_ROTATION) return true;
  if (rotation >= WIDEST_ROTATION - EDGE) return false;
  const chance = spentTime === 0 ? FIRST_CHANCE_TO_RISE : CHANCE_TO_RISE + spentTime * CHANCE_PER_MILLISECOND;
  return Math.random() <= chance;
};

const pickRotation = (rotation: number, spentTime: number): number => {
  if (rotation >= LAST_SWING_FROM && spentTime > LAST_SWING_AFTER) return WIDEST_ROTATION;
  const distance = pickBetween(20, 55);
  const target = isRising(rotation, spentTime) ? rotation + distance : rotation - distance;
  return Math.max(-WIDEST_ROTATION, Math.min(WIDEST_ROTATION, target));
};

const planSwings = (): readonly Swing[] => {
  const swings: Swing[] = [];
  let rotation = 0;
  let spentTime = 0;
  while (rotation < DONE_FROM || spentTime <= DONE_AFTER) {
    rotation = pickRotation(rotation, spentTime);
    const milliseconds = pickBetween(200, 400);
    spentTime += milliseconds;
    swings.push({ rotation, milliseconds });
  }
  return swings;
};

export const planSpin = (isWild: boolean): SpinPlan => (isWild ? WILD_SPIN : { swings: planSwings(), isWild });

export const measureSwings = (swings: readonly Swing[]): number =>
  swings.reduce((total, { milliseconds }) => total + milliseconds, 0);
