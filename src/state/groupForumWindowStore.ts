import type { ExtendedForumData, ForumData, GuildForumThread, MessageData } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

/** ForumsListData: one answer to GetForumsList, as the forum window shows it. */
export interface GroupForumsListData {
    listCode: number;
    totalAmount: number;
    startIndex: number;
    forums: ForumData[];
}

export type GroupForumMode = 'threads' | 'thread' | 'list';

/** What the compose window answers to: a thread with its subject, or nothing for a new thread. */
export interface GroupForumComposeTarget {
    thread?: { threadId: number; subject: string };
    quote?: string;
}

/** The compose window. It keeps its own forum, so it stays when the forum window closes or shows something else. */
export interface GroupForumCompose extends GroupForumComposeTarget {
    forumData: ExtendedForumData;
    /** Changes each time the open window gets a new target, to add its quote. */
    focusCount: number;
    isPosting: boolean;
}

/** The group forum window. `forumData` is only ever the data of the group asked for last. */
export interface GroupForumWindowState {
    isVisible: boolean;
    mode: GroupForumMode;
    groupId: number;
    threadId: number;
    currentThread: GuildForumThread | null;
    forumData: ExtendedForumData | null;
    /** GroupForumController.var_406: the forums list last shown. It outlives the window and is only forgotten when a link opens a forum. */
    forumsList: GroupForumsListData | null;
    threadsPage: number;
    /** The first thread page of a forum that has just opened; it came before the window. */
    openedThreads: GuildForumThread[] | null;
    /** Changes to ask for the thread list page already shown again (after a new thread was posted). */
    threadsReload: number;
    /** How the thread opened. `openCount` changes with each opening; `messages` are its first page, when that came before the window. */
    threadStart: { openCount: number; pageIndex: number; scrollIndex: number; messages: MessageData[] | null };
    compose: GroupForumCompose | null;
    /** The settings window with its own forum; it stays when the forum window closes. A new object brings it to the front. */
    settings: { forumData: ExtendedForumData } | null;
    /** The access denied alert shown instead of the window. */
    denied: { title: string; message: string } | null;
}

export const useGroupForumWindowStore = createVoltStore<GroupForumWindowState>()(() => ({
    isVisible: false,
    mode: 'threads',
    groupId: 0,
    threadId: 0,
    currentThread: null,
    forumData: null,
    forumsList: null,
    threadsPage: 0,
    openedThreads: null,
    threadsReload: 0,
    threadStart: { openCount: 0, pageIndex: 0, scrollIndex: 0, messages: null },
    compose: null,
    settings: null,
    denied: null
}));
