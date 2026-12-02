import { createVoltStore } from './createVoltStore';

/** Hides the chat bubbles of the room. The links `voltbubblehidden/show|hide|toggle` set it, and the body class `volt-bubbles-hidden` follows it. */
interface VoltBubblesHiddenState {
    isHidden: boolean;
    setIsHidden: (isHidden: boolean) => void;
    toggle: () => void;
}

export const useVoltBubblesHiddenStore = createVoltStore<VoltBubblesHiddenState>()((set) => ({
    isHidden: false,
    setIsHidden: (isHidden) => set({ isHidden }),
    toggle: () => set((state) => ({ isHidden: !state.isHidden }))
}));
