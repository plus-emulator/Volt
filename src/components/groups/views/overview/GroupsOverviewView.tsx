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
    RejectAllGroupInvitationsComposer,
    RespondToGroupInvitationComposer
} from '@volt/renderer';
import { FC, useEffect, useReducer, useRef, useState } from 'react';
import { CreateLinkEvent, HasHabboClub, LocalizeText, NotificationBubbleType, SendMessageComposer, useVoltLayout } from '../../../../api';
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
import { useMessageEvent, useNotification } from '../../../../hooks';
import { useGroupsWindowStore } from '../../../../state';
import { GroupSearchBox, GroupText, GroupWindowTitle } from '../GroupNativeLayout';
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
    const isVisible = useGroupsWindowStore((state) => state.isOverviewVisible);
    const overviewList = useGroupsWindowStore((state) => state.overviewList);
    // Only portrait phones cut the fixed-width window off; landscape phones and tablets keep their layout.
    const isPhonePortrait = useVoltLayout() === 'phone-portrait';
    const invitationCount = useGroupsWindowStore((state) => state.invitationCount);
    const [searchInput, setSearchInput] = useState('');
    const [, changed] = useReducer((value: number) => value + 1, 0);
    const { showConfirm, showSingleBubble } = useNotification();
    const notifications = useRef({ showConfirm, showSingleBubble });
    const controllerRef = useRef<GroupsOverviewController>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const wasVisible = useRef(false);

    notifications.current = { showConfirm, showSingleBubble };

    if (!controllerRef.current) {
        controllerRef.current = new GroupsOverviewController({
            request: (requestId, listType, chunkIndex, pageSize, query) =>
                SendMessageComposer(new GetGroupListComposer(requestId, listType, chunkIndex, pageSize, query)),
            respond: (invitationId, answer) => SendMessageComposer(new RespondToGroupInvitationComposer(invitationId, answer)),
            rejectAll: () => SendMessageComposer(new RejectAllGroupInvitationsComposer()),
            notify: (key, link) => notifications.current.showSingleBubble(LocalizeText(key), NotificationBubbleType.INFO, null, link ?? null),
            confirmRejectAll: (onConfirm, onCancel) =>
                notifications.current.showConfirm(
                    LocalizeText('groups.invitation.reject_all.confirm'),
                    onConfirm,
                    onCancel,
                    null,
                    null,
                    LocalizeText('groups.invitation.reject_all.title')
                ),
            pendingCount: () => useGroupsWindowStore.getState().invitationCount,
            changed
        });
    }

    const controller = controllerRef.current;

    useEffect(() => () => controllerRef.current.dispose(), []);

    useEffect(() => {
        if (!isVisible) {
            wasVisible.current = false;
            controller.hide();

            return;
        }

        if (wasVisible.current) controller.selectList(overviewList);
        else controller.show(overviewList);

        wasVisible.current = true;
        setSearchInput(controller.search);
    }, [isVisible, overviewList, controller]);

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
    const store = useGroupsWindowStore.getState();
    const isInvitations = listType === INVITATIONS_LIST;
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
        store.setCreatorVisible(true);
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
            touchPresentation={isPhonePortrait ? 'float' : 'auto'}
            role="dialog"
            uniqueKey="groups-overview"
        >
            <VoltCardHeaderView headerText="" onCloseClick={() => store.setOverviewVisible(false)} />
            <GroupWindowTitle title={LocalizeText('groups.title')} width={706} />
            <div className="volt-groups-overview__header">
                <div className="volt-groups-overview__header-inner">
                    <img alt="" className="volt-groups-overview__pattern" draggable={false} src={headerPattern} />
                    <GroupText
                        align="center"
                        blend="screen"
                        overrides={{ color: 0xffffff, size: 16 }}
                        text={LocalizeText(`groups.list.${listType}`)}
                        textStyle="u_bold"
                        width={656}
                        x={22}
                        y={17}
                    />
                    <GroupText
                        align="center"
                        blend="screen"
                        overrides={{ color: 0xeaf4f5 }}
                        text={LocalizeText(`groups.list.description.${listType}`)}
                        width={656}
                        x={22}
                        y={43}
                    />
                    <button
                        className="volt-groups-overview__settings"
                        title={LocalizeText('groups.settings.title')}
                        type="button"
                        onClick={() => store.setInvitationSettingsVisible(true)}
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
                            onClick={() => store.setOverviewList(item.list)}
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
                width={isInvitations ? 392 : 498}
                value={searchInput}
                onChange={changeSearch}
                onSubmit={() => controller.submitSearch()}
            />
            {isInvitations && (
                <AirSkinButton
                    caption={LocalizeText('groups.invitation.reject_all')}
                    className="volt-groups-overview__reject-all"
                    disabled={invitationCount === 0 || controller.rejectAllPending}
                    height={29}
                    skinColor={0xd94036}
                    textStyle="button_shiny_regular_white"
                    onClick={() => controller.rejectAll()}
                />
            )}
            <div className="volt-groups-overview__list air-border-filled">
                <div ref={listRef} className={`volt-groups-overview__rows${controller.loading ? ' is-disabled' : ''}`}>
                    {controller.entries.map((row) => (
                        <GroupsOverviewRowView
                            key={row.invitationId || row.groupId}
                            answerPending={controller.isAnswerPending(row.invitationId)}
                            disabled={controller.loading}
                            listType={listType}
                            row={row}
                            onRespond={(accept) => controller.respond(row.invitationId, accept)}
                        />
                    ))}
                </div>
            </div>
            {!!status && (
                <GroupText
                    align="center"
                    background={0xd5d6cd}
                    className="volt-groups-overview__status"
                    overrides={{ color: 0x64665a }}
                    text={status}
                    width={478}
                    x={205}
                    y={369}
                />
            )}
            <AirSkinButton
                caption={LocalizeText('groups.previous')}
                className="volt-groups-overview__page is-previous"
                disabled={controller.loading || controller.pageIndex === 0}
                height={27}
                onClick={() => controller.changePage(-1)}
            />
            <GroupText
                align="center"
                overrides={{ color: 0x626457 }}
                text={LocalizeText(
                    'groups.page',
                    ['page', 'pages', 'total'],
                    [String(controller.pageIndex + 1), String(controller.pageCount), String(controller.totalResults)]
                )}
                width={302}
                x={293}
                y={602}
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
