import { GetGroupInvitationSettingsComposer, SetGroupInvitationSettingsComposer } from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { LocalizeText, SendMessageComposer } from '../../../api';
import { VoltCardHeaderView, VoltCardView } from '../../../common';
import { HabboDropMenuView } from '../../../common/dropmenu/HabboDropMenuView';
import { useGroupsWindowStore } from '../../../state';
import { GroupText, GroupWindowTitle } from './GroupNativeLayout';

const MODES = [0, 1, 2];

/** AIR 44 group_invitation_settings: who may send the user manual group invitations. The choice is saved at once. */
export const GroupInvitationSettingsView: FC<{ request: object }> = ({ request }) => {
    const savedMode = useGroupsWindowStore((state) => state.invitationMode);
    const isPending = useGroupsWindowStore((state) => state.isInvitationModePending);
    const [pickedMode, setPickedMode] = useState(-1);

    useEffect(() => {
        const store = useGroupsWindowStore.getState();

        if (store.isInvitationModePending) return;

        setPickedMode(-1);
        store.setInvitationModePending(true);
        SendMessageComposer(new GetGroupInvitationSettingsComposer());
    }, [request]);

    const select = (mode: number) => {
        if (mode === savedMode) return;

        setPickedMode(mode);
        useGroupsWindowStore.getState().setInvitationModePending(true);
        SendMessageComposer(new SetGroupInvitationSettingsComposer(mode));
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
                disabled={isPending || savedMode < 0}
                label={LocalizeText('groups.settings.allow')}
                nativeCaption
                options={MODES.map((value) => ({ value, label: LocalizeText(`groups.settings.mode.${value}`) }))}
                skinStyle={3}
                style={{ position: 'absolute', left: 17, top: 73, width: 338, height: 25 }}
                value={isPending && pickedMode >= 0 ? pickedMode : savedMode}
                onSelect={select}
            />
            <GroupText overrides={{ size: 11, color: 0x6d7066 }} text={LocalizeText('groups.settings.exception')} width={338} wrap x={17} y={110} />
        </VoltCardView>
    );
};
