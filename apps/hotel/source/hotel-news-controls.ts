import type { HotelNewsControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const createHotelNewsControls = ({
  loadDescriber,
  locateImage,
  session,
  settings,
  stage,
  world,
}: ControlSources): HotelNewsControls => ({
  hotelNews: world.hotelNews,
  colors: settings.hotelNews,
  requestPromotions: session.navigator.requestHotelPromotions,
  requestBonusRare: session.navigator.requestBonusRare,
  describeRare: async (className) => {
    const furniture = (await stage.contents.loadFurnitureFinder())(className);
    return furniture && (await loadDescriber())(furniture);
  },
  links: stage.links,
  locateImage,
});
