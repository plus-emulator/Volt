import type { Tile } from '@volt/world';

export const listLineTiles = (from: Tile, to: Tile): readonly Tile[] => {
  const isSteep = Math.abs(to.y - from.y) >= Math.abs(to.x - from.x);
  const along = isSteep ? 'y' : 'x';
  const across = isSteep ? 'x' : 'y';
  const [first, last] = from[along] > to[along] ? [to, from] : [from, to];
  const length = last[along] - first[along];
  const rise = last[across] - first[across];
  const between = Array.from({ length: Math.max(0, length - 1) }, (_tile, index) => {
    const step = index + 1;
    const shift = Math.sign(rise) * Math.ceil((2 * step * Math.abs(rise) - length) / (2 * length));
    const [main, side] = [first[along] + step, first[across] + shift];
    return isSteep ? { x: side, y: main } : { x: main, y: side };
  });
  return [to, ...between];
};
