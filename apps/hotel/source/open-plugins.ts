import type { ChatField, Contributions, HotelControls } from '@volt/interface';
import type { startPlugins } from '@volt/plugin-host';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { HotelSettings } from './hotel-files/hotel-settings.ts';
import type { RoomStage } from './controls/room-stage.ts';

interface PluginSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly stage: RoomStage;
  readonly controls: Pick<HotelControls, 'badges' | 'building' | 'locateImage' | 'warehouse'>;
  readonly settings: HotelSettings;
}

const loadStartPlugins = async ({ announcements }: HotelSession): Promise<typeof startPlugins | undefined> => {
  try {
    return (await import('@volt/plugin-host')).startPlugins;
  } catch (error) {
    reportError(error);
    const text = 'The plugins of this hotel could not be loaded. Open the hotel from the website again to retry.';
    announcements.add({ kind: 'notice', text, imageUrl: undefined, onPress: undefined });
    return undefined;
  }
};

export const openPlugins = async (sources: PluginSources): Promise<void> => {
  const { chatField, contributions, controls, session, settings, stage, world } = sources;
  const { pluginUrls } = settings;
  if (pluginUrls.length === 0) return;
  const { loadDescriber, loadSearch } = controls.building;
  const start = await loadStartPlugins(session);
  start?.({
    ...world,
    announcements: session.announcements,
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
    locateImage: controls.locateImage,
    folderUrls: pluginUrls,
    turnAvatar: session.avatar.turnTo,
    followLink: stage.links.follow,
    lighting: stage.lighting,
    picking: stage.picking,
    selection: stage.selection,
    messages: world.pluginMessages,
    warehouse: controls.warehouse,
    send: (message) => session.sendPluginMessage(message),
    onProblem: (folderUrl, error) => reportError(new Error(`Problem in the plugin ${folderUrl}`, { cause: error })),
  });
};
