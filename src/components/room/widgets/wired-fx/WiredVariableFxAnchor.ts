import { GetRoomEngine, IRoomObjectSprite, RoomObjectCategory, RoomObjectUserType } from '@volt/renderer';
import { WIRED_FX_STACK_GAP } from './WiredFxStackMotion';

/** Where a pile of fx stands on screen: `x`, `y` is the bottom center in page pixels, `scale` the room zoom, `depth` the holder's screen y. */
export interface IWiredVariableFxAnchor {
    x: number;
    y: number;
    scale: number;
    depth: number;
}

const AVATAR_STACK_BOTTOM_LARGE = -86;
const AVATAR_STACK_BOTTOM_SMALL = -45;
// Furniture asset names end in `_<size>_sd_<direction>_<frame>` for the shadow layer.
const SHADOW_SPRITE_NAME = /_sd_\d+_\d+$/;

/** Bottom of an avatar's pile above its location, in room pixels: lower for a sitting or lying avatar. */
export const avatarStackBottom = (geometryScale: number, posture: string | undefined): number => {
    const small = geometryScale < 48;
    const size = small ? 32 : 64;
    const bottom = small ? AVATAR_STACK_BOTTOM_SMALL : AVATAR_STACK_BOTTOM_LARGE;

    if (posture === 'sit') return bottom + size / 2;
    if (posture === 'lay') return bottom + size;

    return bottom;
};

/** Center of the furni's drawn layers and 4 px above their top, in room pixels; null when nothing is drawn. */
export const furnitureStackAnchor = (sprites: readonly IRoomObjectSprite[]): { x: number; y: number } | null => {
    let left = 0;
    let right = 0;
    let top = 0;
    let found = false;

    for (const sprite of sprites) {
        if (!sprite) continue;
        if (SHADOW_SPRITE_NAME.test(sprite.name ?? '')) break;
        if (!sprite.visible || !sprite.texture || sprite.alpha <= 0 || sprite.width <= 0 || sprite.height <= 0) continue;

        const x = sprite.flipH ? sprite.offsetX - sprite.width : sprite.offsetX;
        const y = sprite.flipV ? sprite.offsetY - sprite.height : sprite.offsetY;

        if (!found) {
            left = x;
            right = x + sprite.width;
            top = y;
            found = true;
            continue;
        }

        left = Math.min(left, x);
        right = Math.max(right, x + sprite.width);
        top = Math.min(top, y);
    }

    return found ? { x: Math.round((left + right) / 2), y: top - WIRED_FX_STACK_GAP } : null;
};

export const getWiredVariableFxAnchor = (roomId: number, entityId: number, userEntity: boolean): IWiredVariableFxAnchor | null => {
    const engine = GetRoomEngine();
    const category = userEntity ? RoomObjectCategory.UNIT : RoomObjectCategory.FLOOR;
    const roomObject = engine.getRoomObject(roomId, entityId, category);

    // Pets are drawn without an fx pile; bots are avatars and keep theirs.
    if (userEntity && roomObject?.type === RoomObjectUserType.PET) return null;

    const visualization = roomObject?.visualization as { sprites?: IRoomObjectSprite[]; posture?: string } | undefined;
    const location = visualization ? engine.getRoomObjectScreenLocation(roomId, entityId, category, 1) : null;

    if (!location) return null;

    const scale = Math.abs(engine.getRoomInstanceRenderingCanvasScale(roomId, 1) || 1);
    const offset = userEntity
        ? { x: 0, y: avatarStackBottom(engine.getRoomInstanceGeometry(roomId, 1)?.scale ?? 64, visualization.posture) }
        : furnitureStackAnchor(visualization.sprites ?? []);

    if (!offset) return null;

    return { x: location.x + offset.x * scale, y: location.y + offset.y * scale, scale, depth: location.y };
};
