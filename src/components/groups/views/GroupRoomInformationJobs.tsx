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

    const requestGroupInformation = (groupId: number) => {
        expectedGroupIdRef.current = groupId;
        SendMessageComposer(new GroupInformationComposer(groupId, false));
    };

    const resetGroupState = () => {
        expectedGroupIdRef.current = 0;
        useGroupRoomInformationStore.setState({ groupInformation: null });
    };

    useMessageEvent<DesktopViewEvent>(DesktopViewEvent, () => resetGroupState());

    useMessageEvent<RoomEntryInfoMessageEvent>(RoomEntryInfoMessageEvent, () => resetGroupState());

    useMessageEvent<GetGuestRoomResultEvent>(GetGuestRoomResultEvent, (event) => {
        const parser = event.getParser();

        if (!parser.roomEnter) return;

        if (parser.data.habboGroupId > 0) requestGroupInformation(parser.data.habboGroupId);
        else resetGroupState();
    });

    useMessageEvent<GroupPurchasedEvent>(GroupPurchasedEvent, (event) => {
        const parser = event.getParser();

        if (GetRoomSession()?.roomId !== parser.roomId) return;

        requestGroupInformation(parser.guildId);
    });

    useMessageEvent<HabboGroupDeactivatedMessageEvent>(HabboGroupDeactivatedMessageEvent, (event) => {
        const groupId = event.getParser().groupId;

        if (groupId !== expectedGroupIdRef.current && groupId !== useGroupRoomInformationStore.getState().groupInformation?.id) return;

        resetGroupState();
    });

    useMessageEvent<GroupInformationEvent>(GroupInformationEvent, (event) => {
        const parser = event.getParser();

        if (parser.id !== expectedGroupIdRef.current) return;

        useGroupRoomInformationStore.setState({ groupInformation: parser, isOpen: true });
    });

    useEffect(() => () => resetStores(useGroupRoomInformationStore), []);

    return null;
};
