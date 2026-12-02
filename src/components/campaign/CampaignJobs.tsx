import { AddLinkEventTracker, CampaignCalendarDataMessageEvent, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useMessageEvent } from '../../hooks';
import { useCampaignCalendarStore } from '../../state';
import { resetStores } from '../../state/resetStores';

/** Work the campaign calendar does for others: its `openView/calendar` link and the calendar data that comes once at login. It runs also when a theme replaces the calendar. */
export const CampaignJobs: FC<{}> = () => {
    useMessageEvent<CampaignCalendarDataMessageEvent>(CampaignCalendarDataMessageEvent, (event) => {
        const parser = event.getParser();

        if (!parser) return;

        useCampaignCalendarStore.getState().setCalendarData(parser.calendarData);
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const value = url.split('/');

                if (value.length < 2) return;

                switch (value[1]) {
                    case 'calendar':
                        useCampaignCalendarStore.getState().setCalendarOpen(true);
                        break;
                }
            },
            eventUrlPrefix: 'openView/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useCampaignCalendarStore), []);

    return null;
};
