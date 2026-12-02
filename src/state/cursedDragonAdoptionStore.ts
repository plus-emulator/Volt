import { createVoltStore } from './createVoltStore';

/**
 * CursedDragonAdoptionController: the window state and the claim state (see the `CLAIM_STATE_*` values in the cursed
 * dragon adoption job). `claimId` is read from the configuration on first use and then kept.
 */
interface CursedDragonAdoptionState {
    isVisible: boolean;
    claimState: number;
    claimId: string;
    setVisible: (isVisible: boolean) => void;
    setClaimState: (claimState: number) => void;
    setClaimId: (claimId: string) => void;
}

export const useCursedDragonAdoptionStore = createVoltStore<CursedDragonAdoptionState>()((set) => ({
    isVisible: false,
    claimState: 0,
    claimId: null,
    setVisible: (isVisible: boolean) => set({ isVisible }),
    setClaimState: (claimState: number) => set({ claimState }),
    setClaimId: (claimId: string) => set({ claimId })
}));
