import type { CampaignTexts } from '../campaign-texts.ts';
import type { HotelControls } from '../hotel-controls.ts';

export type WidgetControls = Pick<
  HotelControls,
  'badges' | 'campaigns' | 'links' | 'locateImage' | 'player' | 'profile' | 'progress'
>;

export interface CampaignWidgetProps {
  readonly controls: WidgetControls;
  readonly texts: CampaignTexts;
}
