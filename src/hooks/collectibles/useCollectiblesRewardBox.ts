import { useCollectiblesRewardBoxStore } from '../../state/collectiblesRewardBoxStore';

/** The CollectiblesRewardBoxView reward queue, from `useCollectiblesRewardBoxStore`. The packets are in the collectibles reward box job. */
export const useCollectiblesRewardBox = () => {
    const reward = useCollectiblesRewardBoxStore((state) => state.rewards[0] ?? null);
    const showNext = useCollectiblesRewardBoxStore((state) => state.showNext);

    return { reward, showNext };
};
