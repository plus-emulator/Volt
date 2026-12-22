import {
    AuthenticatedEvent,
    GroupInvitationActionResultEvent,
    GroupInvitationChangedEvent,
    GroupInvitationCountEvent,
    GroupInvitationSentEvent,
    GroupInvitationSettingsEvent,
    InviteRoomUserToGroupComposer,
    RespondToGroupInvitationComposer
} from '@volt/renderer';
import { FC, useEffect } from 'react';
import { LocalizeText, NotificationBubbleType, SendMessageComposer } from '../../../api';
import { useMessageEvent, useNotification } from '../../../hooks';
import { friendInviteKey, isInvitationAnswerPending, useGroupsWindowStore } from '../../../state';

const roomInvites = new Set<number>();

/** Answers an invitation once; the popup and the overview share the answers that are on their way. */
export const answerGroupInvitation = (invitationId: number, accept: boolean) => {
    const store = useGroupsWindowStore.getState();

    if (isInvitationAnswerPending(store, invitationId)) return;

    store.setAnswerPending(invitationId, true);
    SendMessageComposer(new RespondToGroupInvitationComposer(invitationId, accept ? 0 : 1));
};

/** Invites a user to the group of the room, once until the server answers. */
export const inviteRoomUser = (userId: number) => {
    if (userId <= 0 || roomInvites.has(userId)) return;

    roomInvites.add(userId);
    SendMessageComposer(new InviteRoomUserToGroupComposer(userId));
};

/** The invitation state the group windows share, and the notifications of the results. It stands before those windows, so they see the new state. */
export const GroupInvitationJobs: FC<{}> = () => {
    const { showSingleBubble } = useNotification();

    const notify = (key: string, link: string = null) => showSingleBubble(LocalizeText(key), NotificationBubbleType.INFO, null, link);

    useMessageEvent<AuthenticatedEvent>(AuthenticatedEvent, () => {
        roomInvites.clear();
        useGroupsWindowStore.getState().startSession();
    });

    useMessageEvent<GroupInvitationCountEvent>(GroupInvitationCountEvent, (event) =>
        useGroupsWindowStore.getState().setInvitationCount(event.getParser().pendingCount)
    );

    useMessageEvent<GroupInvitationChangedEvent>(GroupInvitationChangedEvent, (event) =>
        useGroupsWindowStore.getState().setInvitationCount(event.getParser().pendingCount)
    );

    useMessageEvent<GroupInvitationActionResultEvent>(GroupInvitationActionResultEvent, (event) => {
        const parser = event.getParser();
        const store = useGroupsWindowStore.getState();

        if (parser.hasPendingCount) store.setInvitationCount(parser.pendingCount);

        if (parser.action === 3) {
            store.setRejectAllPending(false);
            notify(parser.resultCode === 0 ? 'groups.invitation.reject_all.done' : `groups.result.${parser.resultCode}`);

            return;
        }

        store.setAnswerPending(parser.invitationId, false);

        // The popup shows the error of an invitation that stays in it.
        const isShown = parser.keepInvitation && store.shownInvitation?.invitationId === parser.invitationId;

        if (parser.resultCode !== 0 && !isShown) notify(`groups.result.${parser.resultCode}`, 'groups/invites');
    });

    useMessageEvent<GroupInvitationSettingsEvent>(GroupInvitationSettingsEvent, (event) => {
        const { resultCode, mode } = event.getParser();
        const store = useGroupsWindowStore.getState();

        store.setInvitationModePending(false);

        if (resultCode === 0) store.setInvitationMode(mode);
        else notify(`groups.result.${resultCode}`);
    });

    useMessageEvent<GroupInvitationSentEvent>(GroupInvitationSentEvent, (event) => {
        const { groupId, userId, resultCode } = event.getParser();
        const { friendInvites, setFriendInvite } = useGroupsWindowStore.getState();

        roomInvites.delete(userId);

        if (friendInvites.get(friendInviteKey(groupId, userId)) === 'sending') setFriendInvite(groupId, userId, resultCode === 0 || resultCode === 12 ? 'sent' : null);

        notify(resultCode === 0 ? 'groups.invite_friends.success' : `groups.invite_friends.result.${resultCode}`);
    });

    useEffect(() => () => roomInvites.clear(), []);

    return null;
};
