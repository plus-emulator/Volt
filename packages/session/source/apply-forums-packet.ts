import type { Announcements, Forums, OpenForum } from '@volt/world';
import { FORUM_PAGE_SIZE } from './forum-numbers.ts';
import { createPanelApplier } from './packet-appliers.ts';
import { readForum, readForumMessage, readForumMessagePage, readForumPage, readForumThread } from './read-forum.ts';

export interface ForumsWorld {
  readonly forums: Forums;
  readonly openForum: OpenForum;
}

interface AnnouncedForumsWorld extends ForumsWorld {
  readonly announcements: Announcements;
}

export const applyForumsPacket = createPanelApplier<AnnouncedForumsWorld>({
  forumsListed: ({ forums }, packet) => forums.showPage(readForumPage(packet)),
  forumOpened: ({ announcements, forums, openForum }, packet) => {
    const forum = readForum(packet);
    if (!forum.refusals.read || forum.groupId !== openForum.groupId) {
      openForum.describe(forum);
      return;
    }
    openForum.choose(undefined);
    if (!forums.page) forums.close();
    announcements.add({ kind: 'forumClosed', refusal: forum.refusals.read });
  },
  forumThreadsListed: ({ openForum }, { groupId, start, threads }) =>
    openForum.listThreads(groupId, {
      pageNumber: Math.floor(start / FORUM_PAGE_SIZE),
      threads: threads.map(readForumThread),
    }),
  forumThreadChanged: ({ openForum }, { groupId, thread }) => openForum.changeThread(groupId, readForumThread(thread)),
  forumThreadStarted: ({ forums }) => forums.pausePosting(),
  forumMessagesListed: ({ openForum }, packet) => openForum.showMessages(packet.threadId, readForumMessagePage(packet)),
  forumReplySent: ({ forums }) => forums.pausePosting(),
  forumMessageChanged: ({ openForum }, { message, threadId }) =>
    openForum.changeMessage(threadId, readForumMessage(message)),
});
