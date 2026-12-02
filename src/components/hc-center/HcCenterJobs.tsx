import {
    AddLinkEventTracker,
    ClubGiftInfoEvent,
    GetClubGiftInfo,
    ILinkEventTracker,
    RemoveLinkEventTracker,
    ScrGetKickbackInfoMessageComposer,
    ScrSendKickbackInfoMessageEvent
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { SendMessageComposer } from '../../api';
import { useMessageEvent } from '../../hooks';
import { useHcCenterStore } from '../../state';
import { resetStores } from '../../state/resetStores';

/** Work the HC center does for others: its `habboUI/open/hccenter` link, and the club gift and payday info asked for at login. It runs also when a theme replaces the HC center. */
export const HcCenterJobs: FC<{}> = () => {
    useMessageEvent<ClubGiftInfoEvent>(ClubGiftInfoEvent, (event) => {
        const parser = event.getParser();

        useHcCenterStore.getState().setUnclaimedGifts(parser.giftsAvailable);
    });

    useMessageEvent<ScrSendKickbackInfoMessageEvent>(ScrSendKickbackInfoMessageEvent, (event) => {
        const parser = event.getParser();

        useHcCenterStore.getState().setKickbackData(parser.data);
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                switch (parts[1]) {
                    case 'open':
                        if (parts.length > 2) {
                            switch (parts[2]) {
                                case 'hccenter':
                                    useHcCenterStore.getState().setVisible(true);
                                    break;
                            }
                        }
                        return;
                }
            },
            eventUrlPrefix: 'habboUI/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => {
        SendMessageComposer(new GetClubGiftInfo());
        SendMessageComposer(new ScrGetKickbackInfoMessageComposer());
    }, []);

    useEffect(() => () => resetStores(useHcCenterStore), []);

    return null;
};
