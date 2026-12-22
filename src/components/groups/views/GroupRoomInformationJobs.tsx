import {
    DesktopViewEvent,
    GetGuestRoomResultEvent,
    GroupInformationComposer,
    GroupInformationEvent,
    GroupPurchasedEvent,
    HabboGroupDeactivatedMessageEvent,
    RoomEntryInfoMessageEvent
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { GetRoomSession, SendMessageComposer } from '../../../api';
import { useMessageEvent, useShownGroup } from '../../../hooks';
import { resetStores } from '../../../state/resetStores';
import { useGroupRoomInformationStore } from './groupRoomInformationStore';

/**
 * Work the group information of the right side does for others: it follows the group of the room on room entry and on a group purchase.
 * It runs also when a theme replaces the right side, so the information is there when the window of Volt draws again.
 */
export const GroupRoomInformationJobs: FC<{}> = () => {
    useShownGroup(useGroupRoomInformationStore((state) => state.groupId));

    const resetGroupState = () => {
        useGroupRoomInformationStore.setState({ groupId: 0, groupInformation: null });
    };

    useMessageEvent<DesktopViewEvent>(DesktopViewEvent, () => resetGroupState());

    useMessageEvent<RoomEntryInfoMessageEvent>(RoomEntryInfoMessageEvent, () => resetGroupState());

    useMessageEvent<GetGuestRoomResultEvent>(GetGuestRoomResultEvent, (event) => {
        const parser = event.getParser();

        if (!parser.roomEnter) return;

        if (parser.data.habboGroupId <= 0) {
            resetGroupState();

            return;
        }

        useGroupRoomInformationStore.setState({ groupId: parser.data.habboGroupId });
        SendMessageComposer(new GroupInformationComposer(parser.data.habboGroupId, false));
    });

    useMessageEvent<GroupPurchasedEvent>(GroupPurchasedEvent, (event) => {
        const parser = event.getParser();

        // The "group created" window asks for the information when it closes.
        if (GetRoomSession()?.roomId === parser.roomId) useGroupRoomInformationStore.setState({ groupId: parser.guildId });
    });

    useMessageEvent<HabboGroupDeactivatedMessageEvent>(HabboGroupDeactivatedMessageEvent, (event) => {
        if (event.getParser().groupId === useGroupRoomInformationStore.getState().groupId) resetGroupState();
    });

    useMessageEvent<GroupInformationEvent>(GroupInformationEvent, (event) => {
        const parser = event.getParser();

        if (parser.id !== useGroupRoomInformationStore.getState().groupId) return;

        useGroupRoomInformationStore.setState({ groupInformation: parser, isOpen: true });
    });

    useEffect(() => () => resetStores(useGroupRoomInformationStore), []);

    return null;
};
