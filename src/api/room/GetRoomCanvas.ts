import { GetRoomEngine, GetRoomSessionManager } from '@volt/renderer';

// The room engine's active canvas stays unset until the first mouse event in the room.
export const GetRoomCanvas = () => {
    const session = GetRoomSessionManager().getSession(-1);
    return session ? GetRoomEngine().getRoomInstanceRenderingCanvas(session.roomId, 1) : null;
};
