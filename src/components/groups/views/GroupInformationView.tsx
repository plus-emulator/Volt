import {
    CreateLinkEvent,
    GetExtendedProfileByNameMessageComposer,
    GetSessionDataManager,
    GroupConfirmMemberRemoveEvent,
    GroupDeleteComposer,
    GroupInformationParser,
    GroupRemoveMemberComposer,
    HabboGroupJoinFailedMessageEvent
} from '@volt/renderer';
import { CSSProperties, FC, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
    GetConfigurationValue,
    GetGroupManager,
    GetGroupMembers,
    GroupMembershipType,
    GroupType,
    LocalizeText,
    SendMessageComposer,
    TryJoinGroup,
    TryVisitRoom
} from '../../../api';
import forumIcon from '../../../assets/images/groups/forum_forum_small_icon.png';
import settingsIcon from '../../../assets/images/groups/group_groups_settings_icon.png';
import groupsSmallIcon from '../../../assets/images/groups/group_groups_small_icon.png';
import decorateIcon from '../../../assets/images/groups/native/group_decorate_icon.png';
import typeIconExclusive from '../../../assets/images/groups/native/grouptype_icon_1.png';
import typeIconPrivate from '../../../assets/images/groups/native/grouptype_icon_2.png';
import typeIconRegular from '../../../assets/images/groups/native/grouptype_icon_5.png';
import adminIcon from '../../../assets/images/groups/newnavigator_icon_group_admin.png';
import ownerIcon from '../../../assets/images/groups/newnavigator_icon_group_owner.png';
import { LayoutBadgeImageView } from '../../../common';
import { AirSkinButton, useAirButton } from '../../../common/air/AirSkinButton';
import { NativeFontStyle } from '../../../common/native-text/NativeFont';
import { NativeText } from '../../../common/native-text/NativeText';
import { useGroupMemberRemoval, useMessageEvent, useNotification } from '../../../hooks';
import { useGroupsWindowStore } from '../../../state';

const HEADER_SURFACE = 0x235061;
const BODY_SURFACE = 0xe9e9e1;
const CARD_SURFACE = 0xf5f5ef;

interface InfoTextProps {
    text: string;
    overrides?: Partial<NativeFontStyle>;
    background?: number;
    maxWidth?: number;
    className?: string;
    style?: CSSProperties;
    /** For text over a picture or a skin. */
    transparent?: boolean;
}

/** A layout text window (style 3, Ubuntu): auto sized, int(textHeight + 4) high, its 2px gutter included. */
const InfoText: FC<InfoTextProps> = ({ text, overrides, background = BODY_SURFACE, maxWidth, className, style, transparent = background === HEADER_SURFACE }) => (
    <NativeText
        truncateHeight
        background={background}
        className={className}
        maxWidth={maxWidth}
        overrides={overrides}
        style={style}
        text={text}
        textStyle="u_regular"
        transparent={transparent}
    />
);

const at = (left: number, top: number): CSSProperties => ({ position: 'absolute', left, top });

interface JoinButtonProps {
    icon: string;
    label: string;
    disabled: boolean;
    onClick?: () => void;
}

/** container_button style 7: the shiny button skin with an icon and a label centred in it. */
const JoinButton: FC<JoinButtonProps> = ({ icon, label, disabled, onClick }) => {
    const air = useAirButton<HTMLButtonElement>({ caption: label, height: 32, widthMin: 192, widthMax: 192 });

    return (
        <button
            ref={air.ref}
            className="air-skin-button volt-group-info__join"
            data-air-kind={air.kind}
            disabled={disabled}
            style={air.style}
            type="button"
            onClick={onClick}
        >
            <span className="volt-group-info__join-contents">
                <img alt="" draggable={false} src={icon} />
                <InfoText transparent background={0xf2f2f2} text={label} />
            </span>
        </button>
    );
};

interface CardProps {
    icon: string;
    title: string;
    detail: string;
    disabled?: boolean;
    onClick: () => void;
}

const Card: FC<CardProps> = ({ icon, title, detail, disabled = false, onClick }) => (
    <div className={`air-border-filled volt-group-info__card${disabled ? ' is-disabled' : ''}`} onClick={disabled ? undefined : onClick}>
        <img alt="" className="volt-group-info__card-icon" draggable={false} src={icon} />
        <InfoText background={CARD_SURFACE} style={at(40, 7)} overrides={{ size: 13, bold: true, color: 0x303b3f }} text={title} />
        <InfoText background={CARD_SURFACE} style={at(40, 25)} overrides={{ size: 11, color: 0x707973 }} text={detail} />
        <InfoText background={CARD_SURFACE} style={at(174, 14)} overrides={{ size: 18, color: 0x647b7e }} text={'›'} />
    </div>
);

const FooterLink: FC<{ text: string; onClick: () => void }> = ({ text, onClick }) => (
    <div className="volt-group-info__footer-link" onClick={onClick}>
        <InfoText overrides={{ color: 0x8d4343, underline: true }} text={text} />
    </div>
);

interface GroupInformationViewProps {
    groupInformation: GroupInformationParser;
    /** Called after the user confirmed leaving the shown group. */
    onLeft: () => void;
}

export const GroupInformationView: FC<GroupInformationViewProps> = ({ groupInformation, onLeft }) => {
    const { showConfirm = null } = useNotification();
    const [isJoinPending, setIsJoinPending] = useState(false);
    const shownGroupIdRef = useRef<number>(groupInformation.id);
    const confirmOpenRef = useRef<boolean>(false);
    const onLeftRef = useRef(onLeft);
    const { request: requestMemberRemoval, claimReply, isCurrentSession } = useGroupMemberRemoval();

    // The confirmation callbacks read these, so they always see the group on screen.
    useLayoutEffect(() => {
        shownGroupIdRef.current = groupInformation.id;
        onLeftRef.current = onLeft;
    });

    // A confirmation belongs to the group it was asked for: showing another group (or closing the window) retires it.
    useEffect(() => {
        confirmOpenRef.current = false;
    }, [groupInformation.id]);

    useEffect(
        () => () => {
            shownGroupIdRef.current = 0;
        },
        []
    );

    useEffect(() => setIsJoinPending(false), [groupInformation]);

    useMessageEvent<HabboGroupJoinFailedMessageEvent>(HabboGroupJoinFailedMessageEvent, () => setIsJoinPending(false));

    // The reply names no group (see useGroupMemberRemoval): it is shown only when this window owns the request for the group still on screen.
    useMessageEvent<GroupConfirmMemberRemoveEvent>(GroupConfirmMemberRemoveEvent, (event) => {
        const parser = event.getParser();
        const removal = claimReply(parser.userId);

        if (!removal || removal.groupId !== shownGroupIdRef.current) return;

        let isSent = false;

        confirmOpenRef.current = true;
        showConfirm(
            LocalizeText(
                parser.furnitureCount > 0 ? 'group.leaveconfirm.desc' : 'group.leaveconfirm_nofurni.desc',
                ['amount'],
                [parser.furnitureCount.toString()]
            ),
            () => {
                confirmOpenRef.current = false;

                if (isSent || removal.groupId !== shownGroupIdRef.current || !isCurrentSession(removal)) return;

                isSent = true;
                SendMessageComposer(new GroupRemoveMemberComposer(removal.groupId, removal.userId));
                onLeftRef.current();
            },
            () => {
                confirmOpenRef.current = false;
            },
            LocalizeText('generic.ok'),
            LocalizeText('generic.cancel'),
            LocalizeText('group.leaveconfirm.title')
        );
    });

    const group = groupInformation;
    const isNotMember = group.membershipType === GroupMembershipType.NOT_MEMBER;
    const isMember = group.membershipType === GroupMembershipType.MEMBER;
    const canJoin = isNotMember && (group.type === GroupType.REGULAR || group.type === 4);
    const canRequest = isNotMember && group.type === GroupType.EXCLUSIVE;
    const isClosed = isNotMember && group.type === GroupType.PRIVATE;
    const canLeave = group.isGuild && !group.isOwner && isMember;
    const canDelete =
        group.isGuild && GetConfigurationValue<boolean>('group.deletion.enabled', true) && (group.isOwner || GetSessionDataManager().hasSecurity(5));

    const join = () => {
        setIsJoinPending(true);
        TryJoinGroup(group.id);
    };

    const leave = () => {
        if (confirmOpenRef.current) return;

        requestMemberRemoval(group.id, GetSessionDataManager().userId);
    };

    const deleteGroup = () => {
        const groupId = group.id;
        let isSent = false;

        showConfirm(
            LocalizeText('group.deleteconfirm.desc'),
            () => {
                if (isSent || groupId !== shownGroupIdRef.current) return;

                isSent = true;
                SendMessageComposer(new GroupDeleteComposer(groupId));
            },
            null,
            null,
            null,
            LocalizeText('group.deleteconfirm.title')
        );
    };

    let role = 'groups.detail.not_member';

    if (group.isOwner) role = 'groups.detail.role.owner';
    else if (group.isAdmin) role = 'groups.detail.role.admin';
    else if (isMember) role = 'groups.detail.role.member';
    else if (group.membershipType === GroupMembershipType.REQUEST_PENDING) role = 'group.membershippending';

    let joinButton: ReactNode = null;

    if (canJoin) joinButton = <JoinButton disabled={isJoinPending} icon={typeIconRegular} label={LocalizeText('group.join')} onClick={join} />;
    else if (canRequest)
        joinButton = <JoinButton disabled={isJoinPending} icon={typeIconExclusive} label={LocalizeText('groups.detail.request')} onClick={join} />;
    else if (isClosed) joinButton = <JoinButton disabled icon={typeIconPrivate} label={LocalizeText('groups.detail.closed')} />;

    return (
        <>
            <div className="volt-group-info__header">
                <div className="volt-group-info__pattern" />
                {group.isGuild && group.isOwner && (
                    <div className="volt-group-info__manage" title={LocalizeText('group.manage')} onClick={() => GetGroupManager(group.id)}>
                        <img alt="" draggable={false} src={settingsIcon} />
                    </div>
                )}
                <div className="volt-group-info__badge">
                    <LayoutBadgeImageView badgeCode={group.badge} isGroup={true} scale={2} />
                </div>
                <div className="volt-group-info__heading">
                    <InfoText background={HEADER_SURFACE} maxWidth={280} overrides={{ size: 20, bold: true, color: 0xffffff }} text={group.title} />
                    <div className="volt-group-info__type-row">
                        <InfoText background={HEADER_SURFACE} overrides={{ color: 0xc3d8df }} text={LocalizeText(`groups.detail.type.${group.type}`)} />
                        {group.canMembersDecorate && <img alt="" draggable={false} src={decorateIcon} title={LocalizeText('group.memberscandecorate')} />}
                    </div>
                    <div className="volt-group-info__created-row">
                        <InfoText
                            background={HEADER_SURFACE}
                            overrides={{ size: 11, color: 0xc3d8df }}
                            text={LocalizeText('groups.detail.created', ['date'], [group.createdAt])}
                        />
                        {group.ownerName?.length > 0 && (
                            <div
                                className="volt-group-info__owner"
                                title={group.ownerName}
                                onClick={() => SendMessageComposer(new GetExtendedProfileByNameMessageComposer(group.ownerName))}
                            >
                                <InfoText background={HEADER_SURFACE} overrides={{ size: 11, color: 0xc3d8df, underline: true }} text={group.ownerName} />
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="volt-group-info__body">
                {group.description?.length > 0 && <InfoText maxWidth={396} overrides={{ size: 13, color: 0x303b3f }} text={group.description} />}
                <div className="volt-group-info__actions">
                    {group.roomId > -1 && (
                        <AirSkinButton
                            caption={LocalizeText('groups.detail.homeroom')}
                            className="volt-group-info__homeroom"
                            height={32}
                            kind="green"
                            skinColor={0xff478c27}
                            textStyle="button_shiny_regular_white"
                            widthMax={191}
                            widthMin={191}
                            onClick={() => TryVisitRoom(group.roomId)}
                        />
                    )}
                    {group.isGuild && (group.isOwner || group.isAdmin) && (
                        <AirSkinButton
                            caption={LocalizeText('groups.invite_friends.title')}
                            className="volt-group-info__invite"
                            height={32}
                            kind="shiny"
                            textStyle="button_shiny_regular"
                            widthMax={191}
                            widthMin={191}
                            onClick={() => useGroupsWindowStore.getState().openInviteFriends(group.id, group.title)}
                        />
                    )}
                    {joinButton}
                </div>
                <div className="volt-group-info__overview">
                    <div className="volt-group-info__cards">
                        <Card
                            detail={LocalizeText('groups.members', ['count'], [group.membersCount.toString()])}
                            icon={groupsSmallIcon}
                            title={LocalizeText('groups.detail.members')}
                            onClick={() => GetGroupMembers(group.id, 0)}
                        />
                        <Card
                            detail={LocalizeText('groups.detail.discussions')}
                            disabled={!group.hasForum}
                            icon={forumIcon}
                            title={LocalizeText('groups.detail.forum')}
                            onClick={() => CreateLinkEvent('groupforum/' + group.id)}
                        />
                    </div>
                    {group.pendingRequestsCount > 0 && (
                        <div className="volt-group-info__pending" onClick={() => GetGroupMembers(group.id, 2)}>
                            <InfoText
                                style={at(0, 2)}
                                maxWidth={360}
                                overrides={{ bold: true, color: 0x397a91 }}
                                text={LocalizeText('groups.detail.pending', ['count'], [group.pendingRequestsCount.toString()])}
                            />
                            <InfoText style={at(379, 0)} overrides={{ size: 18, color: 0x397a91 }} text={'›'} />
                        </div>
                    )}
                    <div className="volt-group-info__footer">
                        <img
                            alt=""
                            className="volt-group-info__role-icon"
                            draggable={false}
                            src={group.isOwner ? ownerIcon : group.isAdmin ? adminIcon : groupsSmallIcon}
                        />
                        <InfoText style={at(24, 16)} overrides={{ color: 0x67756c }} text={LocalizeText(role)} />
                        <div className="volt-group-info__footer-actions">
                            {canLeave && <FooterLink text={LocalizeText('group.leave')} onClick={leave} />}
                            {canDelete && <FooterLink text={LocalizeText('group.delete')} onClick={deleteGroup} />}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};
