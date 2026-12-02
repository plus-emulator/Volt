import type { ScrKickbackData } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

/** The HC center window and its data: the payday (kickback) info and the number of unclaimed club gifts, both asked for at login. */
interface HcCenterState {
    isVisible: boolean;
    kickbackData: ScrKickbackData;
    unclaimedGifts: number;
    setVisible: (isVisible: boolean) => void;
    setKickbackData: (kickbackData: ScrKickbackData) => void;
    setUnclaimedGifts: (unclaimedGifts: number) => void;
}

export const useHcCenterStore = createVoltStore<HcCenterState>()((set) => ({
    isVisible: false,
    kickbackData: null,
    unclaimedGifts: 0,
    setVisible: (isVisible: boolean) => set({ isVisible }),
    setKickbackData: (kickbackData: ScrKickbackData) => set({ kickbackData }),
    setUnclaimedGifts: (unclaimedGifts: number) => set({ unclaimedGifts })
}));
