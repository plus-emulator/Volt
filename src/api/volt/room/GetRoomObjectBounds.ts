import { GetRoomEngine } from '@volt/renderer';

export const GetRoomObjectBounds = (roomId: number, objectId: number, category: number, canvasId = 1, cropTop = false) => {
    const rectangle = GetRoomEngine().getRoomObjectBoundingRectangle(roomId, objectId, category, canvasId, cropTop);

    if (!rectangle) return null;

    rectangle.x = Math.round(rectangle.x);
    rectangle.y = Math.round(rectangle.y);

    return rectangle;
};
