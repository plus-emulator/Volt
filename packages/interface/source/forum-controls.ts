import type { ForumListName, ForumMessage, ForumRules, Forums, ForumThread, OpenForum } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

interface ForumCommands {
  readonly requestList: (list: ForumListName, pageNumber: number) => void;
  readonly openForum: (groupId: number) => void;
  readonly leave: () => void;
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

export interface ForumWindow {
  readonly isOpen: Accessor<boolean>;
  readonly open: (groupId: number) => void;
  readonly browse: (list?: ForumListName, pageNumber?: number) => void;
  readonly close: () => void;
}

interface ForumStores {
  readonly forums: Forums;
  readonly openForum: OpenForum;
}

export interface ForumControls extends ForumStores {
  readonly commands: ForumCommands;
  readonly forumWindow: ForumWindow;
  readonly openHelp: (() => void) | undefined;
}

export const createForumWindow = (
  { forums, openForum }: ForumStores,
  commands: Pick<ForumCommands, 'leave' | 'openForum' | 'requestList'>,
): ForumWindow => {
  const [isOpen, setIsOpen] = createSignal(false);
  openForum.subscribe((change) => {
    if (change === 'refused' && !forums.page) setIsOpen(false);
  });
  return {
    isOpen,
    open: (groupId) => {
      commands.openForum(groupId);
      setIsOpen(true);
    },
    browse: (list = 'own', pageNumber = 0) => {
      commands.requestList(list, pageNumber);
      setIsOpen(true);
    },
    close: () => {
      commands.leave();
      setIsOpen(false);
    },
  };
};
