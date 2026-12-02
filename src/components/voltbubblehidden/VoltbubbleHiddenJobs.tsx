import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useVoltBubblesHiddenStore } from '../../state/voltBubblesHiddenStore';
import { resetStores } from '../../state/resetStores';

/** The `voltbubblehidden/` links and the body class they set. It runs also when a theme replaces the part. */
export const VoltbubbleHiddenJobs: FC<{}> = () => {
    const isHidden = useVoltBubblesHiddenStore((state) => state.isHidden);

    useEffect(() => {
        document.body.classList.toggle('volt-bubbles-hidden', isHidden);

        return () => document.body.classList.remove('volt-bubbles-hidden');
    }, [isHidden]);

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                const store = useVoltBubblesHiddenStore.getState();

                switch (parts[1]) {
                    case 'show':
                        store.setIsHidden(true);
                        return;
                    case 'hide':
                        store.setIsHidden(false);
                        return;
                    case 'toggle':
                        store.toggle();
                        return;
                }
            },
            eventUrlPrefix: 'voltbubblehidden/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useVoltBubblesHiddenStore), []);

    return null;
};
