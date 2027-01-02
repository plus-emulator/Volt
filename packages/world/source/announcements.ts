import type { FriendLimits } from './friends.ts';
import { isAlert, isBlockingAlert, isNotice, isPlayOnAlert } from './announcement-kinds.ts';
import type { ArrivalNews } from './arrival-news.ts';
import type { ForumRefusal } from './forum.ts';
import type { GroupNews } from './group.ts';
import type { PetNews } from './pet-news.ts';
import type { ProgressNews } from './progress.ts';
import type { ReportNews, ReportVerdict } from './reports.ts';
import type { Requirement } from './requirement.ts';
import { Subscribable } from './subscribable.ts';
import type { TreasureHuntNews } from './treasure-hunt.ts';
import type { ChestNews } from './wired-chests.ts';

export interface HotelMessage {
  readonly kind: 'message';
  readonly topic: string;
  readonly title: string;
  readonly text: string;
  readonly linkUrl: string;
  readonly linkTitle: string;
  readonly image?: string;
  readonly isFading?: boolean;
  readonly alertStyle?: string;
  readonly isFromModerator?: boolean;
}

export type RefusedAction =
  | 'befriending'
  | 'following'
  | 'groupEditing'
  | 'groupJoining'
  | 'membershipChange'
  | 'nesting'
  | 'trading'
  | 'wiredTrading';

export type WiredMenuRefusal = 'changeFailed' | 'ownerOnly';

export type WiredNews =
  | 'copied'
  | 'saved'
  | 'pastedInto'
  | 'pasteRefused'
  | 'tooManyHolders'
  | 'playTestActive'
  | 'playTestStarted'
  | 'playTestEnded'
  | WiredMenuRefusal;

export type Announcement =
  | HotelMessage
  | {
      readonly kind: 'notice';
      readonly text: string;
      readonly imageUrl: string | undefined;
      readonly onPress: (() => void) | undefined;
    }
  | { readonly kind: 'chestNews'; readonly news: ChestNews }
  | { readonly kind: 'clicksChanged'; readonly isIgnored: boolean }
  | { readonly kind: 'clicksPausable' }
  | { readonly kind: 'wired'; readonly news: WiredNews }
  | { readonly kind: 'dailyMessages'; readonly texts: readonly string[] }
  | { readonly kind: 'closing'; readonly minutes: number; readonly closedMinutes?: number }
  | { readonly kind: 'itemReceived'; readonly giverName: string; readonly itemId: number }
  | { readonly kind: 'renamed'; readonly name: string }
  | { readonly kind: 'requirementMissed'; readonly requirement: Requirement }
  | { readonly kind: 'friendOnline'; readonly friendId: number; readonly name: string; readonly figure: string }
  | { readonly kind: 'clubGiftsReady'; readonly giftCount: number }
  | { readonly kind: 'friendInSameRoom' }
  | { readonly kind: 'contractRefused' }
  | { readonly kind: 'limitedEditionSoldOut' }
  | { readonly kind: 'purchaseForbidden'; readonly isClubNeeded: boolean }
  | { readonly kind: 'friendMeeting'; readonly isFound: boolean }
  | ({ readonly kind: 'friendListFull' } & FriendLimits)
  | {
      readonly kind: 'refused';
      readonly action: RefusedAction;
      readonly reason: number;
      readonly playerName?: string;
    }
  | { readonly kind: 'discRefused' }
  | { readonly kind: 'forumClosed'; readonly refusal: ForumRefusal }
  | { readonly kind: 'teleportersPaired'; readonly isPaired: boolean }
  | { readonly kind: 'tradeCancelled' }
  | { readonly kind: 'tradeCompleted' }
  | { readonly kind: 'questExpired' }
  | { readonly kind: 'scratchRefused'; readonly requiredDays: number; readonly accountDays: number }
  | { readonly kind: 'serverFailed'; readonly errorCode: number }
  | { readonly kind: 'muted'; readonly seconds: number }
  | { readonly kind: 'report'; readonly news: ReportNews }
  | { readonly kind: 'reportSent'; readonly text: string }
  | { readonly kind: 'reportReplied'; readonly text: string }
  | { readonly kind: 'reportingDisabled'; readonly linkUrl: string }
  | { readonly kind: 'reportAnswered'; readonly verdict: ReportVerdict; readonly text: string }
  | { readonly kind: 'achieved'; readonly badgeCode: string; readonly category: string }
  | { readonly kind: 'blockChanged'; readonly isBlocked: boolean }
  | { readonly kind: 'arrived'; readonly news: ArrivalNews }
  | { readonly kind: 'pet'; readonly news: PetNews }
  | { readonly kind: 'treasureHunt'; readonly news: TreasureHuntNews }
  | { readonly kind: 'group'; readonly news: GroupNews }
  | { readonly kind: 'wiredReward'; readonly result: number | undefined }
  | { readonly kind: 'progress'; readonly news: ProgressNews };

const MOST_WAITING = 30;

const hasSameContent = (first: Announcement, second: Announcement): boolean =>
  JSON.stringify(first) === JSON.stringify(second);

const dropOldest = (waiting: readonly Announcement[]): readonly Announcement[] => {
  const [, nextAlert] = waiting.filter(isBlockingAlert);
  const droppedNotice = waiting.find((waits) => isNotice(waits) && waits.kind !== 'clicksPausable');
  const dropped = droppedNotice ?? nextAlert ?? waiting[0];
  return waiting.filter((announcement) => announcement !== dropped);
};

export class Announcements extends Subscribable {
  #shown: readonly Announcement[] = [];

  get shown(): readonly Announcement[] {
    return this.#shown;
  }

  add(announcement: Announcement): void {
    const isWaiting = isAlert(announcement) && this.#shown.some((shown) => hasSameContent(shown, announcement));
    if (isWaiting) return;
    const others = isPlayOnAlert(announcement)
      ? this.#shown.filter(({ kind }) => kind !== announcement.kind)
      : this.#shown;
    const kept = others.length < MOST_WAITING ? others : dropOldest(others);
    this.#replace([...kept, announcement]);
  }

  dismiss(announcement: Announcement): void {
    this.#replace(this.#shown.filter((shown) => shown !== announcement));
  }

  #replace(announcements: readonly Announcement[]): void {
    this.#shown = announcements;
    this.announce();
  }
}
