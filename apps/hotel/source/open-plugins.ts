import type { BuildingControls, ChatField, Contributions } from '@volt/interface';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { HotelSettings } from './hotel-settings.ts';

interface PluginSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly building: BuildingControls;
  readonly settings: HotelSettings;
}

export const openPlugins = async (sources: PluginSources): Promise<void> => {
  const { building, chatField, contributions, session, settings, world } = sources;
  const { pluginUrls } = settings;
  if (pluginUrls.length === 0) return;
  const { startPlugins } = await import('@volt/plugin-host');
  startPlugins({
    ...world,
    chatField,
    contributions,
    loadFurnitureDescriber: building.loadDescriber,
    folderUrls: pluginUrls,
    messages: world.pluginMessages,
    send: (message) => session.sendPluginMessage(message),
    onProblem: (folderUrl, error) => reportError(new Error(`Problem in the plugin ${folderUrl}`, { cause: error })),
  });
};
