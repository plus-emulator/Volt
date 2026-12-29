import { type FloorFurniture, PLAIN_FURNITURE } from '@volt/world';
import type { Accessor } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LivePanelProps } from './live-panel-props.ts';

const REMOVED_FURNITURE: FloorFurniture = {
  ...PLAIN_FURNITURE,
  id: 0,
  typeId: 0,
  state: '',
  rotation: 0,
  position: { x: 0, y: 0, z: 0 },
};

export const followFurniture = (props: LivePanelProps): Accessor<FloorFurniture> =>
  followSource(props.controls.room, ({ floorFurniture }) => floorFurniture.get(props.furnitureId) ?? REMOVED_FURNITURE);
