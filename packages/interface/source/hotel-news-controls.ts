import type { HotelNews } from '@volt/world';

interface RareDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export interface HotelNewsControls {
  readonly hotelNews: HotelNews;
  readonly request: () => void;
  readonly describeRare: (className: string) => Promise<RareDescription | undefined>;
  readonly followLink: (link: string) => void;
  readonly locateImage: (path: string) => string;
}
