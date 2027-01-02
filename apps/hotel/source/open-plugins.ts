import type { ChatField, Contributions, HotelControls } from '@volt/interface';
import type { PluginHost, startPlugins } from '@volt/plugin-host';
import type { HotelSession, HotelWorld } from '@volt/session';
import type { HotelParts } from './hotel-files/hotel-parts.ts';
import type { HotelSettings } from './hotel-files/hotel-settings.ts';
import type { RoomStage } from './controls/room-stage.ts';
import type { StartedTheme } from './themes/start-theme.ts';
import type { StartedUpdates } from './updates/start-updates.ts';

interface PluginSources {
  readonly world: HotelWorld;
  readonly session: HotelSession;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly stage: RoomStage;
  readonly controls: Pick<HotelControls, 'badges' | 'building' | 'locateImage' | 'warehouse'>;
  readonly settings: HotelSettings;
  readonly hotelParts: HotelParts;
  readonly theme: StartedTheme;
  readonly updates: StartedUpdates;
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

const openHost = async (sources: PluginSources): Promise<PluginHost | undefined> => {
  const { chatField, contributions, controls, hotelParts, session, settings, stage, updates, world } = sources;
  const { loadDescriber, loadSearch } = controls.building;
  const start = await loadStartPlugins(session);
  return start?.({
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
    folderUrls: [...hotelParts.pluginIds.map((id) => `plugins/${id}`), ...(settings.pluginUrls ?? [])],
    purgedPlugins: hotelParts.purgedPlugins,
    onUpdate: updates.showUpdate,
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

export const openPlugins = (sources: PluginSources): void => {
  const { hotelParts, settings, theme } = sources;
  let host: Promise<PluginHost | undefined> | undefined;
  const loadHost = (): Promise<PluginHost | undefined> => {
    host ??= openHost(sources);
    return host;
  };
  const hasWork = [hotelParts.pluginIds, hotelParts.purgedPlugins, settings.pluginUrls ?? []].some(
    ({ length }) => length > 0,
  );
  if (hasWork) void loadHost();
  theme.followCode((code) => void loadHost().then((loadedHost) => loadedHost?.runTheme(code)));
};
