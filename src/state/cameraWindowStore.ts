import { createVoltStore } from './createVoltStore';

/** The camera window: 0 closed, 1 capture, 2 editor, 3 checkout. The `camera/` links open and close it. */
interface CameraWindowState {
    mode: number;
    setMode: (mode: number) => void;
}

export const useCameraWindowStore = createVoltStore<CameraWindowState>()((set) => ({
    mode: 0,
    setMode: (mode) => set({ mode })
}));
