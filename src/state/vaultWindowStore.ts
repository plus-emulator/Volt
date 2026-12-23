import { createVoltStore } from './createVoltStore';

/**
 * The vault (earnings) window. `openId` goes up whenever the window opens or closes, so a confirm dialog or a callback
 * from an earlier opening does not send anything. The `habboUI/<open|close|toggle>/vault` link sets it.
 * `hasUnseen` marks earnings that came in while the window was closed; opening the window clears it.
 */
interface VaultWindowState {
    isVisible: boolean;
    openId: number;
    hasUnseen: boolean;
    setVisible: (value: boolean | ((isVisible: boolean) => boolean)) => void;
    bumpOpenId: () => void;
    markUnseen: () => void;
}

export const useVaultWindowStore = createVoltStore<VaultWindowState>()((set, get) => ({
    isVisible: false,
    openId: 0,
    hasUnseen: false,
    setVisible: (next) => {
        const current = get().isVisible;
        const value = typeof next === 'function' ? next(current) : next;

        if (value === current) return;

        set((state) => ({ isVisible: value, openId: state.openId + 1, hasUnseen: value ? false : state.hasUnseen }));
    },
    bumpOpenId: () => set((state) => ({ openId: state.openId + 1 })),
    markUnseen: () => {
        if (!get().isVisible) set({ hasUnseen: true });
    }
}));
