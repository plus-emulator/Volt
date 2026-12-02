import { AddLinkEventTracker, GetCommunication, ILinkEventTracker, RemoveLinkEventTracker, VoltEventType } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useVoltEvent } from '../../hooks';
import { useVaultWindowStore } from '../../state';

// A dropped connection ends every dialog that was asked before it, even when the same user comes back.
const onConnectionStateChanged = () =>
{
    if (GetCommunication().connection.connectionState.phase === 'connected') return;

    useVaultWindowStore.getState().bumpOpenId();
};

/** Work the vault does for others: its `habboUI/<open|close|toggle>/vault` link and the open number on a dropped connection. It runs also when a theme replaces the vault. */
export const VaultJobs: FC<{}> = () =>
{
    useVoltEvent(VoltEventType.CONNECTION_STATE_CHANGED, onConnectionStateChanged);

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
