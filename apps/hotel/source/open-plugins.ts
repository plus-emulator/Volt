import type { ChatField, Contributions, HotelControls } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { FurnitureNames } from './furniture-names.ts';
import type { HotelSettings } from './hotel-settings.ts';
import type { RoomStage } from './room-stage.ts';

interface PluginSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly stage: RoomStage;
  readonly controls: HotelControls;
  readonly names: Promise<FurnitureNames>;
  readonly settings: HotelSettings;
}

export const openPlugins = async (sources: PluginSources): Promise<void> => {
  const { chatField, contributions, controls, names, session, settings, stage, world } = sources;
  const { pluginUrls } = settings;
  if (pluginUrls.length === 0) return;
  const { loadDescriber } = controls.building;
  const { startPlugins } = await import('@volt/plugin-host');
  const loadFurnitureSearch = async () => {
    const { createFurnitureSearch } = await import('./furniture-search.ts');
    return createFurnitureSearch(await names, await loadDescriber());
  };
  startPlugins({
    ...world,
    chatField,
    contributions,
    loadFurnitureType: async (className) =>
      (await names).floor.entries().find(([, name]) => name.className === className)?.[0],
    loadFurniturePainter: stage.building.loadFurniturePainter,
    badgeControls: controls.badges,
    loadFurnitureDescriber: loadDescriber,
    loadFurnitureSearch,
    locateImage: controls.shop.locateImage,
    folderUrls: pluginUrls,
    turnAvatar: session.avatar.turnTo,
    lighting: stage.lighting,
    picking: stage.picking,
    messages: world.pluginMessages,
    warehouse: controls.warehouse.warehouse,
    send: (message) => session.sendPluginMessage(message),
    onProblem: (folderUrl, error) => reportError(new Error(`Problem in the plugin ${folderUrl}`, { cause: error })),
  });
};
