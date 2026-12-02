import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect, useEffectEvent } from 'react';
import { useAchievements } from '../../hooks';

/** Work the achievements window does for others: its links. The state is in the shared `useAchievements`. It runs also when a theme replaces the achievements window. */
export const AchievementsJobs: FC<{}> = () => {
    const { isVisible, show, close } = useAchievements();

    const onLink = useEffectEvent((url: string) => {
        const parts = url.split('/');

        if (parts.length < 2) return;

        switch (parts[1]) {
            case 'show':
                show(parts[2]);
                return;
            case 'hide':
                close();
                return;
            case 'toggle':
                if (isVisible) close();
                else show();
                return;
        }
    });

    const onQuestLink = useEffectEvent((url: string) => {
        const parts = url.split('/');
        if (parts.length === 3) show(parts[2]);
        else show();
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => onLink(url),
            eventUrlPrefix: 'achievements/'
        };

        const questTracker: ILinkEventTracker = {
            eventUrlPrefix: 'questengine/achievements',
            linkReceived: (url) => onQuestLink(url)
        };

        AddLinkEventTracker(linkTracker);
        AddLinkEventTracker(questTracker);

        return () => {
            RemoveLinkEventTracker(linkTracker);
            RemoveLinkEventTracker(questTracker);
        };
    }, []);

    return null;
};
