import {
    AddLinkEventTracker,
    GetCommunication,
    GetIncomeRewardStatusComposer,
    ILinkEventTracker,
    IncomeRewardNotificationEvent,
    IncomeRewardStatusEvent,
    RemoveLinkEventTracker,
    VoltEventType
} from '@volt/renderer';
import { FC, useEffect, useRef } from 'react';
import { SendMessageComposer } from '../../api';
import { useMessageEvent, useVoltEvent } from '../../hooks';
import { useVaultWindowStore } from '../../state';

// A dropped connection ends every dialog that was asked before it, even when the same user comes back.
const onConnectionStateChanged = () =>
{
    if (GetCommunication().connection.connectionState.phase === 'connected') return;

    useVaultWindowStore.getState().bumpOpenId();
};

const DUCKETS = 0;
const onNewEarnings = () => useVaultWindowStore.getState().markUnseen();

/** Work the vault does for others: its `habboUI/<open|close|toggle>/vault` link, the unseen earnings mark and the open number on a dropped connection. It runs also when a theme replaces the vault. */
export const VaultJobs: FC<{}> = () =>
{
    const isLoginStatusRef = useRef(true);

    useVoltEvent(VoltEventType.CONNECTION_STATE_CHANGED, onConnectionStateChanged);
    useMessageEvent<IncomeRewardNotificationEvent>(IncomeRewardNotificationEvent, onNewEarnings);

    // Only the first answer, asked at login, marks earnings; waiting duckets alone do not.
    useMessageEvent<IncomeRewardStatusEvent>(IncomeRewardStatusEvent, (event) =>
    {
        if (!isLoginStatusRef.current) return;

        isLoginStatusRef.current = false;

        if (event.getParser()?.rewards.some((reward) => reward.rewardType !== DUCKETS && reward.amount > 0)) onNewEarnings();
    });

    useEffect(() => SendMessageComposer(new GetIncomeRewardStatusComposer()), []);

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
    useEffect(() => () => useVaultWindowStore.setState((state) => ({ isVisible: false, openId: state.openId + 1, hasUnseen: false })), []);

    return null;
};
