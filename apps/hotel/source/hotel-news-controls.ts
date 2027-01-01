import type { HotelNewsControls } from '@volt/interface';
import { createFurnitureFinder } from './furniture-names.ts';
import type { ControlSources } from './hotel-controls.ts';

export const createHotelNewsControls = (
  { artSources, loadDescriber, session, settings, stage, world }: ControlSources,
  locateImage: HotelNewsControls['locateImage'],
): HotelNewsControls => ({
  hotelNews: world.hotelNews,
  colors: settings.hotelNews,
  requestPromotions: session.navigator.requestHotelPromotions,
  requestBonusRare: session.navigator.requestBonusRare,
  describeRare: async (className) => {
    const furniture = createFurnitureFinder(await artSources.names)(className);
    return furniture && (await loadDescriber())(furniture);
  },
  links: stage.links,
  locateImage,
});
