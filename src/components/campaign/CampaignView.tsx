import {
    CampaignCalendarDoorOpenedMessageEvent,
    OpenCampaignCalendarDoorAsStaffComposer,
    OpenCampaignCalendarDoorComposer
} from '@volt/renderer';
import { FC, useState } from 'react';
import { CalendarItem, SendMessageComposer } from '../../api';
import { useMessageEvent } from '../../hooks';
import { useCampaignCalendarStore } from '../../state';
import { CalendarView } from './CalendarView';

export const CampaignView: FC<{}> = (props) => {
    const calendarData = useCampaignCalendarStore((state) => state.calendarData);
    const [lastOpenAttempt, setLastOpenAttempt] = useState<number>(-1);
    const [receivedProducts, setReceivedProducts] = useState<Map<number, CalendarItem>>(new Map());
    const isCalendarOpen = useCampaignCalendarStore((state) => state.isCalendarOpen);
    const setCalendarOpen = useCampaignCalendarStore((state) => state.setCalendarOpen);

    const openPackage = (id: number, asStaff = false) => {
        if (!calendarData) return;

        setLastOpenAttempt(id);

        if (asStaff) {
            SendMessageComposer(new OpenCampaignCalendarDoorAsStaffComposer(calendarData.campaignName, id));
        } else {
            SendMessageComposer(new OpenCampaignCalendarDoorComposer(calendarData.campaignName, id));
        }
    };

    useMessageEvent<CampaignCalendarDoorOpenedMessageEvent>(CampaignCalendarDoorOpenedMessageEvent, (event) => {
        const parser = event.getParser();

        if (!parser) return;

        const lastAttempt = lastOpenAttempt;

        if (parser.doorOpened) {
            const store = useCampaignCalendarStore.getState();
            const copy = store.calendarData.clone();
            copy.openedDays.push(lastOpenAttempt);

            store.setCalendarData(copy);

            setReceivedProducts((prev) => {
                const copy = new Map(prev);
                copy.set(lastAttempt, new CalendarItem(parser.productName, parser.customImage, parser.furnitureClassName));

                return copy;
            });
        }

        setLastOpenAttempt(-1);
    });

    return (
        <>
            {calendarData && isCalendarOpen && (
                <CalendarView
                    currentDay={calendarData.currentDay}
                    missedDays={calendarData.missedDays}
                    numDays={calendarData.campaignDays}
                    openedDays={calendarData.openedDays}
                    openPackage={openPackage}
                    receivedProducts={receivedProducts}
                    onClose={() => setCalendarOpen(false)}
                />
            )}
        </>
    );
};
