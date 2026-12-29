const STRAIGHT = 1;
const DIAGONAL = Math.SQRT2;

export interface Mask {
  readonly width: number;
  readonly height: number;
  readonly distances: Float32Array;
}

interface Neighbour {
  readonly across: number;
  readonly down: number;
  readonly cost: number;
}

const NEIGHBOURS_ABOVE: readonly Neighbour[] = [
  { across: -1, down: 0, cost: STRAIGHT },
  { across: 0, down: -1, cost: STRAIGHT },
  { across: -1, down: -1, cost: DIAGONAL },
  { across: 1, down: -1, cost: DIAGONAL },
];

const NEIGHBOURS_BELOW: readonly Neighbour[] = NEIGHBOURS_ABOVE.map(({ across, cost, down }) => ({
  across: -across,
  down: -down,
  cost,
}));

const spread = ({ distances, width }: Mask, position: number, neighbours: readonly Neighbour[]): void => {
  let nearest = distances[position] ?? 0;
  for (const { across, cost, down } of neighbours) {
    const distance = distances[position + across + down * width] ?? Number.POSITIVE_INFINITY;
    nearest = Math.min(nearest, distance + cost);
  }
  distances[position] = nearest;
};

export const measureDistances = (mask: Mask): void => {
  const { length } = mask.distances;
  for (let position = 0; position < length; position += 1) spread(mask, position, NEIGHBOURS_ABOVE);
  for (let position = length - 1; position >= 0; position -= 1) spread(mask, position, NEIGHBOURS_BELOW);
};
