import { type FloorPlan, type Tile, writeTileKey } from '@volt/world';
import { drawBlended, type Layer, paintLayer } from '../variable-pictures/layers.ts';
import { DULL_HEIGHT_COLORS, HEIGHT_COLORS, HEIGHT_STEPS } from './floor-colors.ts';
import { measureMap, placeTile, type Zoom } from './map-geometry.ts';

export interface ShownFloor {
  readonly plan: FloorPlan;
  readonly entryTile: Tile;
  readonly occupiedKeys: ReadonlySet<string>;
  readonly zoom: Zoom;
}

const TILE_ART = {
  1: { width: 18, height: 9, top: 0, entryTop: 9 },
  2: { width: 34, height: 17, top: 18, entryTop: 35 },
};
const TINTED_SIZE = { width: 34, height: 35 };
const NEIGHBOR_STEPS = [-1, 0, 1];
const TILES_PER_CHANGE = NEIGHBOR_STEPS.length ** 2;

const isSameTile = (one: Tile, other: Tile): boolean => one.x === other.x && one.y === other.y;

export class MapPainter {
  readonly #canvas: HTMLCanvasElement;
  readonly #sheet: Layer;
  readonly #tintedTiles = new Map<string, Layer>();
  #shown: ShownFloor | undefined;

  constructor(canvas: HTMLCanvasElement, sheet: Layer) {
    this.#canvas = canvas;
    this.#sheet = sheet;
  }

  paint(floor: ShownFloor): void {
    const changedTiles = this.#listChangedTiles(floor);
    this.#shown = floor;
    if (changedTiles) this.#repaint(floor, changedTiles);
    else this.#paintWhole(floor);
  }

  #listChangedTiles({ entryTile, occupiedKeys, plan, zoom }: ShownFloor): readonly Tile[] | undefined {
    const shown = this.#shown;
    if (shown?.zoom !== zoom || shown.occupiedKeys !== occupiedKeys) return undefined;
    if (shown.plan.width !== plan.width || shown.plan.length !== plan.length) return undefined;
    const entryTiles = isSameTile(shown.entryTile, entryTile) ? [] : [shown.entryTile, entryTile];
    const changedTiles = [...plan.listChangedTiles(shown.plan), ...entryTiles];
    return changedTiles.length * TILES_PER_CHANGE < plan.width * plan.length ? changedTiles : undefined;
  }

  #paintWhole(floor: ShownFloor): void {
    const { length, width } = floor.plan;
    paintLayer(this.#canvas, measureMap(width, length, floor.zoom), (context) => {
      for (let y = 0; y < length; y += 1) {
        for (let x = 0; x < width; x += 1) this.#paintTile(context, floor, { x, y });
      }
    });
  }

  #repaint(floor: ShownFloor, tiles: readonly Tile[]): void {
    const context = this.#canvas.getContext('2d');
    if (!context) return;
    const { height, width } = TILE_ART[floor.zoom];
    for (const { x, y } of tiles) {
      const { left, top } = placeTile({ x, y }, floor.plan.length, floor.zoom);
      context.save();
      context.beginPath();
      context.rect(left, top, width, height);
      context.clip();
      context.clearRect(left, top, width, height);
      for (const down of NEIGHBOR_STEPS) {
        for (const across of NEIGHBOR_STEPS) this.#paintTile(context, floor, { x: x + across, y: y + down });
      }
      context.restore();
    }
  }

  #paintTile(context: CanvasRenderingContext2D, floor: ShownFloor, tile: Tile): void {
    const { entryTop, height, top: plainTop, width } = TILE_ART[floor.zoom];
    const isEntry = isSameTile(tile, floor.entryTile);
    const layer = isEntry ? this.#sheet : this.#findTintedTile(floor, tile);
    if (!layer) return;
    const { left, top } = placeTile(tile, floor.plan.length, floor.zoom);
    context.drawImage(layer, 0, isEntry ? entryTop : plainTop, width, height, left, top, width, height);
  }

  #findTintedTile({ occupiedKeys, plan }: ShownFloor, tile: Tile): Layer | undefined {
    const height = plan.heightAt(tile);
    if (height === undefined) return undefined;
    const colors = occupiedKeys.has(writeTileKey(tile)) ? DULL_HEIGHT_COLORS : HEIGHT_COLORS;
    const color = colors[Math.min(height, HEIGHT_STEPS - 1)];
    return color === undefined ? undefined : (this.#tintedTiles.get(color) ?? this.#tintTiles(color));
  }

  #tintTiles(color: string): Layer {
    const tinted = document.createElement('canvas');
    paintLayer(tinted, TINTED_SIZE, (context) => {
      context.fillStyle = color;
      context.fillRect(0, 0, TINTED_SIZE.width, TINTED_SIZE.height);
      drawBlended(context, 'multiply', () => context.drawImage(this.#sheet, 0, 0));
      drawBlended(context, 'destination-in', () => context.drawImage(this.#sheet, 0, 0));
    });
    this.#tintedTiles.set(color, tinted);
    return tinted;
  }
}
