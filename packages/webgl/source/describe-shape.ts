import type { LightShape, SurfacePlane } from '@volt/scene';
import { LIGHT_KINDS } from './light-kinds.ts';

export const UNLIT: readonly number[] = [0, 0, 0, LIGHT_KINDS.unlit, 0, 0, 0, 0];

export const describePlane = (plane: SurfacePlane | undefined): readonly number[] => {
  if (!plane) return UNLIT;
  const { facing, offset } = plane;
  const [x, y, z] = [Number(facing === 'east'), Number(facing === 'south'), Number(facing === 'up')];
  return [x * offset, y * offset, z * offset, LIGHT_KINDS.flat, x, y, z, 0];
};

export const describeShape = (shape: LightShape | undefined, blockerNumber = 0): readonly number[] => {
  if (!shape) return UNLIT;
  const { kind, place, size } = shape;
  return [place.x, place.y, place.z, LIGHT_KINDS[kind], size.x, size.y, size.z, blockerNumber];
};
