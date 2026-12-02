import { CreateLinkEvent } from '@volt/renderer';
import { FC } from 'react';
import { LocalizeText } from '../../api';
import { MOD_WINDOW_SIZE, useIssueManager, useModTools, useModWindowTrackerStore } from '../../hooks';
import { useModToolsPanelStore } from '../../state/modToolsPanelStore';
import { EvidenceChatlogView } from './views/EvidenceChatlogView';
import { IssueBrowserView } from './views/IssueBrowserView';
import { IssueHandlerView } from './views/IssueHandlerView';
import { ModActionView } from './views/ModActionView';
import { NativeAlertView } from './views/NativeAlertView';
import { RoomToolView } from './views/RoomToolView';
import { RoomVisitsView } from './views/RoomVisitsView';
import { SendMessageView } from './views/SendMessageView';
import { StartPanelView } from './views/StartPanelView';
import { UserClassificationView } from './views/UserClassificationView';
import { UserInfoView } from './views/UserInfoView';


/** Draws the start panel and the tool windows. `ModToolsJobs` keeps their state in `useModToolsPanelStore` and `useModWindowTrackerStore`. */
export const ModToolsContent: FC<{}> = () => {
    const isVisible = useModToolsPanelStore((state) => state.isVisible);
    const hidePanel = useModToolsPanelStore((state) => state.hide);
    const currentRoomId = useModToolsPanelStore((state) => state.currentRoomId);
    const roomEntered = useModToolsPanelStore((state) => state.roomEntered);
    const chatlogEnabled = useModToolsPanelStore((state) => state.chatlogEnabled);
    const ticketQueueEnabled = useModToolsPanelStore((state) => state.ticketQueueEnabled);
    const classifications = useModToolsPanelStore((state) => state.classifications);
    const selectedUser = useModToolsPanelStore((state) => state.selectedUser);
    const windows = useModWindowTrackerStore((state) => state.windows);
    const showWindow = useModWindowTrackerStore((state) => state.show);
    const closeWindow = useModWindowTrackerStore((state) => state.close);
    const hideWindow = useModWindowTrackerStore((state) => state.hide);
    const resizeWindow = useModWindowTrackerStore((state) => state.resize);
    const startPanel = useModWindowTrackerStore((state) => state.startPanel);
    const setStartPanel = useModWindowTrackerStore((state) => state.setStartPanel);
    const { settings = null, cfhCategories = [] } = useModTools();
    const issueContext = useIssueManager();

    const isInRoom = currentRoomId > 0 && roomEntered;

    return (
        <>
            {isVisible && settings && (
                <StartPanelView
                    canUseChatlog={isInRoom && chatlogEnabled}
                    canUseRoomTool={isInRoom}
                    canUseTicketQueue={ticketQueueEnabled}
                    canUseUserInfo={!!selectedUser}
                    userCaption={selectedUser ? `User info: ${selectedUser.username}` : 'User info:'}
                    onChatlog={() => CreateLinkEvent(`mod-tools/toggle-room-chatlog/${currentRoomId}`)}
                    onClose={hidePanel}
                    onRoomTool={() => CreateLinkEvent(`mod-tools/toggle-room-info/${currentRoomId}`)}
                    x={startPanel.x}
                    y={startPanel.y}
                    onMove={(x, y) => setStartPanel({ ...startPanel, x, y })}
                    onTicketQueue={() => showWindow({ type: 'issueBrowser', key: 'main', ...MOD_WINDOW_SIZE.issueBrowser, parent: null })}
                    onUserInfo={() => CreateLinkEvent(`mod-tools/toggle-user-info/${selectedUser.userId}`)}
                />
            )}
            {windows.map((entry) => {
                if (entry.hidden) return null;

                const key = `${entry.type}:${entry.key}:${entry.revision}`;

                if (entry.type === 'roomTool') {
                    return (
                        <RoomToolView
                            key={key}
                            currentRoomId={isInRoom ? currentRoomId : 0}
                            roomId={Number(entry.key)}
                            settings={settings}
                            x={entry.x}
                            y={entry.y}
                            onClose={() => closeWindow('roomTool', entry.key)}
                            onOpenChatlog={(id) => showWindow({ type: 'roomChatlog', key: `${id}`, ...MOD_WINDOW_SIZE.roomChatlog, parent: entry, toggle: true })}
                            onOpenUserInfo={(id) => showWindow({ type: 'userInfo', key: `${id}`, ...MOD_WINDOW_SIZE.userInfo, parent: entry, toggle: true })}
                        />
                    );
                }

                if (entry.type === 'userInfo') {
                    return (
                        <UserInfoView
                            key={key}
                            settings={settings}
                            userId={Number(entry.key)}
                            x={entry.x}
                            y={entry.y}
                            onClose={() => closeWindow('userInfo', entry.key)}
                            onOpenChatlog={() => showWindow({ type: 'userChatlog', key: entry.key, ...MOD_WINDOW_SIZE.userChatlog, parent: entry, below: true, toggle: true })}
                            onOpenModAction={(userName) =>
                                showWindow({ type: 'modAction', key: userName, ...MOD_WINDOW_SIZE.modAction, parent: entry, below: true, toggle: true, params: { userId: Number(entry.key) } })
                            }
                            onOpenRoomVisits={() => showWindow({ type: 'roomVisits', key: entry.key, ...MOD_WINDOW_SIZE.roomVisits, parent: entry, below: true, toggle: true })}
                            onOpenSendMessage={(userName) =>
                                showWindow({ type: 'sendMessage', key: userName, ...MOD_WINDOW_SIZE.sendMessage, parent: entry, below: true, toggle: true, params: { userId: Number(entry.key) } })
                            }
                        />
                    );
                }

                if (entry.type === 'userChatlog' || entry.type === 'roomChatlog' || entry.type === 'cfhChatlog') {
                    return (
                        <EvidenceChatlogView
                            key={key}
                            height={entry.height}
                            id={Number(entry.key)}
                            kind={entry.type === 'userChatlog' ? 'user' : entry.type === 'roomChatlog' ? 'room' : 'cfh'}
                            width={entry.width}
                            x={entry.x}
                            y={entry.y}
                            onClose={() => closeWindow(entry.type, entry.key)}
                            onEnterRoom={(roomId) => CreateLinkEvent(`navigator/goto/${roomId}`)}
                            onOpenRoomTool={(roomId) => showWindow({ type: 'roomTool', key: `${roomId}`, ...MOD_WINDOW_SIZE.roomTool, parent: entry, toggle: true })}
                            onOpenUserInfo={(userId) => showWindow({ type: 'userInfo', key: `${userId}`, ...MOD_WINDOW_SIZE.userInfo, parent: entry, toggle: true })}
                            onResize={(width, height) => resizeWindow(entry.type, entry.key, width, height)}
                        />
                    );
                }

                if (entry.type === 'userClassification') {
                    return (
                        <UserClassificationView
                            key={key}
                            entries={classifications}
                            height={entry.height}
                            width={entry.width}
                            x={entry.x}
                            y={entry.y}
                            onClose={() => closeWindow('userClassification', entry.key)}
                            onOpenUserInfo={(userId) => showWindow({ type: 'userInfo', key: `${userId}`, ...MOD_WINDOW_SIZE.userInfo, parent: entry, toggle: true })}
                            onResize={(width, height) => resizeWindow('userClassification', entry.key, width, height)}
                        />
                    );
                }

                if (entry.type === 'roomVisits') {
                    return (
                        <RoomVisitsView
                            key={key}
                            height={entry.height}
                            userId={Number(entry.key)}
                            width={entry.width}
                            x={entry.x}
                            y={entry.y}
                            onClose={() => closeWindow('roomVisits', entry.key)}
                            onEnterRoom={(roomId) => CreateLinkEvent(`navigator/goto/${roomId}`)}
                            onOpenRoomTool={(roomId) => showWindow({ type: 'roomTool', key: `${roomId}`, ...MOD_WINDOW_SIZE.roomTool, parent: entry, toggle: true })}
                            onResize={(width, height) => resizeWindow('roomVisits', entry.key, width, height)}
                        />
                    );
                }

                if (entry.type === 'issueBrowser') {
                    return (
                        <IssueBrowserView
                            key={key}
                            context={issueContext}
                            height={entry.height}
                            localize={LocalizeText}
                            width={entry.width}
                            x={entry.x}
                            y={entry.y}
                            onClose={() => hideWindow('issueBrowser', entry.key)}
                            onResize={(width, height) => resizeWindow('issueBrowser', entry.key, width, height)}
                        />
                    );
                }

                if (entry.type === 'issueHandler') {
                    return (
                        <IssueHandlerView
                            key={key}
                            bundleId={Number(entry.key)}
                            categories={cfhCategories}
                            context={issueContext}
                            height={entry.height}
                            localize={LocalizeText}
                            settings={settings}
                            width={entry.width}
                            x={entry.x}
                            y={entry.y}
                            onClose={() => closeWindow('issueHandler', entry.key)}
                            onEnterRoom={(roomId) => CreateLinkEvent(`navigator/goto/${roomId}`)}
                            onOpenChatlog={(userId) => showWindow({ type: 'userChatlog', key: `${userId}`, ...MOD_WINDOW_SIZE.userChatlog, parent: entry, toggle: true })}
                            onOpenModAction={(userId, userName) => showWindow({ type: 'modAction', key: userName, ...MOD_WINDOW_SIZE.modAction, parent: entry, toggle: true, params: { userId } })}
                            onOpenRoomTool={(roomId) => showWindow({ type: 'roomTool', key: `${roomId}`, ...MOD_WINDOW_SIZE.roomTool, parent: null, toggle: true })}
                            onOpenRoomVisits={(userId) => showWindow({ type: 'roomVisits', key: `${userId}`, ...MOD_WINDOW_SIZE.roomVisits, parent: entry, toggle: true })}
                            onOpenSendMessage={(userId, userName) => showWindow({ type: 'sendMessage', key: userName, ...MOD_WINDOW_SIZE.sendMessage, parent: entry, toggle: true, params: { userId } })}
                            onOpenUserInfo={(userId, parent) => showWindow({ type: 'userInfo', key: `${userId}`, ...MOD_WINDOW_SIZE.userInfo, parent, toggle: true })}
                            onResize={(width, height) => resizeWindow('issueHandler', entry.key, width, height)}
                        />
                    );
                }

                if (entry.type === 'modAction') {
                    return <ModActionView key={key} settings={settings} userId={Number(entry.params.userId)} userName={entry.key} x={entry.x} y={entry.y} onClose={() => closeWindow('modAction', entry.key)} />;
                }

                if (entry.type === 'sendMessage') {
                    return (
                        <SendMessageView
                            key={key}
                            settings={settings}
                            userId={Number(entry.params.userId)}
                            userName={entry.key}
                            x={entry.x}
                            y={entry.y}
                            onClose={() => closeWindow('sendMessage', entry.key)}
                        />
                    );
                }

                return null;
            })}
            <NativeAlertView />
        </>
    );
};
