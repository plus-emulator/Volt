import {
  encodeChangeForumSettings,
  encodeChangeForumThread,
  encodeCountUnreadForums,
  encodeMarkForumRead,
  encodeModerateForumMessage,
  encodeModerateForumThread,
  encodePostInForum,
  encodeRequestForum,
  encodeRequestForumMessages,
  encodeRequestForums,
  encodeRequestForumThreads,
  type IncomingPacket,
} from '@volt/protocol';
import {
  FORUM_AUDIENCES,
  type ForumListName,
  type ForumMessage,
  type ForumRules,
  type Forums,
  type ForumThread,
  type ListedForum,
  type OpenForum,
} from '@volt/world';
import type { ForumsWorld } from './apply-forums-packet.ts';
import { FORUM_LISTS, FORUM_PAGE_SIZE, VISIBILITY_NUMBERS } from './forum-numbers.ts';
import type { PacketSender } from './packet-sender.ts';

const NEW_THREAD = 0;
const NO_GROUP = 0;

const writeLines = (text: string): string => text.replaceAll('\n', '\r');

export class ForumCommands {
  readonly #forums: Forums;
  readonly #openForum: OpenForum;
  readonly #send: PacketSender;

  constructor({ forums, openForum }: ForumsWorld, send: PacketSender) {
    this.#forums = forums;
    this.#openForum = openForum;
    this.#send = send;
  }

  readonly countUnread = (): void => {
    this.#send(encodeCountUnreadForums());
  };

  readonly browse = (): void => {
    this.#openForum.choose(undefined);
    this.#forums.open();
  };

  readonly close = (): void => {
    this.#openForum.choose(undefined);
    this.#forums.close();
  };

  readonly requestList = (list: ForumListName, pageNumber: number): void => {
    const listNumber = FORUM_LISTS.indexOf(list);
    this.#send(encodeRequestForums({ listNumber, start: pageNumber * FORUM_PAGE_SIZE, count: FORUM_PAGE_SIZE }));
  };

  readonly open = (groupId: number): void => {
    this.#openForum.choose(groupId);
    this.#forums.open();
    this.requestThreads(0);
  };

  readonly requestThreads = (pageNumber: number): void => {
    const groupId = this.#groupId;
    this.#send(encodeRequestForum({ groupId }));
    this.#send(encodeRequestForumThreads({ groupId, start: pageNumber * FORUM_PAGE_SIZE, count: FORUM_PAGE_SIZE }));
  };

  readonly leaveThread = (): void => {
    this.#openForum.leaveThread();
    this.requestThreads(this.#openForum.threadPage?.pageNumber ?? 0);
  };

  readonly requestMessage = (position: number): void => {
    const pageNumber = Math.floor(position / FORUM_PAGE_SIZE);
    const threadId = this.#openForum.openThread?.thread.id;
    if (threadId === undefined || !this.#openForum.askPage(pageNumber)) return;
    const start = pageNumber * FORUM_PAGE_SIZE;
    this.#send(encodeRequestForumMessages({ groupId: this.#groupId, threadId, start, count: FORUM_PAGE_SIZE }));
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

  readonly changeRules = ({ moderators, readers, repliers, starters }: ForumRules): void => {
    this.#send(
      encodeChangeForumSettings({
        groupId: this.#groupId,
        readers: FORUM_AUDIENCES.indexOf(readers),
        repliers: FORUM_AUDIENCES.indexOf(repliers),
        starters: FORUM_AUDIENCES.indexOf(starters),
        moderators: FORUM_AUDIENCES.indexOf(moderators),
      }),
    );
  };

  readonly markRead = (forums: readonly ListedForum[]): void => {
    for (const { groupId, lastMessageId } of forums) this.#markRead(groupId, lastMessageId, true);
    this.countUnread();
    if (this.#openForum.groupId === undefined) this.requestList('own', this.#forums.page?.pageNumber ?? 0);
    else this.requestThreads(this.#openForum.threadPage?.pageNumber ?? 0);
  };

  follow(packet: IncomingPacket): void {
    if (packet.kind === 'forumReplySent' || packet.kind === 'forumThreadStarted') this.#recount(packet.groupId);
    if (packet.kind === 'forumMessagesListed') this.#see(packet.groupId, packet.messages.at(-1)?.id ?? 0);
    if (packet.kind === 'forumReplySent') this.#see(packet.groupId, packet.message.id);
    if (packet.kind === 'forumThreadStarted') this.#see(packet.groupId, packet.thread.lastMessageId);
  }

  #recount(groupId: number): void {
    if (groupId === this.#openForum.groupId) this.#send(encodeRequestForum({ groupId }));
  }

  #see(groupId: number, messageId: number): void {
    const { forum } = this.#openForum;
    if (forum?.groupId !== groupId || messageId <= forum.lastMessageId - forum.unreadCount) return;
    this.#markRead(groupId, messageId, false);
    this.countUnread();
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
