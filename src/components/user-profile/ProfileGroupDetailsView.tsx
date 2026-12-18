import {
    CreateLinkEvent,
    GetSessionDataManager,
    GroupConfirmMemberRemoveEvent,
    GroupDeleteComposer,
    GroupInformationParser,
    GroupRemoveMemberComposer
} from '@volt/renderer';
import { FC, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
    CatalogPageName,
    GetConfigurationValue,
    GetGroupManager,
    GetGroupMembers,
    GroupMembershipType,
    GroupType,
    LocalizeText,
    SendMessageComposer,
    TryJoinGroup,
    TryVisitRoom
} from '../../api';
import decorateIcon from '../../assets/images/user-profile/swf/group_decorate_icon.png';
import adminIcon from '../../assets/images/user-profile/swf/group_icon_big_admin.png';
import memberIcon from '../../assets/images/user-profile/swf/group_icon_big_member.png';
import ownerIcon from '../../assets/images/user-profile/swf/group_icon_big_owner.png';
import exclusiveType from '../../assets/images/user-profile/swf/grouptype_icon_1.png';
import privateType from '../../assets/images/user-profile/swf/grouptype_icon_2.png';
import regularType from '../../assets/images/user-profile/swf/grouptype_icon_5.png';
import { LayoutBadgeImageView } from '../../common';
import { useGroupMemberRemoval, useMessageEvent, useNotification } from '../../hooks';
import { useGroupsWindowStore } from '../../state';

interface ProfileGroupDetailsViewProps {
    groupInformation: GroupInformationParser;
    onLeaveGroup: () => void;
}

export const ProfileGroupDetailsView: FC<ProfileGroupDetailsViewProps> = ({ groupInformation: group, onLeaveGroup }) => {
    const { showConfirm } = useNotification();
    const { request: requestMemberRemoval, claimReply, isCurrentSession } = useGroupMemberRemoval();
    const [joinSent, setJoinSent] = useState(false);
    const shownGroupId = useRef(group.id);

    // Read by the confirmation callbacks; refreshed before any of them can run.
    useLayoutEffect(() => {
        shownGroupId.current = group.id;
    });

    // Every new group details enables the join button again.
    useEffect(() => setJoinSent(false), [group]);

    useMessageEvent<GroupConfirmMemberRemoveEvent>(GroupConfirmMemberRemoveEvent, (event) => {
        const parser = event.getParser();
        const removal = claimReply(parser.userId);

        if (!removal || removal.groupId !== shownGroupId.current) return;

        let isSent = false;

        showConfirm(
            LocalizeText(
                parser.furnitureCount > 0 ? 'group.leaveconfirm.desc' : 'group.leaveconfirm_nofurni.desc',
                ['amount'],
                [parser.furnitureCount.toString()]
            ),
            () => {
                if (isSent || removal.groupId !== shownGroupId.current || !isCurrentSession(removal)) return;

                isSent = true;
                SendMessageComposer(new GroupRemoveMemberComposer(removal.groupId, removal.userId));
                onLeaveGroup();
            },
            null,
            LocalizeText('generic.ok'),
            LocalizeText('generic.cancel'),
            LocalizeText('group.leaveconfirm.title')
        );
    });

    const deleteGroup = () => {
        const groupId = group.id;
        let isSent = false;

        showConfirm(
            LocalizeText('group.deleteconfirm.desc'),
            () => {
                if (isSent || groupId !== shownGroupId.current) return;

                isSent = true;
                SendMessageComposer(new GroupDeleteComposer(groupId));
            },
            null,
            LocalizeText('generic.ok'),
            LocalizeText('generic.cancel'),
            LocalizeText('group.deleteconfirm.title')
        );
    };

    const joinGroup = () => {
        setJoinSent(true);
        TryJoinGroup(group.id);
    };

    const status = group.membershipType;
    const canJoin = status === GroupMembershipType.NOT_MEMBER && (group.type === GroupType.REGULAR || group.type === 4);
    const canRequest = status === GroupMembershipType.NOT_MEMBER && group.type === GroupType.EXCLUSIVE;
    const canLeave = group.isGuild && !group.isOwner && status === GroupMembershipType.MEMBER;
    const canInvite = group.isGuild && (group.isOwner || group.isAdmin);
    const hasPending = group.pendingRequestsCount > 0;
    const canManage = group.isOwner && group.isGuild;
    const canDelete =
        group.isGuild && GetConfigurationValue<boolean>('group.deletion.enabled', true) && (group.isOwner || GetSessionDataManager().hasSecurity(5));
    const manageTop = hasPending ? 137 : 121;
    const roleIcon = !group.isGuild ? null : group.isOwner ? 'owner' : group.isAdmin ? 'admin' : status === GroupMembershipType.MEMBER ? 'member' : null;

    return (
        <div className="volt-profile-group-info">
            <div className="volt-profile-group-info__badge">
                <LayoutBadgeImageView badgeCode={group.badge} isGroup />
            </div>
            {group.type >= 0 && group.type <= 2 && (
                <img
                    className="volt-profile-group-info__type"
                    src={[regularType, exclusiveType, privateType][group.type]}
                    alt=""
                    title={LocalizeText(`group.edit.settings.type.${['regular', 'exclusive', 'private'][group.type]}.help`)}
                />
            )}
            {group.canMembersDecorate && (
                <img className="volt-profile-group-info__decorate" src={decorateIcon} alt="" title={LocalizeText('group.memberscandecorate')} />
            )}
            <p className={`volt-profile-group-info__name${group.canMembersDecorate ? ' has-decorate' : ''}`}>{group.title}</p>
            <p className="volt-profile-group-info__created">{LocalizeText('group.created', ['date', 'owner'], [group.createdAt, group.ownerName])}</p>
            <div className="volt-profile-group-info__description">
                <div>{group.description}</div>
            </div>
            <button type="button" className="volt-profile-group-info__members" onClick={() => GetGroupMembers(group.id, 0)}>
                {LocalizeText('group.membercount', ['totalMembers'], [group.membersCount.toString()])}
            </button>
            {hasPending && (
                <button type="button" className="volt-profile-group-info__pending-members" onClick={() => GetGroupMembers(group.id, 2)}>
                    {LocalizeText('group.pendingmembercount', ['amount'], [group.pendingRequestsCount.toString()])}
                </button>
            )}
            {group.roomId > -1 && (
                <button type="button" className="volt-profile-group-info__room" onClick={() => TryVisitRoom(group.roomId)}>
                    {LocalizeText('group.linktobase', ['room_name'], [group.roomName])}
                </button>
            )}
            <button
                type="button"
                className="volt-profile-group-info__furniture"
                onClick={() => CreateLinkEvent('catalog/open/' + CatalogPageName.GUILD_CUSTOM_FURNI)}
            >
                {LocalizeText('group.buyfurni')}
            </button>
            {canInvite && (
                <button
                    type="button"
                    className="volt-profile-group-info__invite"
                    onClick={() => useGroupsWindowStore.getState().openInviteFriends(group.id, group.title)}
                >
                    {LocalizeText('groups.invite_friends.title')}
                </button>
            )}
            {group.hasForum && (
                <button
                    type="button"
                    className="volt-profile-group-info__forum"
                    style={{ top: canInvite ? 157 : 139 }}
                    onClick={() => CreateLinkEvent('groupforum/' + group.id)}
                >
                    {LocalizeText('group.showforum')}
                </button>
            )}
            {canManage && (
                <button type="button" className="volt-profile-group-info__manage" style={{ top: manageTop }} onClick={() => GetGroupManager(group.id)}>
                    {LocalizeText('group.manage')}
                </button>
            )}
            {canDelete && (
                <button type="button" className="volt-profile-group-info__delete" style={{ top: canManage ? manageTop + 16 : 121 }} onClick={deleteGroup}>
                    {LocalizeText('group.delete')}
                </button>
            )}
            {roleIcon && (
                <img
                    className="volt-profile-group-info__role"
                    src={{ owner: ownerIcon, admin: adminIcon, member: memberIcon }[roleIcon]}
                    alt=""
                    title={LocalizeText('group.youare' + roleIcon)}
                />
            )}
            {status === GroupMembershipType.REQUEST_PENDING && (
                <span className="volt-profile-group-info__pending">{LocalizeText('group.membershippending')}</span>
            )}
            {!group.isGuild && status === GroupMembershipType.MEMBER && (
                <span className="volt-profile-group-info__member-text">{LocalizeText('group.youaremember')}</span>
            )}
            {canLeave && (
                <button
                    type="button"
                    className="volt-profile-group-info__button"
                    onClick={() => requestMemberRemoval(group.id, GetSessionDataManager().userId)}
                >
                    {LocalizeText('group.leave')}
                </button>
            )}
            {(canJoin || canRequest) && (
                <button type="button" disabled={joinSent} className={`volt-profile-group-info__button${canRequest ? ' is-request' : ''}`} onClick={joinGroup}>
                    {LocalizeText(canRequest ? 'group.requestmembership' : 'group.join')}
                </button>
            )}
        </div>
    );
};
