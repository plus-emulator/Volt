import { AddLinkEventTracker, GroupPurchasedEvent, GroupSettingsComposer, HabboGroupJoinFailedMessageEvent, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { GetGroupInformation, LocalizeText, SendMessageComposer, TryVisitRoom } from '../../api';
import { useGroup, useGroupMemberRemovalSink, useMessageEvent } from '../../hooks';
import { useGroupsWindowStore } from '../../state';
import { GroupInformationStandaloneView } from './views/GroupInformationStandaloneView';
import { GroupInvitationView } from './views/GroupInvitationView';
import { GroupManagerView } from './views/GroupManagerView';
import { GroupAlert, GroupNativeAlertView } from './views/GroupNativeAlertView';
import { GroupMembersView } from './views/GroupMembersView';
import { resetStores } from '../../state/resetStores';

/**
 * Work the groups do for others: the `groups/` and `group/` links, the group purchase, the member removal replies, and
 * the windows other parts open (manager, members, group information, invitation, join failure). It runs also when a
 * theme replaces the groups part.
 */
export const GroupsJobs: FC<{}> = () => {
    const isCreatorVisible = useGroupsWindowStore((state) => state.isCreatorVisible);
    const [joinFailure, setJoinFailure] = useState<GroupAlert>(null);
    const {} = useGroup();

    useGroupMemberRemovalSink();

    // The server refuses a join with a reason code; the v75 client explains it in its plain alert.
    useMessageEvent<HabboGroupJoinFailedMessageEvent>(HabboGroupJoinFailedMessageEvent, (event) =>
    {
        setJoinFailure({ title: LocalizeText('group.joinfail.title'), message: LocalizeText(`group.joinfail.${event.getParser().reason}`) });
    });

    useMessageEvent<GroupPurchasedEvent>(GroupPurchasedEvent, (event) => {
        const parser = event.getParser();
        const store = useGroupsWindowStore.getState();

        store.setCreatorVisible(false);
        store.setCreatedVisible(true);
        TryVisitRoom(parser.roomId);
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                switch (parts[1]) {
                    case 'create':
                        useGroupsWindowStore.getState().setCreatorVisible(true);
                        return;
                    case 'manage':
                        if (!parts[2]) return;

                        useGroupsWindowStore.getState().setCreatorVisible(false);
                        SendMessageComposer(new GroupSettingsComposer(Number(parts[2])));
                        return;
                }
            },
            eventUrlPrefix: 'groups/'
        };

        // The v75 link router opens a group's information window with group/<id>.
        const infoTracker: ILinkEventTracker = {
            linkReceived: (url: string) =>
            {
                const groupId = Number(url.split('/')[1]);

                if (groupId > 0) GetGroupInformation(groupId);
            },
            eventUrlPrefix: 'group/'
        };

        AddLinkEventTracker(linkTracker);
        AddLinkEventTracker(infoTracker);

        return () =>
        {
            RemoveLinkEventTracker(linkTracker);
            RemoveLinkEventTracker(infoTracker);
        };
    }, []);

    useEffect(() => () => resetStores(useGroupsWindowStore), []);

    return (
        <>
            {!isCreatorVisible && <GroupManagerView />}
            <GroupMembersView />
            <GroupInformationStandaloneView />
            <GroupInvitationView />
            {joinFailure && <GroupNativeAlertView alert={joinFailure} onClose={() => setJoinFailure(null)} />}
        </>
    );
};
