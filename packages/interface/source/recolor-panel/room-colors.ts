import { type FloorFurniture, hasChosenColor, type Room, readChosenColor } from '@volt/world';
import { type Accessor, createMemo, untrack } from 'solid-js';
import { writeColorCode } from '../write-color.ts';

const listRoomColors = (room: Room): readonly string[] =>
  [...new Set([...room.floorFurniture.values()].filter(hasChosenColor).map(readChosenColor))]
    .toSorted((first, second) => first - second)
    .map((color) => writeColorCode(color).toUpperCase());

export const followRoomColors = (room: Room, recolored: Accessor<FloorFurniture>): Accessor<readonly string[]> => {
  const chosenColor = createMemo(() => readChosenColor(recolored()));
  return createMemo(() => {
    chosenColor();
    return untrack(() => listRoomColors(room));
  });
};
