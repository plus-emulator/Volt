import type { FloorPlan, FloorPlanDraft, Tile } from '@volt/world';
import { type Layer, paintLayer } from '../variable-pictures/layers.ts';

interface PreviewTile {
  readonly left: number;
  readonly top: number;
  readonly picture: number;
}

const TILE_SIZE = 18;
const FIRST_TILE_TOP = 52;
const ENTRY_PICTURE = 16;
const STEP = { across: 8, down: 4, up: 8 };
const SURROUNDED = 15;
const CORNERS = [
  { across: -1, down: -1 },
  { across: 1, down: -1 },
  { across: -1, down: 1 },
  { across: 1, down: 1 },
];

const choosePicture = (plan: FloorPlan, { x, y }: Tile, height: number): number => {
  const isStep = (across: number, down: number): boolean =>
    plan.heightAt({ x: x + across, y: y + down }) === height + 1;
  const corners = CORNERS.map(({ across, down }) => isStep(across, down) || isStep(across, 0) || isStep(0, down));
  const picture = corners.reduce((sum, isRaised, corner) => (isRaised ? sum + 2 ** corner : sum), 0);
  return picture === SURROUNDED ? 0 : picture;
};

const listPreviewTiles = ({ entryTile, plan }: Pick<FloorPlanDraft, 'entryTile' | 'plan'>): readonly PreviewTile[] => {
  const tiles: PreviewTile[] = [];
  for (let y = 0; y < plan.length; y += 1) {
    for (let x = 0; x < plan.width; x += 1) {
      const height = plan.heightAt({ x, y });
      if (height === undefined) continue;
      const isEntry = x === entryTile.x && y === entryTile.y;
      tiles.push({
        left: STEP.across * (x - y),
        top: STEP.down * (x + y) - STEP.up * height,
        picture: isEntry ? ENTRY_PICTURE : choosePicture(plan, { x, y }, height),
      });
    }
  }
  return tiles;
};

const findRange = (places: readonly number[]) => {
  const first = Math.min(...places);
  return { first, size: places.length > 0 ? Math.max(...places) - first + TILE_SIZE : 0 };
};

export const paintFloorPreview = (
  canvas: HTMLCanvasElement,
  sheet: Layer,
  draft: Pick<FloorPlanDraft, 'entryTile' | 'plan'>,
): void => {
  const tiles = listPreviewTiles(draft);
  const across = findRange(tiles.map(({ left }) => left));
  const down = findRange(tiles.map(({ top }) => top));
  paintLayer(canvas, { width: across.size, height: down.size }, (context) => {
    for (const { left, picture, top } of tiles) {
      const pictureTop = FIRST_TILE_TOP + picture * TILE_SIZE;
      const place = [left - across.first, top - down.first] as const;
      context.drawImage(sheet, 0, pictureTop, TILE_SIZE, TILE_SIZE, ...place, TILE_SIZE, TILE_SIZE);
    }
  });
};
