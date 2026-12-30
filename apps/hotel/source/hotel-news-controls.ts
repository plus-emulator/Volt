import type { HotelNewsColors, HotelNewsControls } from '@volt/interface';
import { createFurnitureFinder } from './furniture-names.ts';
import type { ControlSources } from './hotel-controls.ts';

const OFFICIAL_COLORS: HotelNewsColors = { textColor: '#000000', etchingColor: '#ffffff', etchingSide: 'bottom' };

export const createHotelNewsControls = (
  { artSources, loadDescriber, session, settings, stage, world }: ControlSources,
  locateImage: HotelNewsControls['locateImage'],
): HotelNewsControls => ({
  hotelNews: world.hotelNews,
  colors: settings.hotelNews ?? OFFICIAL_COLORS,
  request: session.navigator.requestHotelNews,
  describeRare: async (className) => {
    const furniture = createFurnitureFinder(await artSources.names)(className);
    return furniture && (await loadDescriber())(furniture);
  },
  links: stage.links,
  locateImage,
});
