/*
 * VariableLeaderboardLocationProjector (roomevents/variable_leaderboard, AIR 47): a board hangs with its bottom centre on its tile centre,
 * moved offsetX pixels sideways and altitude pixels up. Both are pixels at zoom 1, so they grow and shrink with the room zoom.
 */
import { GetRoomEngine, IRoomGeometry, IVariableLeaderboardLocation, Vector3d } from '@volt/renderer';
import { Point } from 'pixi.js';
import { VARIABLE_LEADERBOARD_OFFSET_MAX, VARIABLE_LEADERBOARD_OFFSET_MIN } from '../../../../api/wired/WiredVariableLeaderboard';

const CANVAS_ID = 1;

interface ICanvasView {
    geometry: IRoomGeometry;
    zoom: number;
    originX: number;
    originY: number;
    /** Screen pixels per board pixel. */
    scale: number;
}

const getCanvasView = (roomId: number): ICanvasView | null => {
    const engine = GetRoomEngine();
    const geometry = engine.getRoomInstanceGeometry(roomId, CANVAS_ID);
    const canvas = engine.getRoomInstanceRenderingCanvas(roomId, CANVAS_ID);

    if (!geometry || !canvas) return null;

    const zoom = canvas.isFlipped ? -canvas.scale : canvas.scale;

    return {
        geometry,
        zoom,
        originX: (canvas.isFlipped ? -canvas.width : canvas.width) / 2 + canvas.screenOffsetX,
        originY: (canvas.isFlipped ? -canvas.height : canvas.height) / 2 + canvas.screenOffsetY,
        scale: (geometry.scale / 64) * Math.abs(zoom)
    };
};

const getTileCenter = (view: ICanvasView, tileX: number, tileY: number): { x: number; y: number } | null => {
    const point = view.geometry.getScreenPoint(new Vector3d(tileX + 0.5, tileY + 0.5, 0));

    return point ? { x: point.x * view.zoom + view.originX, y: point.y * view.zoom + view.originY } : null;
};

/** The screen point of the board's bottom centre and the board scale. */
export const projectVariableLeaderboard = (roomId: number, location: IVariableLeaderboardLocation): { x: number; y: number; scale: number } | null => {
    const view = getCanvasView(roomId);
    const center = view && getTileCenter(view, location.tileX, location.tileY);

    if (!center) return null;

    return { x: center.x + location.offsetX * view.scale, y: center.y - location.altitude * view.scale, scale: view.scale };
};

/**
 * The location of a board whose bottom centre is at the screen point (unproject): the floor tile under the point, or the next tile along
 * the room axis when the sideways offset would leave -32 to 32.
 */
export const unprojectVariableLeaderboard = (roomId: number, x: number, y: number): IVariableLeaderboardLocation | null => {
    const view = getCanvasView(roomId);

    if (!view || view.scale === 0 || view.zoom === 0) return null;

    const plane = view.geometry.getPlanePosition(
        new Point((x - view.originX) / view.zoom, (y - view.originY) / view.zoom),
        new Vector3d(0, 0, 0),
        new Vector3d(1, 0, 0),
        new Vector3d(0, 1, 0)
    );

    if (!plane) return null;

    let tileX = Math.floor(plane.x);
    let tileY = Math.floor(plane.y);
    let center = getTileCenter(view, tileX, tileY);

    if (!center) return null;

    const sideways = (x - center.x) / view.scale;
    let offsetX = Math.round(sideways);

    if (offsetX < VARIABLE_LEADERBOARD_OFFSET_MIN || offsetX > VARIABLE_LEADERBOARD_OFFSET_MAX) {
        const nextX = getTileCenter(view, tileX + 1, tileY);
        const nextY = getTileCenter(view, tileX, tileY + 1);

        if (!nextX || !nextY) return null;

        const stepX = (nextX.x - center.x) / view.scale;
        const stepY = (nextY.x - center.x) / view.scale;
        const alongX = Math.abs(stepX) >= Math.abs(stepY);
        const step = alongX ? stepX : stepY;

        if (step === 0) return null;

        let tiles = Math.round(sideways / step);

        if (tiles === 0) tiles = sideways * step > 0 ? 1 : -1;

        if (alongX) tileX += tiles;
        else tileY += tiles;

        center = getTileCenter(view, tileX, tileY);

        if (!center) return null;

        offsetX = Math.round((x - center.x) / view.scale);
    }

    return { tileX, tileY, offsetX, altitude: Math.round((center.y - y) / view.scale) };
};
