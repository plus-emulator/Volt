import {
    GetCommunication,
    GroupDetailsChangedMessageEvent,
    GroupInformationComposer,
    GroupInformationEvent,
    GroupInformationParser,
    HabboGroupDeactivatedMessageEvent,
    RoomEntryInfoMessageEvent,
    VoltEventType
} from '@volt/renderer';
import { FC, useState } from 'react';
import { LocalizeText, SendMessageComposer } from '../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { useMessageEvent, useVoltEvent } from '../../../hooks';
import { GroupInformationView } from './GroupInformationView';
import { GroupWindowTitle } from './GroupNativeLayout';

export const GroupInformationStandaloneView: FC<{}> = () => {
    const [groupInformation, setGroupInformation] = useState<GroupInformationParser>(null);
    const shownGroupId = groupInformation?.id ?? 0;
    const close = () => setGroupInformation(null);

    useMessageEvent<GroupInformationEvent>(GroupInformationEvent, (event) => {
        const parser = event.getParser();

        if (parser.flag || parser.id === shownGroupId) setGroupInformation(parser);
    });

    useMessageEvent<GroupDetailsChangedMessageEvent>(GroupDetailsChangedMessageEvent, (event) => {
        const groupId = event.getParser().groupId;

        if (groupId === shownGroupId) SendMessageComposer(new GroupInformationComposer(groupId, false));
    });

    useMessageEvent<HabboGroupDeactivatedMessageEvent>(HabboGroupDeactivatedMessageEvent, (event) => {
        if (event.getParser().groupId === shownGroupId) close();
    });

    useMessageEvent<RoomEntryInfoMessageEvent>(RoomEntryInfoMessageEvent, close);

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
        >
            <VoltCardHeaderView headerText="" onCloseClick={close} />
            <GroupWindowTitle title={LocalizeText('group.window.title')} width={430} />
            <GroupInformationView groupInformation={groupInformation} onLeft={close} />
        </VoltCardView>
    );
};
