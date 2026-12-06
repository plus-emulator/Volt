import { GetRoomEngine } from '@volt/renderer';
import type { RoomTile } from '../../packages/plugin-sdk';

/** The handlers that wait for a tile, the newest last. Only the newest gets a click, so two tools never share one. */
const waiting: ((tile: RoomTile) => void)[] = [];

const takeClick = (_roomId: number, x: number, y: number) => {
    const handler = waiting.at(-1);

    if (!handler) return false;

    handler({ x, y });

    return true;
};

/** While a handler waits, a click on the room floor gives its tile, and the own avatar does not walk there. */
export const watchRoomTile = (onTile: (tile: RoomTile) => void): (() => void) => {
    waiting.push(onTile);
    GetRoomEngine().tileClickHandler = takeClick;

    return () => {
        const index = waiting.indexOf(onTile);

        if (index >= 0) waiting.splice(index, 1);

        if (!waiting.length) GetRoomEngine().tileClickHandler = null;
    };
};
