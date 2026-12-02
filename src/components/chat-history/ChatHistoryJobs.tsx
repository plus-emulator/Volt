import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useChatHistoryWindowStore } from '../../state';
import { resetStores } from '../../state/resetStores';

/** Work the chat history does for others: its link. It runs also when a theme replaces the chat history. */
export const ChatHistoryJobs: FC<{}> = () => {
    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                const store = useChatHistoryWindowStore.getState();

                switch (parts[1]) {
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
            eventUrlPrefix: 'chat-history/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useChatHistoryWindowStore), []);

    return null;
};
