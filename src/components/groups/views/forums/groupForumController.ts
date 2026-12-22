import {
    ExtendedForumData,
    ForumData,
    GetForumsListMessageComposer,
    GetForumsListMessageParser,
    GetForumStatsMessageComposer,
    GetMessagesMessageComposer,
    GetThreadMessageComposer,
    GetThreadsMessageComposer,
    GetUnreadForumsCountMessageComposer,
    GuildForumThread,
    MessageData,
    UpdateForumReadMarkerEntry,
    UpdateForumReadMarkerMessageComposer
} from '@volt/renderer';
import { LocalizeText, SendMessageComposer } from '../../../../api';
import { GroupForumComposeTarget, GroupForumsListData, useGroupForumUnreadStore, useGroupForumWindowStore } from '../../../../state';
import { FORUM_PAGE_SIZE } from './GroupForumLayout';

// GroupForumController.FORUMS_LIST_CODE_ACTIVE / _POPULAR / _MY_FORUMS and their names in "groupforum/list/<name>".
export const GROUP_FORUM_LIST_CODES: Record<string, number> = { active: 0, popular: 1, my: 2 };
export const MY_FORUMS = 2;

// A forum opened by a link to one of its messages (groupforum/<group>/<thread>/<message index>): it opens at that message when its data, the thread and the page of messages are there.
interface PendingThread {
    groupId: number;
    threadId: number;
    messageIndex: number;
    thread: GuildForumThread;
}

// GroupForumController: the group whose data was asked for (var_1421) and the newest message the reader has seen in it (var_535).
let requestedGroup = -1;
let seenMessageId = 0;
let pendingThread: PendingThread = null;
// A forum opens when its data and its first threads are there; until then the window shows what it showed before.
let isOpening = false;
let openingForum: ExtendedForumData = null;
let opensFromList = false;
// _lastReadMessageIndexByThread: the index of the newest message the reader has seen per thread of the open forum.
let lastReadIndexByThread = new Map<number, number>();
// _requestedForumsListCode: the list asked for last; -1 while a forum is asked for or the window is closed.
let requestedListCode = -1;

const getState = () => useGroupForumWindowStore.getState();
const setState = useGroupForumWindowStore.setState;
const firstState = useGroupForumWindowStore.getState();
const setUnreadForumsCount = (count: number) => useGroupForumUnreadStore.getState().setUnreadForumsCount(count);

/** ForumsListData.unreadForumsCount: the listed forums with unread messages. */
const countUnreadForums = (forums: ForumData[]) => forums.filter((forum) => forum.unreadMessages > 0).length;

/** ForumsListData.updateUnreadMessages: the entry of the open forum takes its data and what the reader has seen of it. */
const updateUnreadMessages = (list: GroupForumsListData, forum: ExtendedForumData, lastReadMessageId: number) =>
{
    const entry = list.forums.find((listed) => listed.groupId === forum.groupId);

    if (!entry) return;

    entry.updateFrom(forum);
    entry.lastReadMessageId = lastReadMessageId;
};

/** startPollingForUnreadForumsCount: while the window is open the first page of "My Forums" is asked for instead of the count; its answer updates the count too. */
export const pollGroupForumUnreadCount = () =>
    SendMessageComposer(getState().isVisible ? new GetForumsListMessageComposer(MY_FORUMS, 0, FORUM_PAGE_SIZE) : new GetUnreadForumsCountMessageComposer());

// markForumAsRead: only when the reader has seen newer messages than the stored marker, or by force ("Mark read"), which marks the whole forum.
export const markForumAsRead = (force: boolean = false) =>
{
    const data = getState().forumData;
    const seen = seenMessageId;

    if (data?.groupId === requestedGroup && (force || seen > data.lastReadMessageId))
    {
        const entry = force ? new UpdateForumReadMarkerEntry(data.groupId, Math.max(data.totalMessages, seen), seen === 0) : new UpdateForumReadMarkerEntry(data.groupId, seen, false);

        SendMessageComposer(new UpdateForumReadMarkerMessageComposer(entry));
    }

    seenMessageId = 0;
    lastReadIndexByThread = new Map();
};

// updateUnreadMessageCounts: the thread remembers the index of the message seen; a newer seen message also updates the forums list the
// forum was opened from, and with it the "My Forums" count.
export const onForumMessagesSeen = (messageId: number, seenThreadId: number, messageIndex: number) =>
{
    if (messageId > seenMessageId)
    {
        seenMessageId = messageId;

        const { forumsList: list, forumData: forum } = getState();

        if (list && forum)
        {
            updateUnreadMessages(list, forum, messageId);

            if (list.listCode === MY_FORUMS) setUnreadForumsCount(countUnreadForums(list.forums));
        }
    }

    lastReadIndexByThread.set(seenThreadId, messageIndex);
};

// getThreadLastReadMessageIndex: what was seen this session, else what the server counts as read.
export const getThreadLastReadMessageIndex = (thread: GuildForumThread) =>
{
    const seenIndex = lastReadIndexByThread.get(thread.threadId);

    if (seenIndex !== undefined) return seenIndex;

    return thread.totalMessages - thread.unreadMessagesCount - 1;
};

// initForum: the previous forum is marked read before another one is asked for.
const initForum = (id: number) =>
{
    markForumAsRead();
    requestedListCode = -1;
    requestedGroup = id;
    seenMessageId = 0;
    isOpening = true;
    openingForum = null;
    SendMessageComposer(new GetForumStatsMessageComposer(id));
};

const showForum = (openedThreads: GuildForumThread[] | null) =>
{
    setState((state) => ({
        groupId: openingForum.groupId,
        forumData: openingForum,
        forumsList: opensFromList ? state.forumsList : null,
        mode: 'threads',
        threadId: 0,
        currentThread: null,
        threadsPage: 0,
        openedThreads,
        isVisible: true
    }));
    isOpening = false;
    openingForum = null;
};

// openGroupForum. A forum opened by a link forgets the forums list (linkReceived: var_406 = null), so its "Mark As Read" closes the window;
// one opened from the list goes back to that list.
export const openForum = (id: number, fromList: boolean = false) =>
{
    pendingThread = null;
    opensFromList = fromList;
    initForum(id);
    SendMessageComposer(new GetThreadsMessageComposer(id, 0, FORUM_PAGE_SIZE));
};

/** onThreadList: the first threads of a forum that opens show its window. */
export const onForumThreads = (groupId: number, threads: GuildForumThread[]) =>
{
    if (openingForum?.groupId === groupId && !pendingThread) showForum(threads);
};

const openForumThreadAt = (thread: GuildForumThread, messageIndex: number, messages: MessageData[] = null) =>
    setState((state) => ({
        threadId: thread.threadId,
        currentThread: thread,
        threadStart: {
            openCount: state.threadStart.openCount + 1,
            pageIndex: Math.floor(messageIndex / FORUM_PAGE_SIZE),
            scrollIndex: messageIndex % FORUM_PAGE_SIZE,
            messages
        },
        openedThreads: null,
        mode: 'thread'
    }));

/** openComposeMessageView: an open compose window takes the new target and keeps its text, unless its post is on its way. */
export const openForumCompose = (target: GroupForumComposeTarget) =>
    setState(({ compose, forumData }) => ({
        compose: { ...(compose?.isPosting ? compose : { forumData, isPosting: false, ...target }), focusCount: (compose?.focusCount ?? 0) + 1 }
    }));

// ThreadListView.onGoToFirstUnread: the thread opens at the message after the last one seen (goToMessageIndex).
export const openThreadAtFirstUnread = (thread: GuildForumThread) =>
{
    const messageIndex = Math.max(0, Math.min(getThreadLastReadMessageIndex(thread) + 1, thread.totalMessages - 1));

    openForumThreadAt(thread, messageIndex);
};

// GroupForumController.onPostThreadMessage: the new thread counts as seen, the forums list counts it, and the forum goes to the first
// page of its thread list.
export const onForumThreadCreated = (groupId: number, thread: GuildForumThread) =>
{
    setState({ compose: null });

    getState().forumsList?.forums.find((listed) => listed.groupId === groupId)?.addNewThread(thread);

    if (getState().forumData?.groupId !== groupId) return;

    onForumMessagesSeen(thread.lastMessageId, thread.threadId, thread.totalMessages - 1);
    setState((state) => ({ threadId: 0, currentThread: null, threadsPage: 0, threadsReload: state.threadsReload + 1, mode: 'threads' }));
};

// linkReceived "groupforum/<group>/<thread>[/<message index>]": the forum, the thread and the page that holds the message are asked for at once.
const openLinkedThread = (id: number, linkedThreadId: number, messageIndex: number) =>
{
    opensFromList = false;
    initForum(id);
    pendingThread = { groupId: id, threadId: linkedThreadId, messageIndex, thread: null };
    SendMessageComposer(new GetThreadMessageComposer(id, linkedThreadId));
    SendMessageComposer(new GetMessagesMessageComposer(id, linkedThreadId, messageIndex - (messageIndex % FORUM_PAGE_SIZE), FORUM_PAGE_SIZE));
};

/** Forgets everything about the forum. The forum jobs call it when they stop, so the next start of the interface begins with a closed forum and no open questions. */
export const resetGroupForum = () =>
{
    requestedGroup = -1;
    seenMessageId = 0;
    pendingThread = null;
    isOpening = false;
    openingForum = null;
    opensFromList = false;
    lastReadIndexByThread = new Map();
    requestedListCode = -1;
    setState(firstState, true);
};

// closeMainView: the window is gone, so the forum is marked read and answers for it are no longer wanted.
export const closeForum = () =>
{
    markForumAsRead();
    requestedListCode = -1;
    requestedGroup = -1;
    pendingThread = null;
    setState({ forumData: null, isVisible: false });
};

// openForumsList: the forum that was open is marked read first, then the list is asked for; the window shows it when it arrives.
export const openForumsList = (listCode: number, startIndex: number = 0) =>
{
    markForumAsRead();
    requestedListCode = listCode;
    requestedGroup = -1;
    pendingThread = null;
    SendMessageComposer(new GetForumsListMessageComposer(listCode, startIndex, FORUM_PAGE_SIZE));
};

// markForumsAsRead (the list's back_button "Mark As Read"): every listed forum with unread messages is marked read as a whole and the
// unread forums count drops to 0, then the window closes.
export const markForumsAsRead = () =>
{
    const entries = (getState().forumsList?.forums ?? []).filter((forum) => forum.unreadMessages > 0).map((forum) => new UpdateForumReadMarkerEntry(forum.groupId, forum.totalMessages, true));

    if (entries.length)
    {
        SendMessageComposer(new UpdateForumReadMarkerMessageComposer(...entries));
        setUnreadForumsCount(0);
    }

    closeForum();
};

// The thread list's back button (back_button in a thread list): the forum is marked read, then the list it came from opens again, or the window closes.
export const leaveForumThreads = () =>
{
    markForumAsRead(true);

    const list = getState().forumsList;

    if (list) openForumsList(list.listCode, list.startIndex);
    else closeForum();
};

export const backToForumThreads = () => setState({ mode: 'threads', threadId: 0, currentThread: null });

/** onForumData: an answer for any other group than the one asked for last is dropped, a refusal included. */
export const onForumData = (data: ExtendedForumData) =>
{
    if (data.groupId !== requestedGroup) return;

    // A forum without read permission is refused with an alert instead of a window (the error is a localization key).
    if (data.readPermissionError && data.readPermissionError.length > 0)
    {
        requestedGroup = 0;
        pendingThread = null;
        setState({
            isVisible: false,
            forumData: null,
            denied: {
                title: LocalizeText('notification.forums.error.access_denied.title'),
                message: LocalizeText(`groupforum.view.error.${data.readPermissionError}`, ['operation', 'OPERATION'], [LocalizeText('groupforum.view.error.operation_read'), LocalizeText('groupforum.view.error.operation_read')])
            }
        });

        return;
    }

    seenMessageId = data.lastReadMessageId;

    if (isOpening) openingForum = data;
    else setState({ forumData: data });
};

/** The thread a link asked for arrived. */
export const onForumThreadUpdated = (groupId: number, thread: GuildForumThread) =>
{
    if (openingForum?.groupId === groupId && pendingThread?.threadId === thread.threadId) pendingThread.thread = thread;
};

/** The page of messages a link asked for arrived: the window opens and scrolls to the linked message. */
export const onForumMessages = (groupId: number, threadId: number, messages: MessageData[]) =>
{
    if (openingForum?.groupId !== groupId || pendingThread?.thread?.threadId !== threadId) return;

    const { thread, messageIndex } = pendingThread;

    pendingThread = null;
    showForum(null);
    openForumThreadAt(thread, messageIndex, messages);
};

/** onForumsList: a "My Forums" answer sets the unread forums count, whoever asked for it; a list other than the one asked for last is dropped. */
export const onForumsList = (parser: GetForumsListMessageParser) =>
{
    const list: GroupForumsListData = { listCode: parser.listCode, totalAmount: parser.totalAmount, startIndex: parser.startIndex, forums: parser.forums };
    const forum = getState().forumData;

    if (forum && seenMessageId > 0) updateUnreadMessages(list, forum, seenMessageId);

    if (list.listCode === MY_FORUMS) setUnreadForumsCount(countUnreadForums(list.forums));

    if (list.listCode !== requestedListCode) return;

    setState({ forumData: null, forumsList: list, threadId: 0, currentThread: null, mode: 'list', isVisible: true });
};

/** The `groupforum/` links: toggle, show, hide, list/<active|popular|my>, <group> and <group>/<thread>[/<message index>]. */
export const onGroupForumLink = (url: string) =>
{
    const parts = url.split('/');

    if (parts.length < 2) return;

    switch (parts[1])
    {
        case 'toggle':
            if (getState().isVisible) closeForum();
            else openForumsList(MY_FORUMS);
            return;
        case 'show':
            setState({ isVisible: true });
            return;
        case 'list':
            // linkReceived: only "groupforum/list/<active|popular|my>".
            if (parts.length === 3 && parts[2] in GROUP_FORUM_LIST_CODES) openForumsList(GROUP_FORUM_LIST_CODES[parts[2]]);
            return;
        case 'hide':
            closeForum();
            return;
        default: {
            const id = parseInt(parts[1]);

            if (isNaN(id) || id <= 0) return;

            if (parts.length === 2) openForum(id);
            else openLinkedThread(id, parseInt(parts[2]) || 0, parts.length > 3 ? parseInt(parts[3]) || 0 : 0);
        }
    }
};
