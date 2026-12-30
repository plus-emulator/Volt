import type { FloorFurniture } from './furniture.ts';
import type { FurnitureType } from './wired-exchange.ts';

type ChestFurniture = Pick<FloorFurniture, 'properties' | 'state'>;

const MOST_FLOATING_FURNITURE = 4;

export const hasNoWired = ({ properties }: Pick<ChestFurniture, 'properties'>): boolean =>
  properties.get('is_wired_enabled') === '0';

export const listFloatingFurniture = ({ properties, state }: ChestFurniture): readonly FurnitureType[] => {
  const isOpen = Number(state) % 2 === 1;
  const entries = isOpen ? (properties.get('visuals') ?? '').split(';') : [];
  return entries
    .map((entry): FurnitureType => {
      const [isWall, typeId] = entry.split(',');
      return { kind: isWall === 'true' ? 'wall' : 'floor', typeId: Number(typeId), posterId: '' };
    })
    .filter(({ typeId }) => typeId > 0)
    .slice(0, MOST_FLOATING_FURNITURE);
};
