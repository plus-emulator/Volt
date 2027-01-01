import { encodeCountUnreadForums } from '@volt/protocol';
import {
  encodeChangeForumSettings,
  encodeChangeForumThread,
  encodeMarkForumRead,
  encodeModerateForumMessage,
  encodeModerateForumThread,
  encodePostInForum,
  encodeRequestForum,
  encodeRequestForumMessages,
  encodeRequestForums,
  encodeRequestForumThreads,
} from '@volt/protocol/panel-packets.ts';
import {
  FORUM_AUDIENCES,
  FORUM_LIST_NUMBERS,
  type ForumListName,
  type ForumMessage,
  type ForumRules,
  type Forums,
  type ForumThread,
  type OpenForum,
} from '@volt/world';
import type { ForumsWorld } from './apply-forums-packet.ts';
import { FORUM_PAGE_SIZE, VISIBILITY_NUMBERS } from './forum-numbers.ts';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const NEW_THREAD = 0;
const NO_GROUP = 0;

type StartedThread = Pick<ForumThread, 'id' | 'lastMessageId' | 'messageCount'>;

const writeLines = (text: string): string => text.replaceAll('\n', '\r');

export class ForumCommands {
  static readonly follow = createPanelApplier<ForumCommands>({
    forumReplySent: (forums, { message, threadId }) => forums.#showReply(threadId, message.position),
    forumThreadStarted: (forums, { groupId, thread }) => forums.#showNewThread(groupId, thread),
  });
  readonly #forums: Forums;
  readonly #openForum: OpenForum;
  readonly #send: PacketSender;

  constructor({ forums, openForum }: ForumsWorld, send: PacketSender) {
    this.#forums = forums;
    this.#openForum = openForum;
    this.#send = send;
  }

  readonly browse = (list: ForumListName = 'own', pageNumber = 0): void => {
    this.#choose(undefined);
    this.#forums.open();
    const listNumber = FORUM_LIST_NUMBERS[list];
    this.#send(encodeRequestForums({ listNumber, start: pageNumber * FORUM_PAGE_SIZE, count: FORUM_PAGE_SIZE }));
  };

  readonly close = (): void => {
    this.#choose(undefined);
    this.#forums.close();
  };

  readonly open = (groupId: number): void => {
    this.#choose(groupId);
    this.#forums.open();
    this.requestThreads(0);
  };

  readonly requestThreads = (pageNumber: number): void => {
    const groupId = this.#groupId;
    this.#send(encodeRequestForum({ groupId }));
    this.#send(encodeRequestForumThreads({ groupId, start: pageNumber * FORUM_PAGE_SIZE, count: FORUM_PAGE_SIZE }));
  };

  readonly openThread = (thread: ForumThread): void => {
    this.#openForum.enterThread(thread);
    const firstUnread = Math.min(thread.messageCount - thread.unreadCount, thread.messageCount - 1);
    this.requestMessages(Math.floor(firstUnread / FORUM_PAGE_SIZE));
  };

  readonly requestMessages = (pageNumber: number): void => {
    const threadId = this.#openForum.openThread?.thread.id;
    if (threadId === undefined) return;
    const start = pageNumber * FORUM_PAGE_SIZE;
    this.#send(encodeRequestForumMessages({ groupId: this.#groupId, threadId, start, count: FORUM_PAGE_SIZE }));
  };

  readonly leaveThread = (): void => {
    this.#openForum.leaveThread();
    this.requestThreads(this.#openForum.threadPage?.pageNumber ?? 0);
  };

  readonly startThread = (title: string, text: string): void => {
    this.#send(encodePostInForum({ groupId: this.#groupId, threadId: NEW_THREAD, title, text: writeLines(text) }));
  };

  readonly reply = (threadId: number, text: string): void => {
    this.#send(encodePostInForum({ groupId: this.#groupId, threadId, title: '', text: writeLines(text) }));
  };

  readonly changeThread = ({ id, isLocked, isPinned }: Pick<ForumThread, 'id' | 'isLocked' | 'isPinned'>): void => {
    this.#send(encodeChangeForumThread({ groupId: this.#groupId, threadId: id, isPinned, isLocked }));
  };

  readonly moderateThread = ({ id, visibility }: ForumThread): void => {
    const nextVisibility = this.#chooseVisibility(visibility);
    this.#send(encodeModerateForumThread({ groupId: this.#groupId, threadId: id, visibility: nextVisibility }));
  };

  readonly moderateMessage = (threadId: number, { id, visibility }: ForumMessage): void => {
    const nextVisibility = this.#chooseVisibility(visibility);
    this.#send(
      encodeModerateForumMessage({ groupId: this.#groupId, threadId, messageId: id, visibility: nextVisibility }),
    );
  };

  readonly changeRules = (groupId: number, { moderators, readers, repliers, starters }: ForumRules): void => {
    this.#send(
      encodeChangeForumSettings({
        groupId,
        readers: FORUM_AUDIENCES.indexOf(readers),
        repliers: FORUM_AUDIENCES.indexOf(repliers),
        starters: FORUM_AUDIENCES.indexOf(starters),
        moderators: FORUM_AUDIENCES.indexOf(moderators),
      }),
    );
  };

  readonly markListRead = (): void => {
    for (const { groupId, lastMessageId, unreadCount } of this.#forums.page?.forums ?? []) {
      if (unreadCount > 0) this.#markRead(groupId, lastMessageId, true);
    }
    this.#countUnread();
    this.close();
  };

  readonly markForumRead = (): void => {
    const { forum, lastReadId } = this.#openForum;
    if (forum) this.#markRead(forum.groupId, Math.max(forum.lastMessageId, lastReadId), true);
    this.#countUnread();
    const { page } = this.#forums;
    if (page) this.browse(page.list, page.pageNumber);
    else this.close();
  };

  #showReply(threadId: number, position: number): void {
    if (threadId !== this.#openForum.openThread?.thread.id) return;
    this.requestMessages(Math.floor(position / FORUM_PAGE_SIZE));
  }

  #showNewThread(groupId: number, { id, lastMessageId, messageCount }: StartedThread): void {
    if (groupId !== this.#openForum.groupId) return;
    this.#openForum.markRead(id, messageCount, lastMessageId);
    this.#openForum.leaveThread();
    this.requestThreads(0);
  }

  #choose(groupId: number | undefined): void {
    const { forum, lastReadId } = this.#openForum;
    if (forum && lastReadId > forum.lastMessageId - forum.unreadCount) {
      this.#markRead(forum.groupId, lastReadId, false);
      this.#countUnread();
    }
    this.#openForum.choose(groupId);
  }

  #countUnread(): void {
    this.#send(encodeCountUnreadForums());
  }

  #markRead(groupId: number, messageId: number, isWholeForum: boolean): void {
    this.#send(encodeMarkForumRead({ forumCount: 1, groupId, messageId, isWholeForum }));
  }

  #chooseVisibility(visibility: ForumThread['visibility']): number {
    if (visibility !== 'visible') return VISIBILITY_NUMBERS.visible;
    return this.#openForum.forum?.isStaff ? VISIBILITY_NUMBERS.removed : VISIBILITY_NUMBERS.hidden;
  }

  get #groupId(): number {
    return this.#openForum.groupId ?? NO_GROUP;
  }
}
