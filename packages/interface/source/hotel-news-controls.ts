import type { HotelNews } from '@volt/world';
import type { LinkControls } from './link-controls.ts';

interface RareDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export interface HotelNewsControls {
  readonly hotelNews: HotelNews;
  readonly colors: unknown;
  readonly requestPromotions: () => void;
  readonly requestBonusRare: () => void;
  readonly describeRare: (className: string) => Promise<RareDescription | undefined>;
  readonly links: LinkControls;
  readonly locateImage: (path: string) => string;
}
