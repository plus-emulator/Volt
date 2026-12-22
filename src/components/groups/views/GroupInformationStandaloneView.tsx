import {
    DesktopViewEvent,
    GetCommunication,
    GroupInformationEvent,
    GroupInformationParser,
    HabboGroupDeactivatedMessageEvent,
    RoomEntryInfoMessageEvent,
    VoltEventType
} from '@volt/renderer';
import { FC, useState } from 'react';
import { LocalizeText } from '../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { useMessageEvent, useShownGroup, useVoltEvent } from '../../../hooks';
import { GroupInformationView } from './GroupInformationView';
import { GroupWindowTitle } from './GroupNativeLayout';

export const GroupInformationStandaloneView: FC<{}> = () => {
    const [groupInformation, setGroupInformation] = useState<GroupInformationParser>(null);
    // The last answer that asked for the window.
    const [openedBy, setOpenedBy] = useState<GroupInformationParser>(null);
    const shownGroupId = groupInformation?.id ?? 0;
    const close = () => setGroupInformation(null);

    useMessageEvent<GroupInformationEvent>(GroupInformationEvent, (event) => {
        const parser = event.getParser();

        if (parser.flag || parser.id === shownGroupId) setGroupInformation(parser);
        if (parser.flag) setOpenedBy(parser);
    });

    useShownGroup(shownGroupId);

    useMessageEvent<HabboGroupDeactivatedMessageEvent>(HabboGroupDeactivatedMessageEvent, (event) => {
        if (event.getParser().groupId === shownGroupId) close();
    });

    useMessageEvent<RoomEntryInfoMessageEvent>(RoomEntryInfoMessageEvent, close);

    useMessageEvent<DesktopViewEvent>(DesktopViewEvent, close);

    useVoltEvent(VoltEventType.CONNECTION_STATE_CHANGED, () => {
        if (!GetCommunication().connection.connectionState.authenticated) close();
    });

    if (!groupInformation) return null;

    return (
        <VoltCardView
            aria-label={LocalizeText('group.window.title')}
            className="volt-group-info"
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="group-information"
            activation={openedBy}
        >
            <VoltCardHeaderView headerText="" onCloseClick={close} />
            <GroupWindowTitle title={LocalizeText('group.window.title')} width={430} />
            <GroupInformationView groupInformation={groupInformation} onLeft={close} />
        </VoltCardView>
    );
};
