import type { HotelNews } from '@volt/world';

interface RareDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export interface NewsColors {
  readonly textColor: string;
  readonly etchingColor: string;
  readonly etchingSide: 'top' | 'bottom';
}

export interface HotelNewsControls {
  readonly hotelNews: HotelNews;
  readonly colors: NewsColors | undefined;
  readonly requestPromotions: () => void;
  readonly requestBonusRare: () => void;
  readonly describeRare: (className: string) => Promise<RareDescription | undefined>;
}
