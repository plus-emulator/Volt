import { GetRoomEngine, IRoomObject, IRoomObjectSpriteVisualization, RoomObjectCategory, WiredFilter } from '@volt/renderer';

export class WiredSelectionVisualizer {
    // AIR RoomObjectHighLighter: a picked furni is washed to grey-teal (ColorMatrixFilter 0.25 * colour + 115.5, 141, 141)
    // and its black outline turns white (furnitureFilter_pbj).
    private static _selectionShader: WiredFilter = new WiredFilter({
        lineColor: [1, 1, 1],
        scale: [0.25, 0.25, 0.25],
        offset: [115.5 / 255, 141 / 255, 141 / 255]
    });
    // The same wash followed by the second dual-pick matrix: blue * 1.15 + 40.
    private static _secondarySelectionShader: WiredFilter = new WiredFilter({
        lineColor: [1, 1, 1],
        scale: [0.25, 0.25, 0.25 * 1.15],
        offset: [115.5 / 255, 141 / 255, (141 * 1.15 + 40) / 255]
    });
    // AIR highlightActiveWired: the Wired furni being edited (red * 0.9, green + 40, blue + 80, alpha * 0.8).
    private static _activeWiredShader: WiredFilter = new WiredFilter({
        lineColor: [0, 40 / 255, 80 / 255],
        scale: [0.9, 1, 1],
        offset: [0, 40 / 255, 80 / 255],
        alpha: 0.8
    });
    private static _variableHighlightShader: WiredFilter = new WiredFilter({
        lineColor: [0.52, 0.92, 1],
        color: [0.2, 0.7, 1]
    });

    public static show(furniId: number): void {
        WiredSelectionVisualizer.applySelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._selectionShader);
    }

    public static hide(furniId: number): void {
        const roomObject = WiredSelectionVisualizer.getRoomObject(furniId);

        WiredSelectionVisualizer.clearSelectionShader(roomObject, WiredSelectionVisualizer._selectionShader);
        WiredSelectionVisualizer.clearSelectionShader(roomObject, WiredSelectionVisualizer._secondarySelectionShader);
    }

    public static highlightActiveWired(furniId: number): void {
        WiredSelectionVisualizer.applySelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._activeWiredShader);
    }

    public static unhighlightActiveWired(furniId: number): void {
        WiredSelectionVisualizer.clearSelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._activeWiredShader);
    }

    public static showSecondary(furniId: number): void {
        WiredSelectionVisualizer.applySelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._secondarySelectionShader);
    }

    public static hideSecondary(furniId: number): void {
        WiredSelectionVisualizer.clearSelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._secondarySelectionShader);
    }

    public static clearSelectionShaderFromFurni(furniIds: number[]): void {
        for (const furniId of furniIds) {
            WiredSelectionVisualizer.clearSelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._selectionShader);
        }
    }

    public static applySelectionShaderToFurni(furniIds: number[]): void {
        for (const furniId of furniIds) {
            WiredSelectionVisualizer.applySelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._selectionShader);
        }
    }

    public static clearSecondarySelectionShaderFromFurni(furniIds: number[]): void {
        for (const furniId of furniIds) {
            WiredSelectionVisualizer.clearSelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._secondarySelectionShader);
        }
    }

    public static applySecondarySelectionShaderToFurni(furniIds: number[]): void {
        for (const furniId of furniIds) {
            WiredSelectionVisualizer.applySelectionShader(WiredSelectionVisualizer.getRoomObject(furniId), WiredSelectionVisualizer._secondarySelectionShader);
        }
    }

    /** True when every sprite of the furni has the selection glow. A furni that is not drawn yet has no sprites. */
    public static hasSelectionShader(furniId: number): boolean {
        const visualization = WiredSelectionVisualizer.getRoomObject(furniId)?.visualization as IRoomObjectSpriteVisualization | undefined;
        const sprites = visualization?.sprites?.filter((sprite) => sprite.blendMode !== 'add') ?? [];

        return sprites.length > 0 && sprites.every((sprite) => sprite.filters?.includes(WiredSelectionVisualizer._selectionShader));
    }

    public static clearAllSelectionShaders(): void {
        const roomEngine = GetRoomEngine();
        const roomId = roomEngine.activeRoomId;

        if (roomId < 0) return;

        const roomObjects = [
            ...roomEngine.getRoomObjects(roomId, RoomObjectCategory.FLOOR),
            ...roomEngine.getRoomObjects(roomId, RoomObjectCategory.WALL),
            ...roomEngine.getRoomObjects(roomId, RoomObjectCategory.UNIT)
        ];

        for (const roomObject of roomObjects) {
            WiredSelectionVisualizer.clearSelectionShader(roomObject, WiredSelectionVisualizer._selectionShader);
            WiredSelectionVisualizer.clearSelectionShader(roomObject, WiredSelectionVisualizer._secondarySelectionShader);
            WiredSelectionVisualizer.clearSelectionShader(roomObject, WiredSelectionVisualizer._variableHighlightShader);
        }
    }

    public static applyVariableHighlightToObjects(objects: Array<{ category: number; objectId: number }>): void {
        for (const object of objects) {
            WiredSelectionVisualizer.applySelectionShader(
                WiredSelectionVisualizer.getRoomObjectByCategory(object.objectId, object.category),
                WiredSelectionVisualizer._variableHighlightShader
            );
        }
    }

    public static clearVariableHighlightFromObjects(objects: Array<{ category: number; objectId: number }>): void {
        for (const object of objects) {
            WiredSelectionVisualizer.clearSelectionShader(
                WiredSelectionVisualizer.getRoomObjectByCategory(object.objectId, object.category),
                WiredSelectionVisualizer._variableHighlightShader
            );
        }
    }

    private static getRoomObject(objectId: number): IRoomObject {
        const roomEngine = GetRoomEngine();

        return roomEngine.getRoomObject(roomEngine.activeRoomId, Math.abs(objectId),
            objectId < 0 ? RoomObjectCategory.WALL : RoomObjectCategory.FLOOR);
    }

    private static getRoomObjectByCategory(objectId: number, category: number): IRoomObject {
        const roomEngine = GetRoomEngine();

        return roomEngine.getRoomObject(roomEngine.activeRoomId, objectId, category);
    }

    private static applySelectionShader(roomObject: IRoomObject, filter: WiredFilter): void {
        if (!roomObject) return;

        const visualization = roomObject.visualization as IRoomObjectSpriteVisualization;

        if (!visualization) return;

        // A new array each time: the renderer only hands a sprite's filters to Pixi when the array
        // changes, and the array may be the furni's own shared one.
        for (const sprite of visualization.sprites) {
            if (sprite.blendMode === 'add') continue;

            const filters = sprite.filters ?? [];

            if (filters.includes(filter)) continue;

            sprite.filters = [...filters, filter];
        }
    }

    private static clearSelectionShader(roomObject: IRoomObject, filter: WiredFilter): void {
        if (!roomObject) return;

        const visualization = roomObject.visualization as IRoomObjectSpriteVisualization;

        if (!visualization) return;

        for (const sprite of visualization.sprites) {
            if (!sprite.filters?.includes(filter)) continue;

            sprite.filters = sprite.filters.filter((existing) => existing !== filter);
        }
    }
}
