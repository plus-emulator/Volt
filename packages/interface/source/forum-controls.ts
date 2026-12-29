import type { ForumListName, ForumMessage, ForumRules, Forums, ForumThread, ListedForum, OpenForum } from '@volt/world';

interface ForumCommands {
  readonly browse: () => void;
  readonly close: () => void;
  readonly requestList: (list: ForumListName, pageNumber: number) => void;
  readonly open: (groupId: number) => void;
  readonly requestThreads: (pageNumber: number) => void;
  readonly leaveThread: () => void;
  readonly requestMessage: (position: number) => void;
  readonly startThread: (title: string, text: string) => void;
  readonly reply: (threadId: number, text: string) => void;
  readonly changeThread: (thread: Pick<ForumThread, 'id' | 'isLocked' | 'isPinned'>) => void;
  readonly moderateThread: (thread: ForumThread) => void;
  readonly moderateMessage: (threadId: number, message: ForumMessage) => void;
  readonly changeRules: (rules: ForumRules) => void;
  readonly markRead: (forums: readonly ListedForum[]) => void;
}

export interface ForumControls {
  readonly forums: Forums;
  readonly openForum: OpenForum;
  readonly commands: ForumCommands;
}
