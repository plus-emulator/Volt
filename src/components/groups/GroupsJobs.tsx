import {
    AddLinkEventTracker,
    GroupDetailsChangedMessageEvent,
    GroupInformationComposer,
    GroupInformationEvent,
    GroupPurchasedEvent,
    GroupSettingsComposer,
    GuildEditFailedMessageEvent,
    GuildEditFailedMessageParser,
    HabboGroupJoinFailedMessageEvent,
    HabboGroupJoinFailedMessageParser,
    ILinkEventTracker,
    RemoveLinkEventTracker
} from '@volt/renderer';
import { FC, useEffect, useRef, useState } from 'react';
import { GetGroupInformation, GetRoomSession, LocalizeText, NotificationBubbleType, SendMessageComposer, TryVisitRoom } from '../../api';
import { WidgetErrorBoundary } from '../../common';
import { isGroupShown, useGroup, useGroupMemberRemovalSink, useMessageEvent, useNotification } from '../../hooks';
import { useGroupsWindowStore } from '../../state';
import { GroupInvitationJobs, inviteRoomUser } from './views/GroupInvitationJobs';
import { GroupInvitationSettingsView } from './views/GroupInvitationSettingsView';
import { GroupInviteFriendsView } from './views/GroupInviteFriendsView';
import { GroupInformationStandaloneView } from './views/GroupInformationStandaloneView';
import { GroupInvitationView } from './views/GroupInvitationView';
import { GroupHcRequiredReason, GroupHcRequiredView } from './views/GroupHcRequiredView';
import { GroupManagerView } from './views/GroupManagerView';
import { GroupAlert, GroupNativeAlertView } from './views/GroupNativeAlertView';
import { GroupMembersView } from './views/GroupMembersView';
import { GroupsOverviewView } from './views/overview/GroupsOverviewView';
import { resetStores } from '../../state/resetStores';

/**
 * Work the groups do for others: the `groups/` and `group/` links, the group purchase, the member removal replies, the
 * pending invitation count, and the windows other parts open (manager, members, group information, invitations, join
 * and edit failures). It runs also when a theme replaces the groups part.
 */
export const GroupsJobs: FC<{}> = () => {
    const isCreatorVisible = useGroupsWindowStore((state) => state.creatorRequest !== null);
    const [failure, setFailure] = useState<GroupAlert>(null);
    const [hcRequired, setHcRequired] = useState<GroupHcRequiredReason>(null);
    const session = useGroupsWindowStore((state) => state.session);
    const invitationSettingsRequest = useGroupsWindowStore((state) => state.invitationSettingsRequest);
    const inviteFriends = useGroupsWindowStore((state) => state.inviteFriends);
    const inviteFriendsGroupId = useRef(0);
    const { showSingleBubble } = useNotification();
    const {} = useGroup();

    useGroupMemberRemovalSink();

    useMessageEvent<GroupDetailsChangedMessageEvent>(GroupDetailsChangedMessageEvent, (event) =>
    {
        const { groupId } = event.getParser();

        if (isGroupShown(groupId)) SendMessageComposer(new GroupInformationComposer(groupId, false));
    });

    // groups/invite-friends/<id> asks for the group first and opens the window only for a user who may invite.
    useMessageEvent<GroupInformationEvent>(GroupInformationEvent, (event) =>
    {
        const parser = event.getParser();
        const store = useGroupsWindowStore.getState();

        if (!parser.canInvite && store.inviteFriends?.groupId === parser.id) store.closeInviteFriends();

        if (parser.id !== inviteFriendsGroupId.current) return;

        inviteFriendsGroupId.current = 0;

        if (parser.canInvite) store.openInviteFriends(parser.id, parser.title);
        else showSingleBubble(LocalizeText('groups.result.3'), NotificationBubbleType.INFO);
    });

    // HabboGroupsManager.onJoinFailed and onGuildEditFailed: a missing HC subscription opens the HC required window, any other reason the plain alert.
    useMessageEvent<HabboGroupJoinFailedMessageEvent>(HabboGroupJoinFailedMessageEvent, (event) =>
    {
        const { reason } = event.getParser();

        if (reason === HabboGroupJoinFailedMessageParser.INSUFFICIENT_SUBSCRIPTION_LEVEL) setHcRequired('join');
        else setFailure({ title: LocalizeText('group.joinfail.title'), message: LocalizeText(`group.joinfail.${reason}`) });
    });

    useMessageEvent<GuildEditFailedMessageEvent>(GuildEditFailedMessageEvent, (event) =>
    {
        const { reason } = event.getParser();

        if (reason === GuildEditFailedMessageParser.INSUFFICIENT_SUBSCRIPTION_LEVEL) setHcRequired('manage');
        else setFailure({ title: LocalizeText('group.edit.fail.title'), message: LocalizeText(`group.edit.fail.${reason}`) });
    });

    useMessageEvent<GroupPurchasedEvent>(GroupPurchasedEvent, (event) => {
        const parser = event.getParser();
        const store = useGroupsWindowStore.getState();

        store.closeCreator();
        store.setCreatedGroupId(parser.guildId);

        if (GetRoomSession()?.roomId !== parser.roomId) TryVisitRoom(parser.roomId);
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                switch (parts[1]) {
                    case 'open':
                    case 'invites': {
                        const store = useGroupsWindowStore.getState();

                        store.openOverview(parts[1] === 'invites' || store.invitationCount > 0);
                        return;
                    }
                    case 'invite-friends':
                        inviteFriendsGroupId.current = Number(parts[2]) || 0;

                        if (inviteFriendsGroupId.current > 0) SendMessageComposer(new GroupInformationComposer(inviteFriendsGroupId.current, false));
                        return;
                    case 'invite-room':
                        inviteRoomUser(Number(parts[2]) || 0);
                        return;
                    case 'create':
                        useGroupsWindowStore.getState().openCreator();
                        return;
                    case 'manage':
                        if (!parts[2]) return;

                        useGroupsWindowStore.getState().closeCreator();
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

    // Each window has its own guard, so an error in one of them does not stop the group work or the other windows.
    return (
        <>
            <GroupInvitationJobs />
            {!isCreatorVisible && (
                <WidgetErrorBoundary name="GroupManager">
                    <GroupManagerView />
                </WidgetErrorBoundary>
            )}
            <WidgetErrorBoundary name="GroupMembers">
                <GroupMembersView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="GroupInformationStandalone">
                <GroupInformationStandaloneView />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="GroupsOverview">
                <GroupsOverviewView key={session} />
            </WidgetErrorBoundary>
            <WidgetErrorBoundary name="GroupInvitation">
                <GroupInvitationView key={session} />
            </WidgetErrorBoundary>
            {invitationSettingsRequest && (
                <WidgetErrorBoundary name="GroupInvitationSettings">
                    <GroupInvitationSettingsView request={invitationSettingsRequest} />
                </WidgetErrorBoundary>
            )}
            {inviteFriends && (
                <WidgetErrorBoundary name="GroupInviteFriends">
                    <GroupInviteFriendsView target={inviteFriends} />
                </WidgetErrorBoundary>
            )}
            {failure && (
                <WidgetErrorBoundary name="GroupNativeAlert">
                    <GroupNativeAlertView alert={failure} onClose={() => setFailure(null)} />
                </WidgetErrorBoundary>
            )}
            {hcRequired && (
                <WidgetErrorBoundary name="GroupHcRequired">
                    <GroupHcRequiredView reason={hcRequired} onClose={() => setHcRequired(null)} />
                </WidgetErrorBoundary>
            )}
        </>
    );
};
