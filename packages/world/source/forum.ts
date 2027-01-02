export const FORUM_AUDIENCES = ['everyone', 'members', 'administrators', 'owner'] as const;

export type ForumAudience = (typeof FORUM_AUDIENCES)[number];

type ForumTask = 'read' | 'reply' | 'start' | 'moderate' | 'report';

export type ForumRefusal = 'not_member' | 'not_admin' | 'not_owner';

export const FORUM_PAGE_SIZE = 20;

export const FORUM_LIST_NUMBERS = { active: 0, popular: 1, own: 2 } as const;

export type ForumListName = keyof typeof FORUM_LIST_NUMBERS;

export type ForumVisibility = 'visible' | 'hidden' | 'removed';

export interface ForumRules {
  readonly readers: ForumAudience;
  readonly repliers: ForumAudience;
  readonly starters: ForumAudience;
  readonly moderators: ForumAudience;
}

interface LastMessage {
  readonly messageCount: number;
  readonly unreadCount: number;
  readonly lastMessageId: number;
  readonly lastAuthorId: number;
  readonly lastAuthorName: string;
  readonly lastMessageAt: number;
}

export interface ListedForum extends LastMessage {
  readonly groupId: number;
  readonly name: string;
  readonly description: string;
  readonly badge: string;
  readonly score: number;
  readonly threadCount: number;
}

export interface Forum extends ListedForum {
  readonly rules: ForumRules;
  readonly refusals: Readonly<Record<ForumTask, ForumRefusal | undefined>>;
  readonly canChangeRules: boolean;
  readonly isStaff: boolean;
}

export interface ForumPage {
  readonly list: ForumListName;
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly forums: readonly ListedForum[];
}

interface ForumPost {
  readonly id: number;
  readonly authorId: number;
  readonly authorName: string;
  readonly visibility: ForumVisibility;
  readonly moderatorName: string;
}

export interface ForumThread extends ForumPost, LastMessage {
  readonly title: string;
  readonly startedAt: number;
  readonly isPinned: boolean;
  readonly isLocked: boolean;
}

export interface ForumThreadPage {
  readonly pageNumber: number;
  readonly threads: readonly ForumThread[];
}

export interface ForumMessage extends ForumPost {
  readonly position: number;
  readonly authorFigure: string;
  readonly authorMessageCount: number;
  readonly sentAt: number;
  readonly text: string;
}

export interface ForumMessagePage {
  readonly pageNumber: number;
  readonly messages: readonly ForumMessage[];
}
