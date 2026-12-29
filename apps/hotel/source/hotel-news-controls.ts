import type { HotelNewsControls } from '@volt/interface';
import { createFurnitureFinder } from './furniture-names.ts';
import type { ControlSources } from './hotel-controls.ts';

export const createHotelNewsControls = (
  { artSources, loadDescriber, session, stage, world }: ControlSources,
  locateImage: HotelNewsControls['locateImage'],
): HotelNewsControls => ({
  hotelNews: world.hotelNews,
  request: session.navigator.requestHotelNews,
  describeRare: async (className) => {
    const furniture = createFurnitureFinder(await artSources.names)(className);
    return furniture && (await loadDescriber())(furniture);
  },
  followLink: stage.followLink,
  locateImage,
});
