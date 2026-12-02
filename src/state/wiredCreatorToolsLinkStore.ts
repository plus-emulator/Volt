import { createVoltStore } from './createVoltStore';

/**
 * The hand-over of the `wired-tools/` and `wiredmenu/` links to the wired creator tools. Until the tools are ready, the job keeps the last link
 * here. The ready tools handle the kept link once and then handle every link themselves. A part that draws its own tools takes the link the same way.
 */
interface WiredCreatorToolsLinkState {
    pendingLink: string | null;
    isReady: boolean;
    keepLink: (url: string) => void;
    clearLink: () => void;
    setIsReady: (isReady: boolean) => void;
}

export const useWiredCreatorToolsLinkStore = createVoltStore<WiredCreatorToolsLinkState>()((set) => ({
    pendingLink: null,
    isReady: false,
    keepLink: (url) => set({ pendingLink: url }),
    clearLink: () => set((state) => (state.pendingLink === null ? state : { pendingLink: null })),
    setIsReady: (isReady) => set({ isReady })
}));
