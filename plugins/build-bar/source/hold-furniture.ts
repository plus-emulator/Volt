import type { PluginApi, WarehouseFurniture } from '@volt/plugin-api';
import { tellUse } from './generated/messages.ts';

const NO_TYPE = 0;

export const holdFurniture = ({ messages, warehouse }: PluginApi, furniture: WarehouseFurniture): (() => void) => {
  const { height, kind, state, typeId } = furniture;
  const tellType = (heldTypeId: number): void =>
    messages.send(
      tellUse({ typeId: heldTypeId, hasHeight: height !== undefined, height: height ?? 0, state: Number(state) }),
    );
  if (kind === 'floor') tellType(typeId);
  const release = warehouse.hold(furniture);
  return () => {
    release();
    tellType(NO_TYPE);
  };
};
