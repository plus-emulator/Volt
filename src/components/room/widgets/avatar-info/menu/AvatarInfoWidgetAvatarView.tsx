import {
    CreateLinkEvent,
    FlatControllerAddedEvent,
    FlatControllerRemovedEvent,
    GetRoomEngine,
    GetSessionDataManager,
    RoomControllerLevel,
    RoomObjectCategory,
    RoomObjectVariable,
    RoomUnitGiveHandItemComposer,
    SetRelationshipStatusComposer,
    TradingOpenComposer
} from '@volt/renderer';
import { FC, useEffect, useMemo, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import {
    AvatarInfoUser,
    DispatchUiEvent,
    GetConfigurationValue,
    GetOwnRoomObject,
    GetUserProfile,
    LocalizeText,
    MessengerFriend,
    ReportType,
    RoomWidgetUpdateChatInputContentEvent,
    SendMessageComposer
} from '../../../../../api';
import { Permission } from '../../../../../api/permissions';
import { Flex } from '../../../../../common';
import { useFriends, useHasPermission, useHelp, useIsUserBlocked, useIsUserIgnored, useMessageEvent, useRoom, useSessionInfo, useWiredTools } from '../../../../../hooks';
import { useGroupRoomInformationStore } from '../../../../groups/views/groupRoomInformationStore';
import { ContextMenuHeaderView } from '../../context-menu/ContextMenuHeaderView';
import { ContextMenuListItemView } from '../../context-menu/ContextMenuListItemView';
import { ContextMenuView } from '../../context-menu/ContextMenuView';
import { PluginMenuItemsView } from '../../../../../plugins/PluginSlots';

interface AvatarInfoWidgetAvatarViewProps {
    avatarInfo: AvatarInfoUser;
    onClose: () => void;
}

const MODE_NORMAL = 0;
const MODE_MODERATE = 1;
const MODE_MODERATE_BAN = 2;
const MODE_MODERATE_MUTE = 3;
const MODE_AMBASSADOR = 4;
const MODE_AMBASSADOR_MUTE = 5;
const MODE_RELATIONSHIP = 6;

export const AvatarInfoWidgetAvatarView: FC<AvatarInfoWidgetAvatarViewProps> = (props) => {
    const { avatarInfo = null, onClose = null } = props;
    const [mode, setMode] = useState(MODE_NORMAL);
    const { canRequestFriend = null } = useFriends();
    const { report = null } = useHelp();
    const { roomSession = null } = useRoom();
    // AIR AvatarMenuView: the pass hand item button is hidden while the room blocks hand item control.
    const isHandItemBlocked = GetRoomEngine().activeRoomHasHanditemControlBlocked;
    // AIR AvatarMenuView.as:111-123: the trade button shows only when trading is allowed, and its tooltip names the reason.
    const tradeTooltip =
        avatarInfo?.canTradeReason === AvatarInfoUser.TRADE_REASON_SHUTDOWN
            ? LocalizeText('infostand.button.trade.tooltip.shutdown')
            : avatarInfo?.canTradeReason === AvatarInfoUser.TRADE_REASON_NO_TRADING
              ? LocalizeText('infostand.button.trade.tooltip.tradingroom')
              : undefined;
    const { userRespectRemaining = 0, respectUser = null } = useSessionInfo();
    const { openInspectionForUser, showInspectButton } = useWiredTools();
    // Reactive: the menu auto-flips Ignore <-> Unignore if the state
    // changes while the popup is open. Direct snapshot hook call
    // scope here) so useSyncExternalStore installs against the real
    // React dispatcher.
    const isIgnored = useIsUserIgnored(avatarInfo.webID);
    const isBlocked = useIsUserBlocked(avatarInfo.webID);
    // Reactive controller level: starts from the cached value at popup
    // open time, then updates from FlatControllerAdded/Removed events
    // and from optimistic clicks so the Give/Remove Rights buttons flip
    // instantly without waiting for a server roundtrip.
    const [controllerLevel, setControllerLevel] = useState(avatarInfo.targetRoomControllerLevel);

    useMessageEvent<FlatControllerAddedEvent>(FlatControllerAddedEvent, (event) => {
        const parser = event.getParser();

        if (!parser || parser.data.userId !== avatarInfo.webID) return;

        setControllerLevel(RoomControllerLevel.GUEST);
    });

    useMessageEvent<FlatControllerRemovedEvent>(FlatControllerRemovedEvent, (event) => {
        const parser = event.getParser();

        if (!parser || parser.userId !== avatarInfo.webID) return;

        setControllerLevel(RoomControllerLevel.NONE);
    });

    const isShowGiveRights = useMemo(() => {
        return avatarInfo.amIOwner && controllerLevel < RoomControllerLevel.GUEST;
    }, [avatarInfo, controllerLevel]);

    const isShowRemoveRights = useMemo(() => {
        return avatarInfo.amIOwner && controllerLevel === RoomControllerLevel.GUEST;
    }, [avatarInfo, controllerLevel]);

    // AvatarInfoWidgetHandler.canInviteToGroup: the owner (role 1) and, when the group lets them, the admins (role 2) may invite users outside the group.
    const roomGroup = useGroupRoomInformationStore((state) => state.groupInformation);
    const ownUserData = roomSession?.isGuildRoom ? roomSession.userDataManager.getUserDataByIndex(roomSession.ownRoomIndex) : null;
    const targetUserData = ownUserData ? roomSession.userDataManager.getUserData(avatarInfo.webID) : null;
    const canInviteToGroup =
        !isBlocked &&
        !!targetUserData &&
        ownUserData.webID !== targetUserData.webID &&
        targetUserData.roomGroupRole === 0 &&
        (ownUserData.roomGroupRole === 1 || (ownUserData.roomGroupRole === 2 && !!roomGroup && !roomGroup.ownerOnlyInvitations));

    const moderateMenuHasContent =
        canInviteToGroup || avatarInfo.canBeKicked || avatarInfo.canBeBanned || avatarInfo.canBeMuted || isShowGiveRights || isShowRemoveRights;

    const canGiveHandItem = useMemo(() => {
        if (isHandItemBlocked) return false;

        let flag = false;

        const roomObject = GetOwnRoomObject();

        if (roomObject) {
            const carryId = roomObject.model.getValue<number>(RoomObjectVariable.FIGURE_CARRY_OBJECT);

            if (carryId > 0 && carryId < 999999) flag = true;
        }

        return flag;
    }, [isHandItemBlocked]);

    const processAction = (name: string) => {
        let hideMenu = true;

        if (name) {
            switch (name) {
                case 'moderate':
                    hideMenu = false;
                    setMode(MODE_MODERATE);
                    break;
                case 'ban':
                    hideMenu = false;
                    setMode(MODE_MODERATE_BAN);
                    break;
                case 'mute':
                    hideMenu = false;
                    setMode(MODE_MODERATE_MUTE);
                    break;
                case 'ambassador':
                    hideMenu = false;
                    setMode(MODE_AMBASSADOR);
                    break;
                case 'ambassador_mute':
                    hideMenu = false;
                    setMode(MODE_AMBASSADOR_MUTE);
                    break;
                case 'back_moderate':
                    hideMenu = false;
                    setMode(MODE_MODERATE);
                    break;
                case 'back_ambassador':
                    hideMenu = false;
                    setMode(MODE_AMBASSADOR);
                    break;
                case 'back':
                    hideMenu = false;
                    setMode(MODE_NORMAL);
                    break;
                case 'open_profile':
                    GetUserProfile(avatarInfo.webID);
                    break;
                case 'whisper':
                    DispatchUiEvent(new RoomWidgetUpdateChatInputContentEvent(RoomWidgetUpdateChatInputContentEvent.WHISPER, avatarInfo.name));
                    break;
                case 'friend':
                    CreateLinkEvent(`friends/request/${avatarInfo.webID}/${avatarInfo.name}`);
                    break;
                case 'relationship':
                    hideMenu = false;
                    setMode(MODE_RELATIONSHIP);
                    break;
                case 'respect': {
                    respectUser(avatarInfo.webID);

                    if (userRespectRemaining - 1 >= 1) hideMenu = false;
                    break;
                }
                case 'ignore':
                    GetSessionDataManager().ignoreUser(avatarInfo.webID);
                    break;
                case 'unignore':
                    GetSessionDataManager().unignoreUser(avatarInfo.webID);
                    break;
                case 'invite_to_group':
                    CreateLinkEvent(`groups/invite-room/${avatarInfo.webID}`);
                    break;
                case 'kick':
                    roomSession.sendKickMessage(avatarInfo.webID);
                    break;
                case 'ban_hour':
                    roomSession.sendBanMessage(avatarInfo.webID, 'RWUAM_BAN_USER_HOUR');
                    break;
                case 'ban_day':
                    roomSession.sendBanMessage(avatarInfo.webID, 'RWUAM_BAN_USER_DAY');
                    break;
                case 'perm_ban':
                    roomSession.sendBanMessage(avatarInfo.webID, 'RWUAM_BAN_USER_PERM');
                    break;
                case 'mute_2min':
                    roomSession.sendMuteMessage(avatarInfo.webID, 2);
                    break;
                case 'mute_5min':
                    roomSession.sendMuteMessage(avatarInfo.webID, 5);
                    break;
                case 'mute_10min':
                    roomSession.sendMuteMessage(avatarInfo.webID, 10);
                    break;
                case 'give_rights':
                    roomSession.sendGiveRightsMessage(avatarInfo.webID);
                    setControllerLevel(RoomControllerLevel.GUEST);
                    hideMenu = false;
                    setMode(MODE_MODERATE);
                    break;
                case 'remove_rights':
                    roomSession.sendTakeRightsMessage(avatarInfo.webID);
                    setControllerLevel(RoomControllerLevel.NONE);
                    hideMenu = false;
                    setMode(MODE_MODERATE);
                    break;
                case 'trade':
                    SendMessageComposer(new TradingOpenComposer(avatarInfo.roomIndex));
                    break;
                case 'report':
                    report(ReportType.BULLY, { reportedUserId: avatarInfo.webID });
                    break;
                case 'inspect':
                    openInspectionForUser(avatarInfo.roomIndex);
                    break;
                case 'pass_hand_item':
                    SendMessageComposer(new RoomUnitGiveHandItemComposer(avatarInfo.webID));
                    break;
                case 'ambassador_alert':
                    roomSession.sendAmbassadorAlertMessage(avatarInfo.webID);
                    break;
                case 'ambassador_kick':
                    roomSession.sendKickMessage(avatarInfo.webID);
                    break;
                case 'ambassador_mute_2min':
                    roomSession.sendMuteMessage(avatarInfo.webID, 2);
                    break;
                case 'ambassador_mute_10min':
                    roomSession.sendMuteMessage(avatarInfo.webID, 10);
                    break;
                case 'ambassador_mute_60min':
                    roomSession.sendMuteMessage(avatarInfo.webID, 60);
                    break;
                case 'ambassador_mute_18hour':
                    roomSession.sendMuteMessage(avatarInfo.webID, 1080);
                    break;
                case 'rship_heart':
                    SendMessageComposer(new SetRelationshipStatusComposer(avatarInfo.webID, MessengerFriend.RELATIONSHIP_HEART));
                    break;
                case 'rship_smile':
                    SendMessageComposer(new SetRelationshipStatusComposer(avatarInfo.webID, MessengerFriend.RELATIONSHIP_SMILE));
                    break;
                case 'rship_bobba':
                    SendMessageComposer(new SetRelationshipStatusComposer(avatarInfo.webID, MessengerFriend.RELATIONSHIP_BOBBA));
                    break;
                case 'rship_none':
                    SendMessageComposer(new SetRelationshipStatusComposer(avatarInfo.webID, MessengerFriend.RELATIONSHIP_NONE));
                    break;
            }
        }

        if (hideMenu) onClose();
    };

    useEffect(() => {
        setMode(MODE_NORMAL);
        setControllerLevel(avatarInfo.targetRoomControllerLevel);
    }, [avatarInfo]);

    return (
        <ContextMenuView
            category={RoomObjectCategory.UNIT}
            classNames={['volt-avatar-action-menu', 'volt-avatar-action-menu--classic', 'volt-avatar-action-menu--wide']}
            collapsable={true}
            freezePositionOnHover={true}
            maximumVerticalLeadRatio={0.05}
            repositionKey={mode}
            showCaretIcon={false}
            tallAvatarOffset={25}
            objectId={avatarInfo.roomIndex}
            userType={avatarInfo.userType}
            onClose={onClose}
        >
            <ContextMenuHeaderView className={`cursor-pointer${isBlocked ? ' italic' : ''}`} onClick={(event) => GetUserProfile(avatarInfo.webID)}>
                {isBlocked ? LocalizeText('infostand.blocked_user') : avatarInfo.name}
            </ContextMenuHeaderView>
            <div className="air-avatar-menu-buttons">
                {mode === MODE_NORMAL && (
                    <>
                        <PluginMenuItemsView info={avatarInfo} onClose={onClose} />
                        {isBlocked && (
                            <ContextMenuListItemView onClick={(event) => processAction('open_profile')}>
                                {LocalizeText('infostand.button.open_profile')}
                            </ContextMenuListItemView>
                        )}
                        {!isBlocked && canRequestFriend(avatarInfo.webID) && (
                            <ContextMenuListItemView onClick={(event) => processAction('friend')}>
                                {LocalizeText('infostand.button.friend')}
                            </ContextMenuListItemView>
                        )}
                        {((avatarInfo.canTrade && !isBlocked) || GetConfigurationValue<boolean>('talent.track.citizenship.enabled', false)) && (
                            <ContextMenuListItemView title={tradeTooltip} onClick={(event) => processAction('trade')}>
                                {LocalizeText('infostand.button.trade')}
                            </ContextMenuListItemView>
                        )}
                        {!isBlocked && (
                            <ContextMenuListItemView onClick={(event) => processAction('whisper')}>
                                {LocalizeText('infostand.button.whisper')}
                            </ContextMenuListItemView>
                        )}
                        {!isBlocked && userRespectRemaining > 0 && (
                            <ContextMenuListItemView onClick={(event) => processAction('respect')}>
                                {LocalizeText('infostand.button.respect', ['count'], [userRespectRemaining.toString()])}
                            </ContextMenuListItemView>
                        )}
                        {!isBlocked && !canRequestFriend(avatarInfo.webID) && (
                            <ContextMenuListItemView onClick={(event) => processAction('relationship')}>
                                {LocalizeText('infostand.link.relationship')}
                                <FaChevronRight className="right fa-icon" />
                            </ContextMenuListItemView>
                        )}
                        {!isBlocked && !isIgnored && (
                            <ContextMenuListItemView onClick={(event) => processAction('ignore')}>
                                {LocalizeText('infostand.button.ignore')}
                            </ContextMenuListItemView>
                        )}
                        {!isBlocked && isIgnored && (
                            <ContextMenuListItemView onClick={(event) => processAction('unignore')}>
                                {LocalizeText('infostand.button.unignore')}
                            </ContextMenuListItemView>
                        )}
                        {!isBlocked && (
                            <ContextMenuListItemView onClick={(event) => processAction('report')}>
                                {LocalizeText('infostand.button.report')}
                            </ContextMenuListItemView>
                        )}
                        {showInspectButton && <ContextMenuListItemView onClick={(event) => processAction('inspect')}>Inspect</ContextMenuListItemView>}
                        {moderateMenuHasContent && (
                            <ContextMenuListItemView onClick={(event) => processAction('moderate')}>
                                <FaChevronRight className="right fa-icon" />
                                {LocalizeText('infostand.link.moderate')}
                            </ContextMenuListItemView>
                        )}
                        {avatarInfo.isAmbassador && (
                            <ContextMenuListItemView onClick={(event) => processAction('ambassador')}>
                                <FaChevronRight className="right fa-icon" />
                                {LocalizeText('infostand.link.ambassador')}
                            </ContextMenuListItemView>
                        )}
                        {canGiveHandItem && (
                            <ContextMenuListItemView onClick={(event) => processAction('pass_hand_item')}>
                                {LocalizeText('avatar.widget.pass_hand_item')}
                            </ContextMenuListItemView>
                        )}
                    </>
                )}
                {mode === MODE_MODERATE && (
                    <>
                        {canInviteToGroup && (
                            <ContextMenuListItemView onClick={(event) => processAction('invite_to_group')}>
                                {LocalizeText('infostand.button.invite_to_group')}
                            </ContextMenuListItemView>
                        )}
                        {avatarInfo.canBeKicked && (
                            <ContextMenuListItemView onClick={(event) => processAction('kick')}>{LocalizeText('infostand.button.kick')}</ContextMenuListItemView>
                        )}
                        {avatarInfo.canBeMuted && (
                            <ContextMenuListItemView onClick={(event) => processAction('mute')}>
                                <FaChevronRight className="right fa-icon" />
                                {LocalizeText('infostand.button.mute')}
                            </ContextMenuListItemView>
                        )}
                        {avatarInfo.canBeBanned && (
                            <ContextMenuListItemView onClick={(event) => processAction('ban')}>
                                <FaChevronRight className="right fa-icon" />
                                {LocalizeText('infostand.button.ban')}
                            </ContextMenuListItemView>
                        )}
                        {isShowGiveRights && (
                            <ContextMenuListItemView onClick={(event) => processAction('give_rights')}>
                                {LocalizeText('infostand.button.giverights')}
                            </ContextMenuListItemView>
                        )}
                        {isShowRemoveRights && (
                            <ContextMenuListItemView onClick={(event) => processAction('remove_rights')}>
                                {LocalizeText('infostand.button.removerights')}
                            </ContextMenuListItemView>
                        )}
                        <ContextMenuListItemView onClick={(event) => processAction('back')}>
                            <FaChevronLeft className="left fa-icon" />
                            {LocalizeText('generic.back')}
                        </ContextMenuListItemView>
                    </>
                )}
                {mode === MODE_MODERATE_BAN && (
                    <>
                        <ContextMenuListItemView onClick={(event) => processAction('ban_hour')}>
                            {LocalizeText('infostand.button.ban_hour')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('ban_day')}>{LocalizeText('infostand.button.ban_day')}</ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('perm_ban')}>
                            {LocalizeText('infostand.button.perm_ban')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('back_moderate')}>
                            <FaChevronLeft className="left fa-icon" />
                            {LocalizeText('generic.back')}
                        </ContextMenuListItemView>
                    </>
                )}
                {mode === MODE_MODERATE_MUTE && (
                    <>
                        <ContextMenuListItemView onClick={(event) => processAction('mute_2min')}>
                            {LocalizeText('infostand.button.mute_2min')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('mute_5min')}>
                            {LocalizeText('infostand.button.mute_5min')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('mute_10min')}>
                            {LocalizeText('infostand.button.mute_10min')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('back_moderate')}>
                            <FaChevronLeft className="left fa-icon" />
                            {LocalizeText('generic.back')}
                        </ContextMenuListItemView>
                    </>
                )}
                {mode === MODE_AMBASSADOR && (
                    <>
                        <ContextMenuListItemView onClick={(event) => processAction('ambassador_alert')}>
                            {LocalizeText('infostand.button.alert')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('ambassador_kick')}>
                            {LocalizeText('infostand.button.kick')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('ambassador_mute')}>
                            {LocalizeText('infostand.button.mute')}
                            <FaChevronRight className="right fa-icon" />
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('back')}>
                            <FaChevronLeft className="left fa-icon" />
                            {LocalizeText('generic.back')}
                        </ContextMenuListItemView>
                    </>
                )}
                {mode === MODE_AMBASSADOR_MUTE && (
                    <>
                        <ContextMenuListItemView onClick={(event) => processAction('ambassador_mute_2min')}>
                            {LocalizeText('infostand.button.mute_2min')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('ambassador_mute_10min')}>
                            {LocalizeText('infostand.button.mute_10min')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('ambassador_mute_60min')}>
                            {LocalizeText('infostand.button.mute_60min')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('ambassador_mute_18hr')}>
                            {LocalizeText('infostand.button.mute_18hour')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('back_ambassador')}>
                            <FaChevronLeft className="left fa-icon" />
                            {LocalizeText('generic.back')}
                        </ContextMenuListItemView>
                    </>
                )}
                {mode === MODE_RELATIONSHIP && (
                    <>
                        <Flex className="air-avatar-menu-relationships">
                            <ContextMenuListItemView classNames={['air-avatar-menu-sign-cell']} onClick={(event) => processAction('rship_heart')}>
                                <div className="volt-friends-spritesheet icon-heart cursor-pointer" />
                            </ContextMenuListItemView>
                            <ContextMenuListItemView classNames={['air-avatar-menu-sign-cell']} onClick={(event) => processAction('rship_smile')}>
                                <div className="volt-friends-spritesheet icon-smile cursor-pointer" />
                            </ContextMenuListItemView>
                            <ContextMenuListItemView classNames={['air-avatar-menu-sign-cell']} onClick={(event) => processAction('rship_bobba')}>
                                <div className="volt-friends-spritesheet icon-bobba cursor-pointer" />
                            </ContextMenuListItemView>
                        </Flex>
                        <ContextMenuListItemView onClick={(event) => processAction('rship_none')}>
                            {LocalizeText('avatar.widget.clear_relationship')}
                        </ContextMenuListItemView>
                        <ContextMenuListItemView onClick={(event) => processAction('back')}>
                            <FaChevronLeft className="left fa-icon" />
                            {LocalizeText('generic.back')}
                        </ContextMenuListItemView>
                    </>
                )}
            </div>
        </ContextMenuView>
    );
};
