import type { Forums, OpenForum } from '@volt/world';
import { FORUM_PAGE_SIZE } from './forum-numbers.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';
import { readForum, readForumMessage, readForumPage, readForumThread } from './read-forum.ts';

export interface ForumsWorld {
  readonly forums: Forums;
  readonly openForum: OpenForum;
}

const FORUMS_PACKET_APPLIERS: PacketAppliers<ForumsWorld> = {
  forumsListed: ({ forums }, packet) => forums.showPage(readForumPage(packet)),
  unreadForumsCounted: ({ forums }, { unreadCount }) => forums.countUnread(unreadCount),
  forumOpened: ({ openForum }, packet) => openForum.describe(readForum(packet)),
  forumThreadsListed: ({ openForum }, { groupId, start, threads }) =>
    openForum.listThreads(groupId, {
      pageNumber: Math.floor(start / FORUM_PAGE_SIZE),
      threads: threads.map(readForumThread),
    }),
  forumThreadChanged: ({ openForum }, { groupId, thread }) => openForum.changeThread(groupId, readForumThread(thread)),
  forumThreadStarted: ({ forums, openForum }, { groupId, thread }) => {
    forums.pausePosting();
    if (groupId === openForum.groupId) openForum.enterThread(readForumThread(thread));
  },
  forumMessagesListed: ({ openForum }, { messages, threadId }) =>
    openForum.addMessages(threadId, messages.map(readForumMessage)),
  forumReplySent: ({ forums, openForum }, { message, threadId }) => {
    forums.pausePosting();
    openForum.addReply(threadId, readForumMessage(message));
  },
  forumMessageChanged: ({ openForum }, { message, threadId }) =>
    openForum.addMessages(threadId, [readForumMessage(message)]),
};

export const applyForumsPacket = <Kind extends keyof PacketByKind>(
  world: ForumsWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => FORUMS_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
