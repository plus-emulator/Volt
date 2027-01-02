import type { HotelNewsControls } from '@volt/interface';
import type { ControlSources } from './hotel-controls.ts';

export const describeByClassName =
  ({ loadDescriber, stage }: Pick<ControlSources, 'loadDescriber' | 'stage'>): HotelNewsControls['describeRare'] =>
  async (className) => {
    const furniture = (await stage.contents.loadFurnitureFinder())(className);
    return furniture && (await loadDescriber())(furniture);
  };

export const createHotelNewsControls = (sources: ControlSources): HotelNewsControls => ({
  hotelNews: sources.world.hotelNews,
  colors: sources.settings.hotelNews,
  commands: sources.session.panelCommands.hotelNews,
  describeRare: describeByClassName(sources),
});
