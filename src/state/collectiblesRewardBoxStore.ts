import type { NftProductData } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

/** CollectiblesRewardBoxView: the queue of own rewards from opened reward boxes. The window shows the first one. */
interface CollectiblesRewardBoxState {
    rewards: NftProductData[];
    addReward: (reward: NftProductData) => void;
    /** showNextRewardOrClose */
    showNext: () => void;
}

export const useCollectiblesRewardBoxStore = createVoltStore<CollectiblesRewardBoxState>()((set) => ({
    rewards: [],
    addReward: (reward: NftProductData) => set((state) => ({ rewards: [...state.rewards, reward] })),
    showNext: () => set((state) => ({ rewards: state.rewards.slice(1) }))
}));
