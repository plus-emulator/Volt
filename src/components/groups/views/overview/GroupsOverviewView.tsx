import {
    GetGroupListComposer,
    GetSessionDataManager,
    GroupDetailsChangedMessageEvent,
    GroupInvitationActionResultEvent,
    GroupInvitationChangedEvent,
    GroupListEntry,
    GroupListResultEvent,
    GroupMembersRefreshEvent,
    GroupMemberUpdateEvent,
    GroupSummary,
    GuildMembershipsMessageEvent,
    HabboGroupDeactivatedMessageEvent,
    RejectAllGroupInvitationsComposer
} from '@volt/renderer';
import { FC, useEffect, useReducer, useRef, useState } from 'react';
import { CreateLinkEvent, HasHabboClub, LocalizeText, NotificationBubbleType, SendMessageComposer } from '../../../../api';
import headerPattern from '../../../../assets/images/groups/group_groups_header_pattern.png';
import invitesIcon from '../../../../assets/images/groups/group_groups_invites_icon.png';
import newIcon from '../../../../assets/images/groups/group_groups_new_icon.png';
import settingsIcon from '../../../../assets/images/groups/group_groups_settings_icon.png';
import smallIcon from '../../../../assets/images/groups/group_groups_small_icon.png';
import trendingIcon from '../../../../assets/images/groups/group_groups_trending_icon.png';
import adminIcon from '../../../../assets/images/groups/newnavigator_icon_group_admin.png';
import ownerIcon from '../../../../assets/images/groups/newnavigator_icon_group_owner.png';
import createIcon from '../../../../assets/images/groups/wired_add.png';
import { VoltCardHeaderView, VoltCardView } from '../../../../common';
import '../../../../common/air/AirWindow.css';
import { AirSkinButton } from '../../../../common/air/AirSkinButton';
import { HabboDropMenuView } from '../../../../common/dropmenu/HabboDropMenuView';
import { SubpixelText } from '../../../../common/native-text/SubpixelText';
import { useMessageEvent, useNotification, usePhoneWidth } from '../../../../hooks';
import { isInvitationAnswerPending, useGroupsWindowStore } from '../../../../state';
import { answerGroupInvitation } from '../GroupInvitationJobs';
import { GROUP_SURFACE, GroupSearchBox, GroupText, GroupWindowTitle } from '../GroupNativeLayout';
import { GroupRow, GroupSummaryData } from './GroupListDataSource';
import { FIRST_LIST, GroupsOverviewController, INVITATIONS_LIST } from './GroupsOverviewController';
import { GroupsOverviewRowView } from './GroupsOverviewRowView';

// groups_overview: navigation rows by list, with the 20 x 20 icon box at 7,9 and the bitmap centred in it (offsets from the row).
const NAVIGATION = [
    { list: 4, top: 36, icon: trendingIcon, iconX: 8, iconY: 10 },
    { list: 5, top: 80, icon: newIcon, iconX: 8, iconY: 11 },
    { list: 0, top: 166, icon: smallIcon, iconX: 8, iconY: 11 },
    { list: 1, top: 210, icon: ownerIcon, iconX: 9, iconY: 12 },
    { list: 2, top: 254, icon: adminIcon, iconX: 9, iconY: 12 },
    { list: 3, top: 298, icon: invitesIcon, iconX: 8, iconY: 13 }
];

const SORT_ORDERS = ['name_ascending', 'name_descending', 'oldest_join', 'newest_join', 'member_count', 'member_count_lowest'];

const toSummary = (group: GroupSummary): GroupSummaryData => ({
    groupId: group.groupId,
    name: group.name,
    description: group.description,
    badgeCode: group.badgeCode,
    memberCount: group.memberCount,
    role: group.role,
    homeRoomId: group.homeRoomId
});

const toRow = (entry: GroupListEntry): GroupRow => ({
    ...toSummary(entry),
    invitationId: entry.invitationId,
    inviterId: entry.inviterId,
    inviterName: entry.inviterName,
    creationDate: entry.creationDate
});

/** Habbo's groups overview (AIR 44 `groups_overview`, 706 x 636): discover and own group lists, invitations, search and paging. */
export const GroupsOverviewView: FC<{}> = () => {
    const store = useGroupsWindowStore();
    const { isOverviewVisible: isVisible, overviewRequest: request, invitationCount, rejectAllPending } = store;
    const [searchInput, setSearchInput] = useState('');
    const [, changed] = useReducer((value: number) => value + 1, 0);
    const { showConfirm, showSingleBubble } = useNotification();
    const headerWidth = usePhoneWidth(656, 24);
    const controllerRef = useRef<GroupsOverviewController>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const isRejectAllAsked = useRef(false);

    if (!controllerRef.current) {
        controllerRef.current = new GroupsOverviewController({
            request: (requestId, listType, chunkIndex, pageSize, query, sortOrder) =>
                SendMessageComposer(new GetGroupListComposer(requestId, listType, chunkIndex, pageSize, query, sortOrder)),
            pendingCount: () => useGroupsWindowStore.getState().invitationCount,
            changed
        });
    }

    const controller = controllerRef.current;

    useEffect(() => () => controllerRef.current.dispose(), []);

    useEffect(() => {
        if (!request) return;

        controller.show(request.showInvites);
        setSearchInput(controller.search);
    }, [request, controller]);

    useEffect(() => {
        if (!isVisible) controller.hide();
    }, [isVisible, controller]);

    useEffect(() => {
        if (listRef.current) listRef.current.scrollTop = 0;
    }, [controller.pageVersion]);

    useMessageEvent<GroupListResultEvent>(GroupListResultEvent, (event) => {
        const parser = event.getParser();

        controller.onListResult({
            requestId: parser.requestId,
            resultCode: parser.resultCode,
            listType: parser.listType,
            chunkIndex: parser.chunkIndex,
            pageSize: parser.pageSize,
            normalizedQuery: parser.normalizedQuery,
            totalResults: parser.totalResults,
            entries: parser.entries.map(toRow)
        });
    });

    useMessageEvent<GroupInvitationActionResultEvent>(GroupInvitationActionResultEvent, (event) => {
        const parser = event.getParser();

        controller.onInvitationAction({
            invitationId: parser.invitationId,
            action: parser.action,
            resultCode: parser.resultCode,
            keepInvitation: parser.keepInvitation,
            group: parser.group ? toSummary(parser.group) : null
        });
    });

    useMessageEvent<GroupInvitationChangedEvent>(GroupInvitationChangedEvent, (event) => {
        const parser = event.getParser();

        if (parser.change === 1) {
            controller.removeInvitation(parser.invitationId);

            return;
        }

        if (!parser.group) return;

        controller.invitationAdded({
            ...toSummary(parser.group),
            invitationId: parser.invitationId,
            inviterId: parser.inviterId,
            inviterName: parser.inviterName,
            creationDate: ''
        });
    });

    useMessageEvent<GuildMembershipsMessageEvent>(GuildMembershipsMessageEvent, () => {
        if (controller.listType <= 2) controller.refreshVisiblePage();
    });

    useMessageEvent<GroupMemberUpdateEvent>(GroupMemberUpdateEvent, (event) => {
        if (event.getParser().member?.id === GetSessionDataManager().userId) controller.refreshVisiblePage();
    });

    useMessageEvent<GroupMembersRefreshEvent>(GroupMembersRefreshEvent, (event) => {
        if (event.getParser().userId === GetSessionDataManager().userId) controller.refreshVisiblePage();
    });

    useMessageEvent<GroupDetailsChangedMessageEvent>(GroupDetailsChangedMessageEvent, () => controller.refreshVisiblePage());

    useMessageEvent<HabboGroupDeactivatedMessageEvent>(HabboGroupDeactivatedMessageEvent, () => controller.refreshVisiblePage());

    if (!isVisible) return null;

    const listType = controller.listType;
    const isInvitations = listType === INVITATIONS_LIST;
    const searchWidth = controller.isPersonalList ? 305 : isInvitations ? 392 : 498;
    const emptyKey = controller.search.length > 0 && (listType === 4 || listType === 5) ? `groups.empty.search.${listType}` : 'groups.empty';
    const status = controller.loading
        ? LocalizeText('groups.loading')
        : controller.errorCode
          ? LocalizeText(`groups.result.${controller.errorCode}`)
          : !controller.entries.length
            ? LocalizeText(emptyKey)
            : '';

    const createGroup = () => {
        if (!HasHabboClub()) {
            CreateLinkEvent('habboUI/open/hccenter');
            showSingleBubble(LocalizeText('groups.create.hc_required'), NotificationBubbleType.INFO);

            return;
        }

        // The creator asks for GetGuildCreationInfo (GroupBuyDataComposer) when it opens.
        store.openCreator();
    };

    const selectList = (list: number) => {
        controller.selectList(list);
        setSearchInput(controller.search);
    };

    const rejectAll = () => {
        if (isRejectAllAsked.current) return;

        isRejectAllAsked.current = true;
        showConfirm(
            LocalizeText('groups.invitation.reject_all.confirm'),
            () => {
                const { invitationCount, rejectAllPending, setRejectAllPending } = useGroupsWindowStore.getState();

                isRejectAllAsked.current = false;

                if (invitationCount === 0 || rejectAllPending) return;

                setRejectAllPending(true);
                SendMessageComposer(new RejectAllGroupInvitationsComposer());
            },
            () => (isRejectAllAsked.current = false),
            LocalizeText('generic.ok'),
            LocalizeText('generic.cancel'),
            LocalizeText('groups.invitation.reject_all.title')
        );
    };

    const changeSearch = (value: string) => {
        setSearchInput(value);
        controller.searchChanged(value);
    };

    return (
        <VoltCardView
            aria-label={LocalizeText('groups.title')}
            className="volt-groups-overview"
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="groups-overview"
            activation={request}
        >
            <VoltCardHeaderView headerText="" onCloseClick={store.closeOverview} />
            <GroupWindowTitle title={LocalizeText('groups.title')} width={706} />
            <div className="volt-groups-overview__header">
                <div className="volt-groups-overview__header-inner">
                    <img alt="" className="volt-groups-overview__pattern" draggable={false} src={headerPattern} />
                    <SubpixelText
                        transparent
                        align="paragraph"
                        background={0x235061}
                        color={0xffffff}
                        style={{ position: 'absolute', left: 22, top: 17 }}
                        text={LocalizeText(`groups.list.${listType}`)}
                        textStyle="u_headline_medium"
                        width={headerWidth}
                    />
                    <SubpixelText
                        transparent
                        align="paragraph"
                        background={0x235061}
                        color={0xeaf4f5}
                        style={{ position: 'absolute', left: 22, top: 43 }}
                        text={LocalizeText(`groups.list.description.${listType}`)}
                        // The longest description needs 365px.
                        textStyle={headerWidth < 366 ? 'u_regular_11' : 'u_regular'}
                        width={headerWidth}
                    />
                    <button
                        className="volt-groups-overview__settings"
                        title={LocalizeText('groups.settings.title')}
                        type="button"
                        onClick={store.openInvitationSettings}
                    >
                        <img alt="" draggable={false} src={settingsIcon} />
                    </button>
                </div>
            </div>
            <div className="volt-groups-overview__navigation air-border-filled">
                <GroupText
                    background={0xe2e3dc}
                    overrides={{ color: 0x55564c }}
                    text={LocalizeText('groups.navigation.discover')}
                    textStyle="u_bold"
                    x={11}
                    y={10}
                />
                <span className="volt-groups-overview__navigation-line" />
                <GroupText
                    background={0xe2e3dc}
                    overrides={{ color: 0x55564c }}
                    text={LocalizeText('groups.navigation.yours')}
                    textStyle="u_bold"
                    x={11}
                    y={139}
                />
                {NAVIGATION.map((item) => {
                    const isSelected = item.list === listType;

                    return (
                        <div
                            key={item.list}
                            className={`volt-groups-overview__nav${isSelected ? ' is-selected' : ''}`}
                            style={{ top: item.top }}
                            onClick={() => selectList(item.list)}
                        >
                            <span className="volt-groups-overview__nav-selection air-border-filled" />
                            <img
                                alt=""
                                className="volt-groups-overview__nav-icon"
                                draggable={false}
                                src={item.icon}
                                style={{ left: item.iconX, top: item.iconY }}
                            />
                            <GroupText
                                blend={isSelected ? 'screen' : 'multiply'}
                                overrides={{ color: isSelected ? 0xffffff : 0x45463e }}
                                text={LocalizeText(`groups.list.${item.list}`)}
                                // Live Habbo keeps the layout's bold on the Trending label only; the selection does not change it.
                                textStyle={item.list === FIRST_LIST ? 'u_bold' : 'u_regular'}
                                width={item.list === 3 ? 82 : 111}
                                wrap={item.list === 2}
                                x={34}
                                y={item.list === 2 ? 4 : 10}
                            />
                            {item.list === INVITATIONS_LIST && invitationCount > 0 && (
                                <span className="volt-groups-overview__count air-border-filled">
                                    <GroupText
                                        background={0xc34931}
                                        overrides={{ color: 0xffffff }}
                                        text={String(invitationCount)}
                                        textStyle="u_bold"
                                        x={4}
                                        y={1}
                                    />
                                </span>
                            )}
                        </div>
                    );
                })}
                <div className="volt-groups-overview__nav is-create" style={{ top: 446 }} onClick={createGroup}>
                    <span className="volt-groups-overview__nav-selection air-border-filled" />
                    <img alt="" className="volt-groups-overview__nav-icon" draggable={false} src={createIcon} style={{ left: 9, top: 11 }} />
                    <GroupText blend="multiply" overrides={{ color: 0x45463e }} text={LocalizeText('groups.create')} x={34} y={10} />
                </div>
            </div>
            <GroupSearchBox
                className="volt-groups-overview__search"
                maxLength={30}
                placeholder={LocalizeText('groups.search')}
                width={searchWidth}
                value={searchInput}
                onChange={changeSearch}
                onSubmit={() => controller.submitSearch()}
            />
            {controller.isPersonalList && (
                <HabboDropMenuView
                    className="volt-groups-overview__sort"
                    label={LocalizeText(`groups.sort.${SORT_ORDERS[controller.sortOrder]}`)}
                    nativeCaption
                    options={SORT_ORDERS.map((name, value) => ({ value, label: LocalizeText(`groups.sort.${name}`) }))}
                    skinStyle={3}
                    value={controller.sortOrder}
                    onSelect={(value) => controller.selectSortOrder(value)}
                />
            )}
            {isInvitations && (
                <AirSkinButton
                    caption={LocalizeText('groups.invitation.reject_all')}
                    className="volt-groups-overview__reject-all"
                    disabled={invitationCount === 0 || rejectAllPending}
                    height={29}
                    skinColor={0xd94036}
                    textStyle="button_shiny_regular_white"
                    onClick={rejectAll}
                />
            )}
            <div className={`volt-groups-overview__list air-border-filled${controller.loading ? ' is-disabled' : ''}`}>
                <div ref={listRef} className="volt-groups-overview__rows">
                    {controller.entries.map((row) => (
                        <GroupsOverviewRowView
                            key={row.invitationId || row.groupId}
                            answerPending={isInvitationAnswerPending(store, row.invitationId)}
                            disabled={controller.loading}
                            listType={controller.entriesListType}
                            row={row}
                            onRespond={(accept) => answerGroupInvitation(row.invitationId, accept)}
                        />
                    ))}
                </div>
            </div>
            {!!status && (
                <SubpixelText
                    align="paragraph"
                    background={0xd5d6cd}
                    className="volt-groups-overview__status"
                    color={0x64665a}
                    text={status}
                    textStyle="u_regular"
                    width={478}
                />
            )}
            <AirSkinButton
                caption={LocalizeText('groups.previous')}
                className="volt-groups-overview__page is-previous"
                disabled={controller.loading || controller.pageIndex === 0}
                height={27}
                onClick={() => controller.changePage(-1)}
            />
            <SubpixelText
                align="paragraph"
                background={GROUP_SURFACE}
                className="volt-groups-overview__page-text"
                color={0x626457}
                text={LocalizeText(
                    'groups.page',
                    ['page', 'pages', 'total'],
                    [String(controller.pageIndex + 1), String(controller.pageCount), String(controller.totalResults)]
                )}
                textStyle="u_regular"
                width={302}
            />
            <AirSkinButton
                caption={LocalizeText('groups.next')}
                className="volt-groups-overview__page is-next"
                disabled={controller.loading || controller.pageIndex + 1 >= controller.pageCount}
                height={27}
                onClick={() => controller.changePage(1)}
            />
        </VoltCardView>
    );
};
