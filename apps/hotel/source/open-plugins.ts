import type { ChatField, Contributions, WarehouseControls } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { RoomStage } from './room-stage.ts';
import type { HotelSettings } from './hotel-settings.ts';

interface PluginSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly stage: RoomStage;
  readonly warehouse: WarehouseControls;
  readonly settings: HotelSettings;
}

export const openPlugins = async (sources: PluginSources): Promise<void> => {
  const { chatField, contributions, session, settings, stage, warehouse, world } = sources;
  const { pluginUrls } = settings;
  if (pluginUrls.length === 0) return;
  const { startPlugins } = await import('@volt/plugin-host');
  startPlugins({
    ...world,
    chatField,
    contributions,
    loadFurnitureDescriber: stage.building.loadDescriber,
    loadFurniturePainter: stage.loadFurniturePainter,
    folderUrls: pluginUrls,
    lighting: stage.lighting,
    picking: stage.picking,
    messages: world.pluginMessages,
    warehouse,
    send: (message) => session.sendPluginMessage(message),
    onProblem: (folderUrl, error) => reportError(new Error(`Problem in the plugin ${folderUrl}`, { cause: error })),
  });
};
