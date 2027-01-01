import type { ChatField, Contributions, HotelControls } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { HotelSettings } from './hotel-settings.ts';
import type { RoomStage } from './room-stage.ts';

interface PluginSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly stage: RoomStage;
  readonly controls: HotelControls;
  readonly settings: HotelSettings;
}

export const openPlugins = async (sources: PluginSources): Promise<void> => {
  const { chatField, contributions, controls, session, settings, stage, world } = sources;
  const { pluginUrls } = settings;
  if (pluginUrls.length === 0) return;
  const { loadDescriber, loadSearch } = controls.building;
  const { startPlugins } = await import('@volt/plugin-host');
  startPlugins({
    ...world,
    chatField,
    contributions,
    loadFurnitureType: async (className) => {
      const furniture = (await stage.contents.loadFurnitureFinder())(className);
      return furniture?.kind === 'floor' ? furniture.typeId : undefined;
    },
    loadFurniturePainter: stage.building.loadFurniturePainter,
    badgeControls: controls.badges,
    loadFurnitureDescriber: loadDescriber,
    loadFurnitureSearch: loadSearch,
    locateImage: controls.shop.locateImage,
    folderUrls: pluginUrls,
    turnAvatar: session.avatar.turnTo,
    followLink: stage.links.follow,
    lighting: stage.lighting,
    picking: stage.picking,
    selection: stage.selection,
    messages: world.pluginMessages,
    warehouse: controls.warehouse.warehouse,
    send: (message) => session.sendPluginMessage(message),
    onProblem: (folderUrl, error) => reportError(new Error(`Problem in the plugin ${folderUrl}`, { cause: error })),
  });
};
