export type WidgetElement =
  | { readonly kind: 'title' | 'caption' | 'subcaption' | 'text' | 'goalTimer'; readonly text: string }
  | { readonly kind: 'timer'; readonly text: string; readonly endsAt: string }
  | { readonly kind: 'picture'; readonly path: string }
  | { readonly kind: 'badge'; readonly text: string; readonly badgeCode: string }
  | { readonly kind: 'link' | 'button'; readonly text: string; readonly link: string }
  | { readonly kind: 'competitionRoom'; readonly text: string; readonly competitionCode: string }
  | {
      readonly kind: 'enterRoom';
      readonly text: string;
      readonly enteredText: string;
      readonly competitionCode: string;
    }
  | { readonly kind: 'onlineGoal'; readonly code: string; readonly badgeCode: string }
  | { readonly kind: 'dailyQuest' | 'goalScore' | 'onlineMeter' | 'spacing' };

interface WidgetPlace {
  readonly slot: number;
  readonly startsAt?: string;
  readonly endsAt?: string;
}

export type HotelWidget = WidgetPlace &
  (
    | { readonly kind: 'communityGoal'; readonly shopPage?: string }
    | { readonly kind: 'teamGoal' | 'goalVote' | 'goalPrizes' | 'dailyQuest' }
    | { readonly kind: 'hallOfFame'; readonly goalCode: string; readonly competitionCode?: string }
    | { readonly kind: 'custom'; readonly elements: readonly WidgetElement[] }
  );
