import { createVoltStore } from './createVoltStore';

/**
 * The vault (earnings) window. `openId` goes up whenever the window opens or closes, so a confirm dialog or a callback
 * from an earlier opening does not send anything. The `habboUI/<open|close|toggle>/vault` link sets it.
 */
interface VaultWindowState {
    isVisible: boolean;
    openId: number;
    setVisible: (value: boolean | ((isVisible: boolean) => boolean)) => void;
    bumpOpenId: () => void;
}

export const useVaultWindowStore = createVoltStore<VaultWindowState>()((set, get) => ({
    isVisible: false,
    openId: 0,
    setVisible: (next) => {
        const current = get().isVisible;
        const value = typeof next === 'function' ? next(current) : next;

        if (value === current) return;

        set((state) => ({ isVisible: value, openId: state.openId + 1 }));
    },
    bumpOpenId: () => set((state) => ({ openId: state.openId + 1 }))
}));
