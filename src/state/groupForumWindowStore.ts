import type { ExtendedForumData, ForumData, GuildForumThread } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

/** ForumsListData: one answer to GetForumsList, as the forum window shows it. */
export interface GroupForumsListData {
    listCode: number;
    totalAmount: number;
    startIndex: number;
    forums: ForumData[];
}

export type GroupForumMode = 'threads' | 'thread' | 'list';
export type GroupForumCompose = { kind: 'thread' } | { kind: 'reply'; threadId: number; subject: string; quote?: string; quoteSeq: number };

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
    threadStart: { pageIndex: number; scrollIndex: number };
    compose: GroupForumCompose | null;
    isSettingsOpen: boolean;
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
    threadStart: { pageIndex: 0, scrollIndex: 0 },
    compose: null,
    isSettingsOpen: false,
    denied: null
}));
