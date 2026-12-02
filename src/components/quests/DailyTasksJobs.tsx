import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useDailyTasksWindowStore } from '../../state';
import { resetStores } from '../../state/resetStores';

/** Work the daily tasks window does for others: its `dailytasks/` link. It runs also when a theme replaces the daily tasks window. */
export const DailyTasksJobs: FC<{}> = () => {
    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                const store = useDailyTasksWindowStore.getState();

                switch (parts[1]) {
                    case 'open':
                    case 'show':
                        store.setVisible(true);
                        return;
                    case 'hide':
                        store.setVisible(false);
                        return;
                    case 'toggle':
                        store.toggle();
                        return;
                }
            },
            eventUrlPrefix: 'dailytasks/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useDailyTasksWindowStore), []);

    return null;
};
