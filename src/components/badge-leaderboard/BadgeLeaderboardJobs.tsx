import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useBadgeLeaderboardWindowStore } from '../../state';
import { parseLeaderboardLink } from './badgeLeaderboardPages';
import { resetStores } from '../../state/resetStores';

/** Work the badge leaderboard does for others: its links. It runs also when a theme replaces the badge leaderboard. */
export const BadgeLeaderboardJobs: FC<{}> = () =>
{
    useEffect(() =>
    {
        const linkReceived = (url: string) =>
        {
            const store = useBadgeLeaderboardWindowStore.getState();
            const nativeLink = parseLeaderboardLink(url);

            if (nativeLink)
            {
                store.show(nativeLink.type, nativeLink.rarity, nativeLink.page);

                return;
            }

            const parts = url.split('/');

            if (parts.length < 2) return;

            switch (parts[1])
            {
                case 'show':
                    store.show(0, -1, 0);
                    return;
                case 'hide':
                    store.setVisible(false);
                    return;
                case 'toggle':
                    store.toggle();
                    return;
                case 'refresh':
                    store.refresh();
                    return;
            }
        };
        const trackers: ILinkEventTracker[] = [
            { linkReceived, eventUrlPrefix: 'badge-leaderboard/' },
            { linkReceived, eventUrlPrefix: 'badge_leaderboard/' }
        ];

        for (const tracker of trackers) AddLinkEventTracker(tracker);

        return () =>
        {
            for (const tracker of trackers) RemoveLinkEventTracker(tracker);
        };
    }, []);

    useEffect(() => () => resetStores(useBadgeLeaderboardWindowStore), []);

    return null;
};
