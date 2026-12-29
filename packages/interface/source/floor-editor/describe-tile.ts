import { type Tile, type TileArea, writeTileKey } from '@volt/world';
import type { PaintedFloorMap } from './paint-floor-map.ts';

type DescribedMap = Pick<PaintedFloorMap, 'entryTile' | 'occupiedKeys' | 'plan'>;

export const describeTile = ({ entryTile, occupiedKeys, plan }: DescribedMap, tile: Tile, area: TileArea): string => {
  const height = plan.heightAt(tile);
  const isDoor = tile.x === entryTile.x && tile.y === entryTile.y;
  const isMarking = area.width * area.length > 1;
  return [
    `Column ${tile.x + 1}, row ${tile.y + 1}`,
    height === undefined ? 'no floor' : `height ${height}`,
    isDoor && 'door',
    occupiedKeys.has(writeTileKey(tile)) && 'furniture',
    isMarking && `${area.width} by ${area.length} tiles marked`,
  ]
    .filter(Boolean)
    .join(', ');
};
