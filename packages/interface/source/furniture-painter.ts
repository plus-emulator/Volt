import type { OwnedFurniture } from '@volt/world';

export interface FurniturePainter {
  readonly rotations: readonly number[];
  readonly states: readonly number[];
  readonly paint: (rotation: number, state: string, properties?: ReadonlyMap<string, string>) => ImageData | undefined;
}

export type FurniturePainterLoader = (
  furniture: Pick<OwnedFurniture, 'kind' | 'typeId' | 'state'> &
    Partial<Pick<OwnedFurniture, 'groupLook' | 'wrapping'>> & { readonly placedId?: number },
) => Promise<FurniturePainter | undefined>;
