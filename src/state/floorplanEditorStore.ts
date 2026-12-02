import { createVoltStore } from './createVoltStore';

export interface FloorplanHeightMapData {
    model: string;
    wallHeight: number;
}

export interface FloorplanVisualizationData {
    thicknessWall: number;
    thicknessFloor: number;
}

/**
 * The floor plan editor window and the floor data of the current room. `FloorHeightMapEvent` comes once per room entry and
 * `RoomVisualizationSettingsEvent` at room entry and after a change, so both are kept here while the editor is closed. Each message gives a new object.
 */
interface FloorplanEditorState {
    isVisible: boolean;
    heightMap: FloorplanHeightMapData | null;
    visualization: FloorplanVisualizationData | null;
    show: () => void;
    hide: () => void;
    toggle: () => void;
    setHeightMap: (heightMap: FloorplanHeightMapData) => void;
    setVisualization: (visualization: FloorplanVisualizationData) => void;
}

export const useFloorplanEditorStore = createVoltStore<FloorplanEditorState>()((set) => ({
    isVisible: false,
    heightMap: null,
    visualization: null,
    show: () => set({ isVisible: true }),
    hide: () => set({ isVisible: false }),
    toggle: () => set((state) => ({ isVisible: !state.isVisible })),
    setHeightMap: (heightMap) => set({ heightMap }),
    setVisualization: (visualization) => set({ visualization })
}));
