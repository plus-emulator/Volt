import {
    AddLinkEventTracker,
    ILinkEventTracker,
    IssueDeletedMessageEvent,
    IssueInfoMessageEvent,
    IssuePickFailedMessageEvent,
    ModeratorInitMessageEvent,
    ModeratorToolPreferencesEvent,
    RemoveLinkEventTracker,
    RoomEngineEvent,
    RoomId,
    RoomObjectCategory,
    RoomObjectType,
    UserClassificationMessageEvent
} from '@volt/renderer';
import { FC, useEffect, useRef } from 'react';
import { GetRoomSession } from '../../api';
import { Permission } from '../../api/permissions';
import {
    MOD_WINDOW_SIZE,
    onIssueDeleted,
    onIssueInfo,
    pickNext,
    releaseBundle,
    showModAlert,
    useHasPermission,
    useIssueManager,
    useIssueManagerStore,
    useMessageEvent,
    useModAlertStore,
    useModTools,
    useModWindowTrackerStore,
    useObjectSelectedEvent,
    useVoltEvent
} from '../../hooks';
import { ModToolsClassifiedUser, useModToolsPanelStore } from '../../state/modToolsPanelStore';
import { resetStores } from '../../state/resetStores';

const handleModToolsLink = (url: string, canUseModTools: boolean) => {
    const parts = url.split('/');

    if (parts.length < 2) return;

    const panel = useModToolsPanelStore.getState();
    const { show: showWindow, close: closeWindow } = useModWindowTrackerStore.getState();

    switch (parts[1]) {
        case 'show':
            if (canUseModTools) panel.show();

            return;
        case 'hide':
            if (canUseModTools) panel.hide();

            return;
        case 'toggle':
            if (canUseModTools) panel.toggle();

            return;
        case 'open-room-info':
        case 'toggle-room-info':
            showWindow({ type: 'roomTool', key: parts[2], ...MOD_WINDOW_SIZE.roomTool, parent: useModWindowTrackerStore.getState().startPanel, toggle: parts[1] === 'toggle-room-info' });
            return;
        case 'close-room-info':
            closeWindow('roomTool', parts[2]);
            return;
        case 'open-room-chatlog':
        case 'toggle-room-chatlog':
            showWindow({ type: 'roomChatlog', key: parts[2], ...MOD_WINDOW_SIZE.roomChatlog, parent: useModWindowTrackerStore.getState().startPanel, toggle: parts[1] === 'toggle-room-chatlog' });
            return;
        case 'close-room-chatlog':
            closeWindow('roomChatlog', parts[2]);
            return;
        case 'open-user-info':
        case 'toggle-user-info':
            showWindow({ type: 'userInfo', key: parts[2], ...MOD_WINDOW_SIZE.userInfo, parent: useModWindowTrackerStore.getState().startPanel, toggle: parts[1] === 'toggle-user-info' });
            return;
        case 'close-user-info':
            closeWindow('userInfo', parts[2]);
            return;
        case 'open-user-chatlog':
        case 'toggle-user-chatlog':
            showWindow({ type: 'userChatlog', key: parts[2], ...MOD_WINDOW_SIZE.userChatlog, parent: useModWindowTrackerStore.getState().startPanel, toggle: parts[1] === 'toggle-user-chatlog' });
            return;
        case 'close-user-chatlog':
            closeWindow('userChatlog', parts[2]);
            return;
    }
};

/** Classic GI.update: the browser re-reads its lists every 15 seconds (`_rd13dc7dad9d4b9`). */
const ISSUE_UPDATE_INTERVAL = 15000;

/**
 * Classic ModerationMessageHandler / IssueManager wiring: issue messages feed the manager (and the init message's issue list), a failed pick retries or alerts,
 * and the tick keeps the browser rows current while the tools are needed. The toolbar badge and the new ticket sound read the manager, so it runs with any part.
 */
const useIssueManagerJobs = () => {
    const context = useIssueManager();
    const isNeeded = useModToolsPanelStore((state) => state.loadRequests > 0);

    useMessageEvent<ModeratorInitMessageEvent>(ModeratorInitMessageEvent, (event) => {
        for (const issue of event.getParser()?.data?.issues ?? []) onIssueInfo(issue, context);
    });

    // vT: the handler window's saved geometry (_r5a5d3ab441458f)
    useMessageEvent<ModeratorToolPreferencesEvent>(ModeratorToolPreferencesEvent, (event) => {
        const parser = event.getParser();

        if (parser) useIssueManagerStore.setState({ preferences: { x: parser.windowX, y: parser.windowY, width: parser.windowWidth, height: parser.windowHeight } });
    });

    useMessageEvent<IssueInfoMessageEvent>(IssueInfoMessageEvent, (event) => {
        const issue = event.getParser()?.issueData;

        if (issue) onIssueInfo(issue, context);
    });

    useMessageEvent<IssueDeletedMessageEvent>(IssueDeletedMessageEvent, (event) => {
        const parser = event.getParser();

        if (parser) onIssueDeleted(parser.issueId);
    });

    // _rc6201b5d59dcf6: when another moderator already holds an issue, its bundle is released again and, with retries on, the next open issue is picked; otherwise the alert shows
    useMessageEvent<IssuePickFailedMessageEvent>(IssuePickFailedMessageEvent, (event) => {
        const parser = event.getParser();

        if (!parser) return;

        let heldByOthers = false;

        for (const issue of parser.issues ?? []) {
            if (issue.pickerUserId !== -1 && issue.pickerUserId !== context.userId) heldByOthers = true;

            for (const bundle of useIssueManagerStore.getState().bundles.values()) {
                if (bundle.contains(issue.issueId)) {
                    context.closeHandler(bundle.id);
                    releaseBundle(bundle.id, context);
                    break;
                }
            }
        }

        if (heldByOthers && parser.retryEnabled && parser.retryCount < 10) pickNext('pick failed retry', context, parser.retryEnabled, parser.retryCount);
        else showModAlert('Issue picking failed', 'Error');
    });

    useEffect(() => {
        if (!isNeeded) return;

        const timer = window.setInterval(() => useIssueManagerStore.setState((state) => ({ version: state.version + 1 })), ISSUE_UPDATE_INTERVAL);

        return () => window.clearInterval(timer);
    }, [isNeeded]);
};

// Classic v75 ModerationManager / StartPanelCtrl (fme): the panel opens when the moderator init message arrives, the room and chatlog buttons follow the
// room entered / left events, the user button follows the last selected avatar and stays enabled after the room is left.
/** Work the moderation tools do for others: the `mod-tools/` links, the panel state and the classification window. It runs also when a theme replaces the tools. */
export const ModToolsJobs: FC<{}> = () => {
    const { settings = null } = useModTools();
    // the toolbar's moderator button (and anything else linking `mod-tools/show|hide|toggle`) only reaches the start panel for a moderator. The button links `show`: the panel opens by
    // itself when the init message arrives (classic fme.show), so a toggle would close it on the first click of a moderator who has not closed it yet.
    const canUseModTools = useHasPermission(Permission.ModerationTool);
    const hasAlerts = useModAlertStore((state) => state.alerts.length > 0);
    const canUseModToolsRef = useRef(canUseModTools);
    const settingsRef = useRef<typeof settings>(null);
    const settingsSeenRef = useRef(false);

    useIssueManagerJobs();

    useEffect(() => {
        canUseModToolsRef.current = canUseModTools;
    }, [canUseModTools]);

    useEffect(() => {
        settingsRef.current = settings;

        if (settings) settingsSeenRef.current = true;

        if (settings || canUseModTools || hasAlerts) useModToolsPanelStore.getState().requestLoad();
    }, [settings, canUseModTools, hasAlerts]);

    useEffect(() => {
        if (!settings) return;

        // fme.show(): the frame is created once (user, room tool and chatlog buttons start disabled, the ticket queue follows the call for help
        // permission); every later init message only makes the existing frame visible again.
        if (!useModToolsPanelStore.getState().isPanelCreated) {
            useModToolsPanelStore.setState({ isPanelCreated: true, roomEntered: false, chatlogEnabled: false, ticketQueueEnabled: settings.cfhPermission });
        }

        useModToolsPanelStore.getState().show();
    }, [settings]);

    useVoltEvent<RoomEngineEvent>([RoomEngineEvent.INITIALIZED, RoomEngineEvent.DISPOSED], (event) => {
        if (RoomId.isRoomPreviewerId(event.roomId)) return;

        const entered = event.type === RoomEngineEvent.INITIALIZED;
        const { isPanelCreated } = useModToolsPanelStore.getState();

        useModToolsPanelStore.setState({
            currentRoomId: entered ? event.roomId : -1,
            roomEntered: entered && isPanelCreated,
            chatlogEnabled: entered && isPanelCreated && !!settingsRef.current?.chatlogsPermission
        });
    });

    // AIR ModerationMessageHandler.onRoomUserClassification: a new classification window opens (and replaces the one open) with the users of the message
    useMessageEvent<UserClassificationMessageEvent>(UserClassificationMessageEvent, (event) => {
        if (!settingsRef.current) return;

        const parser = event.getParser();
        const names = parser?.classifiedUsernameMap;
        const types = parser?.classifiedUserTypeMap;

        if (!names || !types) return;

        const entries: ModToolsClassifiedUser[] = [];

        for (const [userId, userName] of names) entries.push({ userId, userName, classType: types.get(userId) ?? '' });

        useModToolsPanelStore.setState({ classifications: entries });

        const { show: showWindow, close: closeWindow } = useModWindowTrackerStore.getState();

        closeWindow('userClassification', '1');
        showWindow({ type: 'userClassification', key: '1', ...MOD_WINDOW_SIZE.userClassification, parent: null });
    });

    useObjectSelectedEvent((event) => {
        // The selection counts only once the tools are needed, as when the tools listened for it themselves.
        if (!useModToolsPanelStore.getState().loadRequests) return;

        if (event.category !== RoomObjectCategory.UNIT) return;

        const userData = GetRoomSession()?.userDataManager.getUserDataByIndex(event.id);

        if (!userData || userData.type !== RoomObjectType.USER) return;

        useModToolsPanelStore.setState({ selectedUser: { userId: userData.webID, username: userData.name } });
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                // Links count only for a moderator, or once the tools are needed.
                if (!canUseModToolsRef.current && !settingsSeenRef.current && !useModToolsPanelStore.getState().loadRequests) return;

                handleModToolsLink(url, canUseModToolsRef.current);
                useModToolsPanelStore.getState().requestLoad();
            },
            eventUrlPrefix: 'mod-tools/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, []);

    useEffect(() => () => resetStores(useModToolsPanelStore), []);

    return null;
};
