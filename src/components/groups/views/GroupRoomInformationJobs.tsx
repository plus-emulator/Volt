import {
    DesktopViewEvent,
    GetGuestRoomResultEvent,
    GroupInformationComposer,
    GroupInformationEvent,
    GroupPurchasedEvent,
    HabboGroupDeactivatedMessageEvent,
    RoomEntryInfoMessageEvent
} from '@volt/renderer';
import { FC, useEffect, useRef } from 'react';
import { GetRoomSession, SendMessageComposer } from '../../../api';
import { useMessageEvent } from '../../../hooks';
import { resetStores } from '../../../state/resetStores';
import { useGroupRoomInformationStore } from './groupRoomInformationStore';

/**
 * Work the group information of the right side does for others: it follows the group of the room on room entry and on a group purchase.
 * It runs also when a theme replaces the right side, so the information is there when the window of Volt draws again.
 */
export const GroupRoomInformationJobs: FC<{}> = () => {
    const expectedGroupIdRef = useRef<number>(0);
    const requestRetryCountRef = useRef<number>(0);
    const requestRetryTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null);
    const groupInformation = useGroupRoomInformationStore((state) => state.groupInformation);

    const clearRequestRetryTimeout = () => {
        if (!requestRetryTimeoutRef.current) return;

        clearTimeout(requestRetryTimeoutRef.current);
        requestRetryTimeoutRef.current = null;
    };

    const scheduleGroupInfoRetry = (groupId: number) => {
        if (requestRetryCountRef.current >= 2) return;

        clearRequestRetryTimeout();

        requestRetryTimeoutRef.current = setTimeout(() => {
            requestRetryTimeoutRef.current = null;

            if (expectedGroupIdRef.current !== groupId) return;
            if (groupInformation && groupInformation.id === groupId) return;

            requestRetryCountRef.current++;
            SendMessageComposer(new GroupInformationComposer(groupId, false));
            scheduleGroupInfoRetry(groupId);
        }, 700);
    };

    const requestGroupInformation = (groupId: number) => {
        if (groupId <= 0) return;

        requestRetryCountRef.current = 0;
        clearRequestRetryTimeout();

        SendMessageComposer(new GroupInformationComposer(groupId, false));
        scheduleGroupInfoRetry(groupId);
    };

    const resetGroupState = () => {
        expectedGroupIdRef.current = 0;
        requestRetryCountRef.current = 0;
        clearRequestRetryTimeout();
        useGroupRoomInformationStore.setState({ groupInformation: null });
    };

    const setRequestedGroupId = (groupId: number) => {
        expectedGroupIdRef.current = groupId;
    };

    useMessageEvent<DesktopViewEvent>(DesktopViewEvent, (event) => {
        resetGroupState();
    });

    useMessageEvent<RoomEntryInfoMessageEvent>(RoomEntryInfoMessageEvent, (event) => {
        resetGroupState();
    });

    useMessageEvent<GetGuestRoomResultEvent>(GetGuestRoomResultEvent, (event) => {
        const parser = event.getParser();

        if (!parser.roomEnter) return;

        if (parser.data.habboGroupId > 0) {
            setRequestedGroupId(parser.data.habboGroupId);
            requestGroupInformation(parser.data.habboGroupId);
        } else {
            resetGroupState();
        }
    });

    useMessageEvent<GroupPurchasedEvent>(GroupPurchasedEvent, (event) =>
    {
        const parser = event.getParser();

        if (GetRoomSession()?.roomId !== parser.roomId) return;

        setRequestedGroupId(parser.guildId);
        useGroupRoomInformationStore.setState({ isOpen: true });
        requestGroupInformation(parser.guildId);
    });

    useMessageEvent<HabboGroupDeactivatedMessageEvent>(HabboGroupDeactivatedMessageEvent, (event) => {
        const parser = event.getParser();

        if (!groupInformation || (parser.groupId !== groupInformation.id && parser.groupId !== expectedGroupIdRef.current)) return;

        resetGroupState();
    });

    useMessageEvent<GroupInformationEvent>(GroupInformationEvent, (event) => {
        const parser = event.getParser();

        if (parser.id !== expectedGroupIdRef.current) return;

        clearRequestRetryTimeout();
        useGroupRoomInformationStore.setState({ groupInformation: parser });
    });

    useEffect(() => () => clearRequestRetryTimeout(), []);

    useEffect(() => () => resetStores(useGroupRoomInformationStore), []);

    return null;
};
