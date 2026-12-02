import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useTraxEditorWindowStore } from '../../state/traxEditorWindowStore';
import { resetStores } from '../../state/resetStores';

/** The `trax-editor/` links. It runs also when a theme replaces the trax editor. */
export const TraxEditorJobs: FC<{}> = () =>
{
    useEffect(() =>
    {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) =>
            {
                const parts = url.split('/');
                if (parts.length < 2) return;

                switch (parts[1])
                {
                    case 'show':
                        useTraxEditorWindowStore.getState().show();
                        return;
                    case 'hide':
                        useTraxEditorWindowStore.getState().hide();
                        return;
                }
            },
            eventUrlPrefix: 'trax-editor/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useTraxEditorWindowStore), []);

    return null;
};
