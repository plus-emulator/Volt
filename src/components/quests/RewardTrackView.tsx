import { FC, useCallback } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useRewardTracks } from '../../hooks';
import { useRewardTrackWindowStore } from '../../state';

const LazyRewardTrackWindow = lazyWindow(
    () => import('./RewardTrackWindow').then((module) => ({ default: module.RewardTrackWindow })),
    'RewardTrack'
);

export const RewardTrackView: FC<{}> = () => {
    const trackId = useRewardTrackWindowStore((state) => state.trackId);
    const setTrackId = useRewardTrackWindowStore((state) => state.setTrackId);
    const { requestTracks = null } = useRewardTracks();

    const open = useCallback(
        (id: string) => {
            setTrackId(id);
            requestTracks && requestTracks();
        },
        [requestTracks, setTrackId]
    );

    const close = useCallback(() => setTrackId(null), [setTrackId]);

    if (!trackId) return null;

    return <LazyRewardTrackWindow onChunkError={close} onClose={close} onSelectTrack={open} trackId={trackId} />;
};
