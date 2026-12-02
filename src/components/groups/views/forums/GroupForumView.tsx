import { CreateLinkEvent } from '@volt/renderer';
import { FC } from 'react';
import { GetGroupInformation, LocalizeText } from '../../../../api';
import { useGroupForumUnreadStore, useGroupForumWindowStore } from '../../../../state';
import { NativeNotificationPopupView } from '../../../notification-center/views/native/NativeNotificationPopupView';
import listActive from '../../../../assets/images/groups/native/forum_forum_list0.png';
import listViewed from '../../../../assets/images/groups/native/forum_forum_list1.png';
import listMine from '../../../../assets/images/groups/native/forum_forum_list2.png';
import { ForumFrame, ForumHeader, ForumShortcuts, FORUM_PAGE_SIZE } from './GroupForumLayout';
import { GroupForumComposeView } from './GroupForumComposeView';
import { GroupForumListView } from './GroupForumListView';
import { GroupForumSettingsView } from './GroupForumSettingsView';
import { GroupForumThreadListView } from './GroupForumThreadListView';
import { GroupForumThreadView } from './GroupForumThreadView';
import {
    backToForumThreads,
    closeForum,
    getThreadLastReadMessageIndex,
    GROUP_FORUM_LIST_CODES,
    leaveForumThreads,
    markForumsAsRead,
    MY_FORUMS,
    onForumMessagesSeen,
    onForumThreadCreated,
    openForum,
    openForumsList,
    openThreadAtFirstUnread
} from './groupForumController';

// forum_forum_list0..2: most active, most viewed, my forums.
const LIST_ICONS = [listActive, listViewed, listMine];

const WINDOW_WIDTH = 552;
const WINDOW_HEIGHT = 565;
// The v75 client opens the forum 100px below the top of the screen and puts its dialogs to the right of it.
const WINDOW_TOP = 100;

const setWindowState = useGroupForumWindowStore.setState;
const readForumData = () => useGroupForumWindowStore.getState().forumData;

/** The group forum window. Its links, packets and the unread count poll run in `GroupForumJobs`. */
export const GroupForumView: FC<{}> = () =>
{
    const isVisible = useGroupForumWindowStore((state) => state.isVisible);
    const mode = useGroupForumWindowStore((state) => state.mode);
    const groupId = useGroupForumWindowStore((state) => state.groupId);
    const threadId = useGroupForumWindowStore((state) => state.threadId);
    const currentThread = useGroupForumWindowStore((state) => state.currentThread);
    const forumData = useGroupForumWindowStore((state) => state.forumData);
    const forumsList = useGroupForumWindowStore((state) => state.forumsList);
    const threadsPage = useGroupForumWindowStore((state) => state.threadsPage);
    const threadsReload = useGroupForumWindowStore((state) => state.threadsReload);
    const threadStart = useGroupForumWindowStore((state) => state.threadStart);
    const compose = useGroupForumWindowStore((state) => state.compose);
    const isSettingsOpen = useGroupForumWindowStore((state) => state.isSettingsOpen);
    const denied = useGroupForumWindowStore((state) => state.denied);
    const unreadForumsCount = useGroupForumUnreadStore((state) => state.unreadForumsCount);

    if (denied) return <NativeNotificationPopupView message={denied.message} title={denied.title} onClose={() => setWindowState({ denied: null })} />;

    if (!isVisible) return null;

    const initialPosition = { x: Math.round((window.innerWidth - WINDOW_WIDTH) / 2), y: WINDOW_TOP };
    const dialogPosition = (width: number) => ({ x: Math.min(initialPosition.x + WINDOW_WIDTH + 1, window.innerWidth - width + 1), y: WINDOW_TOP });
    const isList = mode === 'list' && !!forumsList;
    // Only forum data of the requested group is kept (see `onForumData`), so every write goes to that group.
    const effectiveGroupId = groupId;

    return (
        <>
            <ForumFrame
                className="volt-group-forum"
                height={WINDOW_HEIGHT}
                initialPosition={initialPosition}
                isResizable={true}
                minHeight={525}
                minWidth={400}
                title={LocalizeText('groupforum.view.window_title')}
                uniqueKey="group-forum"
                width={WINDOW_WIDTH}
                onClose={closeForum}
                onHelp={() => CreateLinkEvent('habbopages/forums')}
            >
                {isList ? (
                    <ForumHeader
                        description={LocalizeText(`groupforum.view.forums_description.${forumsList.listCode}`)}
                        icon={LIST_ICONS[forumsList.listCode]}
                        title={LocalizeText(`groupforum.view.forums_header.${forumsList.listCode}`)}
                    />
                ) : (
                    <ForumHeader
                        badge={forumData?.icon ?? ''}
                        canChangeSettings={!!forumData?.canChangeSettings}
                        description={forumData?.description ?? ''}
                        title={forumData?.name ?? ''}
                        onClick={() => effectiveGroupId > 0 && GetGroupInformation(effectiveGroupId)}
                        onSettings={() => setWindowState({ isSettingsOpen: true })}
                    />
                )}
                <ForumShortcuts unreadCount={unreadForumsCount} onOpenList={(listMode) => openForumsList(GROUP_FORUM_LIST_CODES[listMode] ?? MY_FORUMS)} />
                {isList && (
                    <GroupForumListView
                        list={forumsList}
                        onMarkAsRead={markForumsAsRead}
                        onOpenForum={(id) => openForum(id, true)}
                        onPage={(pageIndex) => openForumsList(forumsList.listCode, pageIndex * FORUM_PAGE_SIZE)}
                    />
                )}
                {mode === 'threads' && forumData && (
                    <GroupForumThreadListView
                        forumData={forumData}
                        getLastReadMessageIndex={getThreadLastReadMessageIndex}
                        groupId={effectiveGroupId}
                        pageIndex={threadsPage}
                        reloadKey={threadsReload}
                        onLeave={leaveForumThreads}
                        onNewThread={() => setWindowState({ compose: { kind: 'thread' } })}
                        onOpenThread={openThreadAtFirstUnread}
                        onPageChange={(threadsPage) => setWindowState({ threadsPage })}
                    />
                )}
                {mode === 'thread' && (
                    <GroupForumThreadView
                        forumData={forumData}
                        groupId={effectiveGroupId}
                        initialPageIndex={threadStart.pageIndex}
                        initialThread={currentThread}
                        scrollIndex={threadStart.scrollIndex}
                        threadId={threadId}
                        onBack={backToForumThreads}
                        getLastReadMessageIndex={getThreadLastReadMessageIndex}
                        onMessagesSeen={onForumMessagesSeen}
                        onReply={(subject, quote) => setWindowState(({ compose: previous }) => ({ compose: { kind: 'reply', threadId, subject, quote, quoteSeq: previous && previous.kind === 'reply' && previous.threadId === threadId ? previous.quoteSeq + 1 : 0 } }))}
                    />
                )}
            </ForumFrame>
            {compose && forumData && (
                <GroupForumComposeView
                    compose={compose}
                    forumData={forumData}
                    groupId={effectiveGroupId}
                    initialPosition={dialogPosition(455)}
                    readForumData={readForumData}
                    onClose={() => setWindowState({ compose: null })}
                    onThreadCreated={onForumThreadCreated}
                />
            )}
            {isSettingsOpen && forumData && (
                <GroupForumSettingsView forumData={forumData} groupId={effectiveGroupId} initialPosition={dialogPosition(350)} readForumData={readForumData} onClose={() => setWindowState({ isSettingsOpen: false })} />
            )}
        </>
    );
};
