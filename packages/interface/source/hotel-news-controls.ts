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

interface HotelNewsCommands {
  readonly requestHotelPromotions: () => void;
  readonly requestBonusRare: () => void;
  readonly checkBadgeRequest: (requestCode: string) => void;
  readonly requestBadge: (requestCode: string) => void;
  readonly requestLimitedRelease: () => void;
}

export interface HotelNewsControls {
  readonly hotelNews: HotelNews;
  readonly commands: HotelNewsCommands;
  readonly colors: NewsColors | undefined;
  readonly describeRare: (className: string) => Promise<RareDescription | undefined>;
}
