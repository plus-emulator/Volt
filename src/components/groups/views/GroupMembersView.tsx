import {
    AddLinkEventTracker,
    AuthenticatedEvent,
    CancelGroupInvitationComposer,
    GetSessionDataManager,
    GroupAdminGiveComposer,
    GroupAdminTakeComposer,
    GroupConfirmMemberRemoveEvent,
    GroupInvitationActionResultEvent,
    GroupMemberParser,
    GroupMembersComposer,
    GroupMembersEvent,
    GroupMembershipAcceptComposer,
    GroupMembershipDeclineComposer,
    GroupMembershipRequestedMessageEvent,
    GroupMembersParser,
    GroupMembersRefreshEvent,
    GroupMemberUpdateEvent,
    GroupRank,
    GroupRemoveMemberComposer,
    GuildMemberMgmtFailedMessageEvent,
    ILinkEventTracker,
    RemoveLinkEventTracker
} from '@volt/renderer';
import { FC, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { GetUserProfile, LocalizeText, SendMessageComposer } from '../../../api';
import previousIcon from '../../../assets/images/avatar-menu/air/arrow-left.png';
import nextIcon from '../../../assets/images/avatar-menu/air/arrow-right.png';
import habboIcons from '../../../assets/images/catalog/air/habbo-icons.png';
import adminOnIcon from '../../../assets/images/groups/members/icon_admin_off.png';
import adminOffIcon from '../../../assets/images/groups/members/icon_admin_over.png';
import closeIcon from '../../../assets/images/groups/members/icon_close_off.png';
import closeOverIcon from '../../../assets/images/groups/members/icon_close_over.png';
import ownerIcon from '../../../assets/images/groups/members/icon_owner.png';
import { LayoutAvatarImageView, LayoutBadgeImageView, VoltCardHeaderView, VoltCardView } from '../../../common';
import { HabboDropMenuView } from '../../../common/dropmenu/HabboDropMenuView';
import { useGroupMemberRemoval, useMessageEvent, useNotification } from '../../../hooks';
import { GroupAlert, GroupNativeAlertView } from './GroupNativeAlertView';
import { flatText, GroupInput, GroupText, GroupWindowTitle } from './GroupNativeLayout';

const SEARCH_DELAY_MS = 1000;
const SEARCH_MIN_GAP_MS = 500;
const SEARCH_TYPE_INVITED = 4;

// AIR's loading icon: icon styles 23 to 26 of habbo_icons_png, one frame every 160 ms.
const SEARCHING_FRAME_X = [181, 197, 213, 229];
const SEARCHING_FRAME_MS = 160;

const GroupMembersSearchingIcon: FC<{}> = () => {
    const [frame, setFrame] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => setFrame((value) => (value + 1) % SEARCHING_FRAME_X.length), SEARCHING_FRAME_MS);

        return () => clearInterval(timer);
    }, []);

    return (
        <span
            aria-hidden="true"
            className="volt-group-members__searching"
            style={{ backgroundImage: `url(${habboIcons})`, backgroundPosition: `-${SEARCHING_FRAME_X[frame]}px 0` }}
        />
    );
};

interface MembersPage {
    data: GroupMembersParser;
    members: GroupMemberParser[];
    totalEntries: number;
}

const lastPageIndex = (page: MembersPage) => Math.ceil(page.totalEntries / page.data.pageSize) - 1;
const limitPageIndex = (page: MembersPage, pageIndex: number) => Math.max(0, Math.min(pageIndex, lastPageIndex(page)));

export const GroupMembersView: FC<{}> = () => {
    const [groupId, setGroupId] = useState<number>(0);
    const [page, setPage] = useState<MembersPage>(null);
    const [searchType, setSearchType] = useState<number>(0);
    const [searchInput, setSearchInput] = useState<string>('');
    const [pageInput, setPageInput] = useState<string | null>(null);
    const [searching, setSearching] = useState(false);
    const [hoveredActionId, setHoveredActionId] = useState<number>(-1);
    const [pendingCancels, setPendingCancels] = useState<ReadonlySet<number>>(new Set());
    const [alert, setAlert] = useState<GroupAlert>(null);
    const searchTimer = useRef<ReturnType<typeof setTimeout>>(null);
    const invitationRefresh = useRef(false);
    const lastSearchAt = useRef(0);
    const pendingRemoval = useRef<{ groupId: number; userId: number; name: string }>(null);
    const { showConfirm = null } = useNotification();
    const { request: requestMemberRemoval, claimReply, isCurrentSession } = useGroupMemberRemoval();
    // Until the answer for another group comes, the window shows the group it showed before.
    const isOpen = groupId > 0 && !!page;

    // Read by the search timer and the removal confirmation; refreshed before either can run.
    const current = useRef({ groupId, page, searchType, searchInput, isOpen });
    useLayoutEffect(() => {
        current.current = { groupId, page, searchType, searchInput, isOpen };
    });

    const stopSearchTimer = useCallback(() => {
        clearTimeout(searchTimer.current);
        searchTimer.current = null;
    }, []);

    const doSearch = (pageIndex: number, type: number = current.current.searchType) => {
        const shown = current.current.page;
        const now = Date.now();

        if (!shown || lastSearchAt.current > now - SEARCH_MIN_GAP_MS) return;

        lastSearchAt.current = now;
        stopSearchTimer();
        setSearching(true);
        SendMessageComposer(new GroupMembersComposer(shown.data.groupId, pageIndex, current.current.searchInput, type));
    };

    const startSearchTimer = () => {
        stopSearchTimer();
        searchTimer.current = setTimeout(() => {
            searchTimer.current = null;

            const { page: shown, isOpen: visible } = current.current;

            if (visible) doSearch(invitationRefresh.current ? limitPageIndex(shown, shown.data.pageIndex) : 0);

            invitationRefresh.current = false;
        }, SEARCH_DELAY_MS);
    };

    const queueInvitationRefresh = () => {
        if (searchTimer.current !== null && !invitationRefresh.current) return;

        invitationRefresh.current = true;
        startSearchTimer();
    };

    const typeSearch = (value: string) => {
        setSearchInput(value);
        invitationRefresh.current = false;
        startSearchTimer();
        setSearching(true);
    };

    const close = () => {
        stopSearchTimer();
        setGroupId(0);
    };

    const runAction = (member: GroupMemberParser) => {
        if (member.rank === GroupRank.OWNER) return;

        if (member.rank === GroupRank.ADMIN) SendMessageComposer(new GroupAdminTakeComposer(page.data.groupId, member.id));
        else if (member.rank === GroupRank.MEMBER) SendMessageComposer(new GroupAdminGiveComposer(page.data.groupId, member.id));
        else SendMessageComposer(new GroupMembershipAcceptComposer(page.data.groupId, member.id));
    };

    const remove = (member: GroupMemberParser) => {
        if (member.rank === GroupRank.OWNER) return;

        if (member.rank === GroupRank.INVITED) {
            if (pendingCancels.has(member.invitationId)) return;

            setPendingCancels((ids) => new Set(ids).add(member.invitationId));
            SendMessageComposer(new CancelGroupInvitationComposer(page.data.groupId, member.invitationId));

            return;
        }

        if (member.rank === GroupRank.REQUESTED) {
            SendMessageComposer(new GroupMembershipDeclineComposer(page.data.groupId, member.id));

            return;
        }

        // One outstanding GroupConfirmRemoveMember for all group windows; when another is still unresolved nothing is sent.
        if (requestMemberRemoval(page.data.groupId, member.id)) pendingRemoval.current = { groupId: page.data.groupId, userId: member.id, name: member.name };
    };

    useMessageEvent<GroupMembersEvent>(GroupMembersEvent, (event) => {
        const parser = event.getParser();

        if (parser.groupId !== groupId) return;

        const requeue =
            invitationRefresh.current && page?.data.groupId === parser.groupId && parser.level === SEARCH_TYPE_INVITED && page.data.query === parser.query;

        invitationRefresh.current = false;
        setPage({ data: parser, members: [...parser.result], totalEntries: parser.totalMembersCount });
        setHoveredActionId(-1);
        setSearchType(parser.level);
        setSearchInput(parser.query);
        setPageInput(null);
        stopSearchTimer();
        setSearching(false);

        if (requeue) queueInvitationRefresh();
    });

    useMessageEvent<GroupMemberUpdateEvent>(GroupMemberUpdateEvent, (event) => {
        const parser = event.getParser();

        if (!page || page.data.level === SEARCH_TYPE_INVITED || page.data.groupId !== parser.groupId) return;

        const index = page.members.findIndex((member) => member.id === parser.member.id);
        const members = [...page.members];

        if (index >= 0) members[index] = parser.member;
        else members.push(parser.member);

        setPage({ ...page, members });
        setHoveredActionId(-1);
    });

    const refreshShownGroup = (eventGroupId: number) => {
        if (isOpen && page.data.level !== SEARCH_TYPE_INVITED && page.data.groupId === eventGroupId) doSearch(page.data.pageIndex);
    };

    useMessageEvent<GroupMembersRefreshEvent>(GroupMembersRefreshEvent, (event) => refreshShownGroup(event.getParser().groupId));

    useMessageEvent<GroupMembershipRequestedMessageEvent>(GroupMembershipRequestedMessageEvent, (event) => refreshShownGroup(event.getParser().groupId));

    useMessageEvent<GuildMemberMgmtFailedMessageEvent>(GuildMemberMgmtFailedMessageEvent, (event) => {
        const parser = event.getParser();

        setAlert({ title: LocalizeText('group.membermgmt.fail.title'), message: LocalizeText(`group.membermgmt.fail.${parser.reason}`) });

        if (isOpen && page.data.groupId === parser.guildId) doSearch(page.data.pageIndex);
    });

    useMessageEvent<GroupInvitationActionResultEvent>(GroupInvitationActionResultEvent, (event) => {
        const parser = event.getParser();

        if (parser.action === 3) return;

        if (pendingCancels.has(parser.invitationId)) {
            setPendingCancels((ids) => {
                const next = new Set(ids);

                next.delete(parser.invitationId);

                return next;
            });
        }

        if (parser.keepInvitation || parser.action !== 2) return;
        if (!isOpen || page.data.groupId !== parser.groupId || page.data.level !== SEARCH_TYPE_INVITED) return;

        const index = page.members.findIndex((member) => member.rank === GroupRank.INVITED && member.invitationId === parser.invitationId);

        if (index >= 0) {
            const totalEntries = Math.max(0, page.totalEntries - 1);
            const totalPages = Math.max(1, Math.ceil(totalEntries / page.data.pageSize));

            setPage({ ...page, members: page.members.filter((_, memberIndex) => memberIndex !== index), totalEntries });

            // Nothing moves up from a later page.
            if (page.data.pageIndex < totalPages && (page.data.pageIndex + 1) * page.data.pageSize > totalEntries) return;
        }

        queueInvitationRefresh();
    });

    useMessageEvent<GroupConfirmMemberRemoveEvent>(GroupConfirmMemberRemoveEvent, (event) => {
        const parser = event.getParser();
        const owned = claimReply(parser.userId);
        const removal = pendingRemoval.current;

        if (!owned || !removal || removal.groupId !== owned.groupId || removal.userId !== owned.userId) return;

        pendingRemoval.current = null;

        let isSent = false;

        showConfirm(
            LocalizeText(
                parser.furnitureCount > 0 ? 'group.kickconfirm.desc' : 'group.kickconfirm_nofurni.desc',
                ['user', 'amount'],
                [removal.name, parser.furnitureCount.toString()]
            ),
            () => {
                // Not valid once this window shows another group or another user signed in.
                if (isSent || (current.current.isOpen && removal.groupId !== current.current.groupId) || !isCurrentSession(owned)) return;

                isSent = true;
                SendMessageComposer(new GroupRemoveMemberComposer(removal.groupId, removal.userId));
            },
            null,
            LocalizeText('generic.ok'),
            LocalizeText('generic.cancel'),
            LocalizeText('group.kickconfirm.title')
        );
    });

    useMessageEvent<AuthenticatedEvent>(AuthenticatedEvent, () => {
        invitationRefresh.current = false;
        setPendingCancels(new Set());

        if (page?.data.level === SEARCH_TYPE_INVITED) close();
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                const requestedGroupId = parseInt(parts[1]) || 0;
                const requestedType = parseInt(parts[2]) || 0;

                if (requestedGroupId <= 0) return;

                stopSearchTimer();

                if (current.current.isOpen && current.current.groupId === requestedGroupId) {
                    setGroupId(0);

                    return;
                }

                pendingRemoval.current = null;
                invitationRefresh.current = false;
                setSearchInput('');

                if (!current.current.isOpen) setPage(null);

                setGroupId(requestedGroupId);
                SendMessageComposer(new GroupMembersComposer(requestedGroupId, 0, '', requestedType));
            },
            eventUrlPrefix: 'group-members/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, [stopSearchTimer]);

    useEffect(() => stopSearchTimer, [stopSearchTimer]);

    const alertView = alert && <GroupNativeAlertView alert={alert} onClose={() => setAlert(null)} />;

    if (!isOpen) return alertView;

    const { data, members, totalEntries } = page;
    const manage = data.admin;
    const sessionUserId = GetSessionDataManager().userId;
    const searchTypes = manage ? [0, 1, 2, SEARCH_TYPE_INVITED] : [0, 1];
    const searchTypeLabels: Record<number, string> = {
        0: 'group.members.search.all',
        1: 'group.members.search.admins',
        2: 'group.members.search.pending',
        [SEARCH_TYPE_INVITED]: 'group.members.search.invited'
    };
    const totalPages = Math.max(1, Math.ceil(totalEntries / data.pageSize));
    const submitPage = () => {
        if (pageInput === null) return;

        const pageNumber = limitPageIndex(page, Number(pageInput) - 1) + 1;

        setPageInput(String(pageNumber));
        doSearch(pageNumber - 1);
    };
    const [pageTextStart, pageTextEnd] = LocalizeText(
        'group.members.pageinfo',
        ['amount', 'totalPages'],
        [totalEntries.toString(), totalPages.toString()]
    ).split('%page%');
    const title = LocalizeText('group.members.title', ['groupName'], [data.groupTitle]);

    return (
        <>
            <VoltCardView activation={data} aria-label={title} className="volt-group-members" frameStyle={3} isResizable={false} role="dialog" uniqueKey="group-members">
                <VoltCardHeaderView headerText="" onCloseClick={close} />
                <GroupWindowTitle title={title} width={352} />
                <div className="volt-group-members__badge" style={{ left: 27, top: 55 }}>
                    <LayoutBadgeImageView badgeCode={data.badge} isGroup={true} />
                </div>
                <GroupInput
                    height={25}
                    infoText={LocalizeText('group.members.searchinfo')}
                    label={LocalizeText('group.members.searchinfo')}
                    maxLength={32}
                    value={searchInput}
                    width={214}
                    x={88}
                    y={47}
                    onChange={typeSearch}
                />
                {searching && <GroupMembersSearchingIcon />}
                <HabboDropMenuView
                    label={LocalizeText('group.members.search.all')}
                    nativeCaption
                    options={searchTypes.map((type) => ({ value: type, label: LocalizeText(searchTypeLabels[type]) }))}
                    skinStyle={3}
                    style={{ position: 'absolute', left: 88, top: 81, width: 243, height: 25 }}
                    value={searchTypes.includes(searchType) ? searchType : 0}
                    onSelect={(type) => {
                        setSearchType(type);
                        doSearch(0, type);
                    }}
                />
                <div className="volt-group-members__list">
                    {members.map((member, index) => {
                        const isSelf = member.id === sessionUserId;
                        const isOwnerEntry = member.rank === GroupRank.OWNER;
                        const isAdmin = member.rank === GroupRank.ADMIN;
                        const isMember = isOwnerEntry || isAdmin || member.rank === GroupRank.MEMBER;
                        const isInvited = member.rank === GroupRank.INVITED;
                        const isBlocked = member.rank === GroupRank.BLOCKED;
                        const showAction = !isInvited && !isSelf && manage;
                        const showRemove = !isOwnerEntry && !isSelf && manage && !isBlocked;
                        const isHovered = hoveredActionId === member.id && !isOwnerEntry;
                        // Hovering the action link previews the admin state the click gives.
                        const adminShown = isHovered ? !isAdmin : isAdmin;
                        const actionKey = isBlocked
                            ? 'group.members.unblock'
                            : isOwnerEntry
                              ? 'group.members.owner'
                              : isAdmin
                                ? 'group.members.removerights'
                                : isMember
                                  ? 'group.members.giverights'
                                  : 'group.members.accept';
                        const removeKey = isInvited ? 'groups.invitation.cancel' : isMember ? 'group.members.kick' : 'group.members.reject';
                        const isCancelPending = isInvited && pendingCancels.has(member.invitationId);

                        return (
                            <div key={member.id} className="volt-group-members__entry" style={{ left: (index % 2) * 169, top: Math.floor(index / 2) * 40 }}>
                                <div
                                    className="volt-group-members__entry-bg"
                                    title={LocalizeText('group.members.showinfo')}
                                    onClick={() => GetUserProfile(member.id)}
                                />
                                <div className="volt-group-members__head">
                                    <LayoutAvatarImageView direction={2} figure={member.figure} headOnly nativeCroppedHead />
                                </div>
                                <GroupText
                                    background={0xffffff}
                                    className="is-static"
                                    overrides={flatText(11)}
                                    text={member.name}
                                    textStyle="u_bold"
                                    x={33}
                                    y={1}
                                />
                                {!isInvited && (isAdmin || manage) && isMember && (
                                    <img
                                        alt=""
                                        className="volt-group-members__icon"
                                        draggable={false}
                                        src={adminShown ? adminOnIcon : adminOffIcon}
                                        style={{ left: 33, top: 15 }}
                                    />
                                )}
                                {isOwnerEntry && (
                                    <img alt="" className="volt-group-members__icon" draggable={false} src={ownerIcon} style={{ left: 34, top: 15 }} />
                                )}
                                {showAction && (
                                    <div
                                        className="volt-group-members__action"
                                        style={{ left: 51, top: 14 }}
                                        onClick={() => runAction(member)}
                                        onMouseEnter={() => setHoveredActionId(member.id)}
                                        onMouseLeave={() => setHoveredActionId(-1)}
                                    >
                                        <GroupText
                                            background={0xffffff}
                                            className="is-static"
                                            overrides={flatText(11, { color: isHovered ? 0x2aa1fc : 0x6f6e65, underline: !isOwnerEntry && !isBlocked })}
                                            text={LocalizeText(actionKey)}
                                            x={0}
                                            y={0}
                                        />
                                    </div>
                                )}
                                {!showAction && !!member.joinedAt && (
                                    <GroupText
                                        background={0xffffff}
                                        className="is-static"
                                        overrides={{ color: 0x666666, italic: true }}
                                        text={LocalizeText(isInvited ? 'groups.invitation.since' : 'group.members.since', ['date'], [member.joinedAt])}
                                        textStyle="u_small"
                                        x={50}
                                        y={15}
                                    />
                                )}
                                {showRemove && (
                                    <div
                                        aria-disabled={isCancelPending}
                                        className={`volt-group-members__remove${isCancelPending ? ' is-disabled' : ''}`}
                                        style={{ left: 146, top: 1 }}
                                        title={LocalizeText(removeKey)}
                                        onClick={() => remove(member)}
                                    >
                                        <img alt="" draggable={false} src={closeOverIcon} />
                                        <img alt="" className="volt-group-members__remove-off" draggable={false} src={closeIcon} />
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
                {data.pageIndex !== limitPageIndex(page, data.pageIndex - 1) && (
                    <button
                        aria-label={LocalizeText('generic.previous')}
                        className="volt-group-native__button volt-group-members__pager"
                        style={{ left: 10, top: 396 }}
                        type="button"
                        onClick={() => doSearch(limitPageIndex(page, data.pageIndex - 1))}
                    >
                        <img alt="" draggable={false} src={previousIcon} style={{ left: 16, top: 2 }} />
                    </button>
                )}
                {data.pageIndex !== limitPageIndex(page, data.pageIndex + 1) && (
                    <button
                        aria-label={LocalizeText('generic.next')}
                        className="volt-group-native__button volt-group-members__pager"
                        style={{ left: 293, top: 396 }}
                        type="button"
                        onClick={() => doSearch(limitPageIndex(page, data.pageIndex + 1))}
                    >
                        <img alt="" draggable={false} src={nextIcon} style={{ left: 19, top: 2 }} />
                    </button>
                )}
                <div className="volt-group-members__pages">
                    <GroupText className="is-static" text={pageTextStart ?? ''} x={0} y={0} />
                    <input
                        aria-label={LocalizeText('group.members.pageinfo')}
                        className="volt-group-members__page-input"
                        inputMode="numeric"
                        value={pageInput ?? String(data.pageIndex + 1)}
                        onChange={(event) => setPageInput(event.target.value.replace(/[^0-9]/g, ''))}
                        onBlur={submitPage}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') submitPage();
                        }}
                    />
                    <GroupText className="is-static" text={pageTextEnd ?? ''} x={0} y={0} />
                </div>
            </VoltCardView>
            {alertView}
        </>
    );
};
