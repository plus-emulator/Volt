import type {
  ForumMessage as MessageEntry,
  ForumMessagesListedPacket,
  ForumOpenedPacket,
  ForumsListedPacket,
  ForumThread as ThreadEntry,
  Forum as ForumEntry,
} from '@volt/protocol';
import {
  type Forum,
  FORUM_AUDIENCES,
  FORUM_LIST_NUMBERS,
  FORUM_PAGE_SIZE,
  type ForumAudience,
  type ForumListName,
  type ForumMessage,
  type ForumMessagePage,
  type ForumPage,
  type ForumRefusal,
  type ForumThread,
  type ForumVisibility,
  type ListedForum,
} from '@volt/world';
import { addSeconds } from './add-seconds.ts';
import { VISIBILITY_NUMBERS } from './forum-numbers.ts';

const readMoment = (secondsAgo: number): number => addSeconds(Date.now(), -secondsAgo);

const readAudience = (audience: number): ForumAudience => FORUM_AUDIENCES[audience] ?? 'owner';

const readList = (listNumber: number): ForumListName => {
  if (listNumber === FORUM_LIST_NUMBERS.active) return 'active';
  return listNumber === FORUM_LIST_NUMBERS.popular ? 'popular' : 'own';
};

const readVisibility = (visibility: number): ForumVisibility => {
  if (visibility === VISIBILITY_NUMBERS.removed) return 'removed';
  return visibility === VISIBILITY_NUMBERS.hidden ? 'hidden' : 'visible';
};

const readRefusal = (refusal: string): ForumRefusal | undefined => {
  if (refusal === '') return undefined;
  return refusal === 'not_member' || refusal === 'not_admin' ? refusal : 'not_owner';
};

const readListedForum = (entry: ForumEntry): ListedForum => ({
  groupId: entry.groupId,
  name: entry.name,
  description: entry.description,
  badge: entry.badge,
  score: entry.score,
  threadCount: entry.threadCount,
  messageCount: entry.messageCount,
  unreadCount: entry.unreadCount,
  lastMessageId: entry.lastMessageId,
  lastAuthorId: entry.lastAuthorId,
  lastAuthorName: entry.lastAuthorName,
  lastMessageAt: readMoment(entry.secondsSinceLast),
});

export const readForumPage = ({ forumCount, forums, listNumber, start }: ForumsListedPacket): ForumPage => ({
  list: readList(listNumber),
  pageNumber: Math.floor(start / FORUM_PAGE_SIZE),
  pageCount: Math.ceil(forumCount / FORUM_PAGE_SIZE),
  forums: forums.map(readListedForum),
});

export const readForum = (packet: ForumOpenedPacket): Forum => ({
  ...readListedForum(packet.forum),
  rules: {
    readers: readAudience(packet.readers),
    repliers: readAudience(packet.repliers),
    starters: readAudience(packet.starters),
    moderators: readAudience(packet.moderators),
  },
  refusals: {
    read: readRefusal(packet.readRefusal),
    reply: readRefusal(packet.replyRefusal),
    start: readRefusal(packet.startRefusal),
    moderate: readRefusal(packet.moderateRefusal),
    report: readRefusal(packet.reportRefusal),
  },
  canChangeRules: packet.canChangeSettings,
  isStaff: packet.isStaff,
});

export const readForumThread = (entry: ThreadEntry): ForumThread => ({
  id: entry.id,
  authorId: entry.authorId,
  authorName: entry.authorName,
  title: entry.title,
  startedAt: readMoment(entry.secondsSinceStart),
  isPinned: entry.isPinned,
  isLocked: entry.isLocked,
  messageCount: entry.messageCount,
  unreadCount: entry.unreadCount,
  lastMessageId: entry.lastMessageId,
  lastAuthorId: entry.lastAuthorId,
  lastAuthorName: entry.lastAuthorName,
  lastMessageAt: readMoment(entry.secondsSinceLast),
  visibility: readVisibility(entry.visibility),
  moderatorName: entry.moderatorName,
});

export const readForumMessage = (entry: MessageEntry): ForumMessage => ({
  id: entry.id,
  position: entry.position,
  authorId: entry.authorId,
  authorName: entry.authorName,
  authorFigure: entry.authorFigure,
  authorMessageCount: entry.authorMessageCount,
  sentAt: readMoment(entry.secondsAgo),
  text: entry.text,
  visibility: readVisibility(entry.visibility),
  moderatorName: entry.moderatorName,
});

export const readForumMessagePage = ({ messages, start }: ForumMessagesListedPacket): ForumMessagePage => ({
  pageNumber: Math.floor(start / FORUM_PAGE_SIZE),
  messages: messages.map(readForumMessage),
});
