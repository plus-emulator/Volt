import { GetGroupInvitationSettingsComposer, GroupInvitationSettingsEvent, SetGroupInvitationSettingsComposer } from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { LocalizeText, NotificationBubbleType, SendMessageComposer } from '../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { HabboDropMenuView } from '../../../common/dropmenu/HabboDropMenuView';
import { useMessageEvent, useNotification } from '../../../hooks';
import { useGroupsWindowStore } from '../../../state';
import { GroupText, GroupWindowTitle } from './GroupNativeLayout';

const MODES = [0, 1, 2];

/** AIR 44 group_invitation_settings: who may send the user manual group invitations. The choice is saved at once. */
export const GroupInvitationSettingsView: FC<{ request: object }> = ({ request }) => {
    const [mode, setMode] = useState<number>(null);
    const [savedMode, setSavedMode] = useState<number>(null);
    const [waiting, setWaiting] = useState(true);
    const { showSingleBubble } = useNotification();

    useEffect(() => {
        SendMessageComposer(new GetGroupInvitationSettingsComposer());
        setWaiting(true);
    }, [request]);

    useMessageEvent<GroupInvitationSettingsEvent>(GroupInvitationSettingsEvent, (event) => {
        const parser = event.getParser();

        setWaiting(false);

        if (parser.resultCode !== 0) {
            setMode(savedMode);
            showSingleBubble(LocalizeText(`groups.result.${parser.resultCode}`), NotificationBubbleType.INFO);

            return;
        }

        setMode(parser.mode);
        setSavedMode(parser.mode);
    });

    const select = (value: number) => {
        if (value === mode) return;

        setMode(value);
        setWaiting(true);
        SendMessageComposer(new SetGroupInvitationSettingsComposer(value));
    };

    return (
        <VoltCardView
            aria-label={LocalizeText('groups.settings.title')}
            className="volt-group-invitation-settings"
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="group-invitation-settings"
            activation={request}
        >
            <VoltCardHeaderView headerText="" onCloseClick={() => useGroupsWindowStore.getState().closeInvitationSettings()} />
            <GroupWindowTitle title={LocalizeText('groups.settings.title')} width={370} />
            <GroupText overrides={{ bold: true }} text={LocalizeText('groups.settings.allow')} x={17} y={48} />
            <HabboDropMenuView
                disabled={waiting}
                label={LocalizeText('groups.settings.allow')}
                nativeCaption
                options={MODES.map((value) => ({ value, label: LocalizeText(`groups.settings.mode.${value}`) }))}
                skinStyle={3}
                style={{ position: 'absolute', left: 17, top: 73, width: 338, height: 25 }}
                value={mode}
                onSelect={select}
            />
            <GroupText overrides={{ size: 11, color: 0x6d7066 }} text={LocalizeText('groups.settings.exception')} width={338} wrap x={17} y={110} />
        </VoltCardView>
    );
};
