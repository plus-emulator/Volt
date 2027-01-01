import type { ForumListName, ForumMessage, ForumRules, Forums, ForumThread, OpenForum } from '@volt/world';

interface ForumCommands {
  readonly browse: (list?: ForumListName, pageNumber?: number) => void;
  readonly close: () => void;
  readonly open: (groupId: number) => void;
  readonly requestThreads: (pageNumber: number) => void;
  readonly openThread: (thread: ForumThread) => void;
  readonly requestMessages: (pageNumber: number) => void;
  readonly leaveThread: () => void;
  readonly startThread: (title: string, text: string) => void;
  readonly reply: (threadId: number, text: string) => void;
  readonly changeThread: (thread: Pick<ForumThread, 'id' | 'isLocked' | 'isPinned'>) => void;
  readonly moderateThread: (thread: ForumThread) => void;
  readonly moderateMessage: (threadId: number, message: ForumMessage) => void;
  readonly changeRules: (groupId: number, rules: ForumRules) => void;
  readonly markListRead: () => void;
  readonly markForumRead: () => void;
}

export interface ForumControls {
  readonly forums: Forums;
  readonly openForum: OpenForum;
  readonly commands: ForumCommands;
  readonly openHelp: (() => void) | undefined;
}
