import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect, useEffectEvent } from 'react';
import { useRewardTracks } from '../../hooks';
import { useRewardTrackWindowStore } from '../../state';
import { resetStores } from '../../state/resetStores';

/** Work the reward track window does for others: its `reward_track/` link. It runs also when a theme replaces the reward track window. */
export const RewardTrackJobs: FC<{}> = () => {
    const { tracks = [], requestTracks = null } = useRewardTracks();

    const open = (id: string) => {
        useRewardTrackWindowStore.getState().setTrackId(id);
        requestTracks && requestTracks();
    };

    const onLink = useEffectEvent((url: string) => {
        const parts = url.split('/');

        if (parts.length < 2) return;

        const store = useRewardTrackWindowStore.getState();

        switch (parts[1]) {
            case 'open':
                open(parts.length >= 3 ? parts[2] : (tracks[0]?.id ?? 'introduction'));
                return;
            case 'hide':
                store.setTrackId(null);
                return;
            case 'toggle':
                if (store.trackId) store.setTrackId(null);
                else open(tracks[0]?.id ?? 'introduction');
                return;
        }
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => onLink(url),
            eventUrlPrefix: 'reward_track/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useRewardTrackWindowStore), []);

    return null;
};
