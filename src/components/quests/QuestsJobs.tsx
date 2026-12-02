import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect, useEffectEvent } from 'react';
import { useQuests } from '../../hooks';
import { useQuestsWindowStore } from '../../state';
import { resetStores } from '../../state/resetStores';
import { playQuestCompletion } from './questCompletion';

const NEXT_QUEST_TIMEOUT_MS = 600;

/**
 * Work the quests window does for others: the `quests/` and `questengine/quests` links, the server's request to open
 * the window, the shown details quest kept up to date, and the next quest after the tracker showed a completion. It runs also when a theme
 * replaces the quests window or the right side.
 */
export const QuestsJobs: FC<{}> = () => {
    const detailsQuest = useQuestsWindowStore((state) => state.detailsQuest);
    const { quests = [], openRequests = 0, trackedQuest = null, completion = null, requestQuests = null, requestNextQuest = null, clearTrackedQuest = null } = useQuests();
    const completing = completion && trackedQuest && completion.quest.id === trackedQuest.id;

    const show = useEffectEvent(() => {
        useQuestsWindowStore.getState().setVisible(true);
        requestQuests && requestQuests();
    });

    const onLink = useEffectEvent((url: string) => {
        const parts = url.split('/');

        if (parts.length < 2) return;

        const store = useQuestsWindowStore.getState();

        switch (parts[1]) {
            case 'show':
                show();
                return;
            case 'hide':
                store.setVisible(false);
                return;
            case 'toggle':
                if (!store.isVisible) requestQuests && requestQuests();

                store.setVisible(!store.isVisible);
                return;
            case 'details':
                // The tracker's Details link toggles the window: a second click hides it.
                store.setDetailsQuest(store.detailsQuest ? null : trackedQuest);
                return;
        }
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => onLink(url),
            eventUrlPrefix: 'quests/'
        };

        const engineTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length >= 2 && parts[1] === 'quests') show();
            },
            eventUrlPrefix: 'questengine/'
        };

        AddLinkEventTracker(linkTracker);
        AddLinkEventTracker(engineTracker);

        return () => {
            RemoveLinkEventTracker(linkTracker);
            RemoveLinkEventTracker(engineTracker);
        };
    }, []);

    useEffect(() => {
        if (openRequests > 0) useQuestsWindowStore.getState().setVisible(true);
    }, [openRequests]);

    useEffect(() => {
        if (!detailsQuest) return;

        const current = quests.find((quest) => quest.id === detailsQuest.id);

        if (current && current !== detailsQuest) useQuestsWindowStore.getState().setDetailsQuest(current);
    }, [quests, detailsQuest]);

    // A quest without a dialog asks for the next quest of its chain after the check animation; with a dialog the dialog takes over.
    useEffect(() => {
        if (!completing) return;

        let timeout = 0;

        const stop = playQuestCompletion(
            () => undefined,
            () => {
                if (!completion.showDialog) {
                    requestNextQuest && requestNextQuest();
                    timeout = window.setTimeout(() => clearTrackedQuest && clearTrackedQuest(), NEXT_QUEST_TIMEOUT_MS);
                } else {
                    clearTrackedQuest && clearTrackedQuest();
                }
            }
        );

        return () => {
            stop();
            window.clearTimeout(timeout);
        };
    }, [completing, completion, requestNextQuest, clearTrackedQuest]);

    useEffect(() => () => resetStores(useQuestsWindowStore), []);

    return null;
};
