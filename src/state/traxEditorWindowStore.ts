import { createVoltStore } from './createVoltStore';

/** The trax editor window. The links `trax-editor/show|hide` set it. `hasOpened` stays true after the first show, so the window keeps its state while hidden. */
interface TraxEditorWindowState {
    hasOpened: boolean;
    isVisible: boolean;
    show: () => void;
    hide: () => void;
    reset: () => void;
}

export const useTraxEditorWindowStore = createVoltStore<TraxEditorWindowState>()((set) => ({
    hasOpened: false,
    isVisible: false,
    show: () => set({ hasOpened: true, isVisible: true }),
    hide: () => set({ isVisible: false }),
    reset: () => set({ hasOpened: false, isVisible: false })
}));
