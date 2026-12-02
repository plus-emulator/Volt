import { createVoltStore } from './createVoltStore';

/** The avatar editor window: open or closed, and if its wardrobe is open. The `avatar-editor/` and `avatareditor/` links set it. */
interface AvatarEditorWindowState {
    isVisible: boolean;
    isWardrobeOpen: boolean;
    setVisible: (isVisible: boolean) => void;
    /** Opens the window or closes it. On open the wardrobe gets the given state. */
    toggle: (isWardrobeOpen: boolean) => void;
    setWardrobeOpen: (value: boolean | ((isWardrobeOpen: boolean) => boolean)) => void;
}

export const useAvatarEditorWindowStore = createVoltStore<AvatarEditorWindowState>()((set) => ({
    isVisible: false,
    isWardrobeOpen: false,
    setVisible: (isVisible: boolean) => set({ isVisible }),
    toggle: (isWardrobeOpen: boolean) => set((state) => (state.isVisible ? { isVisible: false } : { isVisible: true, isWardrobeOpen })),
    setWardrobeOpen: (value) => set((state) => ({ isWardrobeOpen: typeof value === 'function' ? value(state.isWardrobeOpen) : value }))
}));
