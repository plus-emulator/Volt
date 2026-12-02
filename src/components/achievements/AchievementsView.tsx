import { FC } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useAchievements } from '../../hooks';

const LazyAchievementsWindow = lazyWindow(
    () => import('./AchievementsWindow').then((module) => ({ default: module.AchievementsWindow })),
    'Achievements'
);

export const AchievementsView: FC = () => {
    const { isVisible, isLoaded, close } = useAchievements();

    if (!isVisible || !isLoaded) return null;

    return <LazyAchievementsWindow onChunkError={close} />;
};
