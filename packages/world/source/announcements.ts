import type { FriendRefusal } from './friends.ts';
import type { GroupNews } from './group.ts';
import type { PetNews } from './pet-news.ts';
import type { ProgressNews } from './progress.ts';
import type { WiredRewardResult } from './wired-reward.ts';
import type { ReportNews, ReportVerdict } from './reports.ts';
import { Subscribable } from './subscribable.ts';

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
}

export type Announcement =
  | HotelMessage
  | {
      readonly kind: 'notice';
      readonly text: string;
      readonly imageUrl: string | undefined;
      readonly onPress: (() => void) | undefined;
    }
  | { readonly kind: 'dailyMessages'; readonly texts: readonly string[] }
  | { readonly kind: 'closing'; readonly minutes: number }
  | { readonly kind: 'respected'; readonly respectCount: number }
  | { readonly kind: 'itemReceived'; readonly giverName: string; readonly itemId: number }
  | { readonly kind: 'renamed'; readonly name: string }
  | { readonly kind: 'friendOnline'; readonly name: string; readonly figure: string }
  | { readonly kind: 'clubGiftsReady'; readonly giftCount: number }
  | { readonly kind: 'friendRefused'; readonly reason: FriendRefusal }
  | { readonly kind: 'muted'; readonly seconds: number }
  | { readonly kind: 'report'; readonly news: ReportNews }
  | { readonly kind: 'reportAnswered'; readonly verdict: ReportVerdict }
  | { readonly kind: 'achieved'; readonly badgeCode: string }
  | { readonly kind: 'pet'; readonly news: PetNews }
  | { readonly kind: 'group'; readonly news: GroupNews; readonly name: string }
  | { readonly kind: 'wiredReward'; readonly result: WiredRewardResult }
  | { readonly kind: 'progress'; readonly news: ProgressNews; readonly subject: string };

export class Announcements extends Subscribable {
  #shown: readonly Announcement[] = [];

  get shown(): readonly Announcement[] {
    return this.#shown;
  }

  add(announcement: Announcement): void {
    this.#replace([...this.#shown, announcement]);
  }

  readonly dismiss = (announcement: Announcement): void => {
    this.#replace(this.#shown.filter((shown) => shown !== announcement));
  };

  #replace(announcements: readonly Announcement[]): void {
    this.#shown = announcements;
    this.announce();
  }
}
