import type { HotelNews } from '@volt/world';
import type { LinkControls } from './link-controls.ts';

interface RareDescription {
  readonly title: string;
  readonly iconUrl: string;
}

export interface HotelNewsColors {
  readonly textColor: string;
  readonly etchingColor: string;
  readonly etchingSide: 'top' | 'bottom';
}

export interface HotelNewsControls {
  readonly hotelNews: HotelNews;
  readonly colors: HotelNewsColors;
  readonly request: () => void;
  readonly describeRare: (className: string) => Promise<RareDescription | undefined>;
  readonly links: LinkControls;
  readonly locateImage: (path: string) => string;
}
