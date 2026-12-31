export type Stacking = readonly [left: number, top: number, across: number, down: number];

export const PLAIN_STACKING: Stacking = [0, -2, 0, 3];

export const readStacking = (bubble: HTMLElement): Stacking => {
  const [left, top, across, down] = getComputedStyle(bubble)
    .getPropertyValue('--stacking')
    .split(' ')
    .map(Number)
    .filter(Number.isFinite);
  if (left === undefined || top === undefined || across === undefined || down === undefined) return PLAIN_STACKING;
  return [left, top, across, down];
};
