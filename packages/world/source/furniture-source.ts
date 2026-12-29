const FIRST_WIRED_COPY_ID = 2_147_401_728;
const FIRST_WAREHOUSE_ID = 2_147_418_112;

export type FurnitureSource = 'player' | 'wired' | 'warehouse';

export const findFurnitureSource = (furnitureId: number): FurnitureSource => {
  if (furnitureId >= FIRST_WAREHOUSE_ID) return 'warehouse';
  return furnitureId >= FIRST_WIRED_COPY_ID ? 'wired' : 'player';
};
