import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useWiredMenuErrors } from '../../hooks';
import { useWiredCreatorToolsLinkStore } from '../../state/wiredCreatorToolsLinkStore';
import { resetStores } from '../../state/resetStores';

/** Work the wired creator tools do for others: the menu error bubble and the links that come before the tools are ready. It runs also when a theme replaces the tools. */
export const WiredCreatorToolsJobs: FC<{}> = () => {
    useWiredMenuErrors();

    useEffect(() => {
        const handleDeferredLink = (url: string) => {
            const store = useWiredCreatorToolsLinkStore.getState();

            if (store.isReady) return;

            store.keepLink(url);
        };

        const toolsTracker: ILinkEventTracker = {
            eventUrlPrefix: 'wired-tools/',
            linkReceived: handleDeferredLink
        };
        const menuTracker: ILinkEventTracker = {
            eventUrlPrefix: 'wiredmenu/',
            linkReceived: handleDeferredLink
        };

        AddLinkEventTracker(toolsTracker);
        AddLinkEventTracker(menuTracker);

        return () => {
            RemoveLinkEventTracker(toolsTracker);
            RemoveLinkEventTracker(menuTracker);
        };
    }, []);

    useEffect(() => () => resetStores(useWiredCreatorToolsLinkStore), []);

    return null;
};
