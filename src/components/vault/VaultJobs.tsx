import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useVaultWindowStore } from '../../state';

/** Work the vault does for others: its `habboUI/<open|close|toggle>/vault` link. It runs also when a theme replaces the vault. */
export const VaultJobs: FC<{}> = () =>
{
    useEffect(() =>
    {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) =>
            {
                const parts = url.split('/');

                if (parts.length < 3) return;
                if (parts[2] !== 'vault') return;

                const changeVisibility = useVaultWindowStore.getState().setVisible;

                switch (parts[1])
                {
                    case 'open':
                        changeVisibility(true);
                        return;
                    case 'close':
                        changeVisibility(false);
                        return;
                    case 'toggle':
                        changeVisibility((current) => !current);
                        return;
                }
            },
            eventUrlPrefix: 'habboUI/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    // The window starts closed again. The open number only goes up, so an answer to an older opening never counts.
    useEffect(() => () => useVaultWindowStore.setState((state) => ({ isVisible: false, openId: state.openId + 1 })), []);

    return null;
};
