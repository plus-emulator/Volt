import {
  type ChatField,
  type Contributions,
  followSource,
  type FurniturePainterLoader,
  type FurnitureSearch,
  type RoomLighting,
  type RoomPicking,
  type WarehouseControls,
} from '@volt/interface';
import type { HotelState, PluginApi, PluginWarehouse } from '@volt/plugin-api';
import {
  type Announcements,
  canUseWarehouse,
  type FloorFurniture,
  type Inventory,
  type Player,
  type Purse,
  type Room,
} from '@volt/world';
import { createSignal } from 'solid-js';
import { createPluginSetting } from './create-plugin-setting.ts';
import { describeCurrency } from './describe-currency.ts';
import { loadRewardDescriber, type RewardSources } from './load-reward-describer.ts';
import type { PluginLink } from './plugin-link.ts';
import { createPluginMessenger } from './plugin-mailbox.ts';
import { createPluginNotices } from './plugin-notices.ts';
import type { PluginRun } from './plugin-run.ts';
import { createPluginStorage } from './plugin-storage.ts';
import { protectPart } from './protected-part.tsx';

export interface HostSources extends RewardSources {
  readonly announcements: Announcements;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly inventory: Inventory;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly loadFurnitureType: PluginApi['loadFurnitureType'];
  readonly turnAvatar: PluginApi['turnAvatar'];
  readonly lighting: RoomLighting;
  readonly picking: RoomPicking;
  readonly loadFurnitureSearch: () => Promise<FurnitureSearch>;
  readonly player: Player;
  readonly purse: Purse;
  readonly room: Room;
  readonly warehouse: WarehouseControls;
}

export interface PluginFiles {
  readonly folderUrl: string;
  readonly texts: Readonly<Record<string, string>>;
  readonly link: PluginLink;
}

const NO_COUNT = (): number => 0;
const isAlways = (): boolean => true;

const followHotel = ({ inventory, player, purse, room }: HostSources): HotelState => ({
  player: followSource(player, ({ details }) => details),
  permissions: followSource(player, ({ permissions }) => permissions),
  visit: followSource(room, ({ visit }) => visit),
  canBuild: followSource(room, ({ canBuild }) => canBuild),
  canUseWarehouse: followSource(room, canUseWarehouse),
  credits: followSource(purse, ({ credits }) => credits),
  points: followSource(purse, ({ points }) => points),
  ownedFurniture: followSource(inventory, ({ furniture }) => furniture),
});

const createPluginPicking = (run: PluginRun, picking: RoomPicking): PluginApi['picking'] => ({
  highlight: (furniture, color) => run.keep(picking.highlight(furniture, color)),
  pickFurniture: (onPick) => run.keep(picking.pickFurniture(run.protect(onPick))),
  pickArea: (onPick, gesture) => run.keep(picking.pickArea(run.protect(onPick), gesture)),
});

const createPluginLighting = (run: PluginRun, lighting: RoomLighting): RoomLighting => {
  return { showLamps: (settings) => run.keep(lighting.showLamps(settings)) };
};

const createPluginWarehouse = (run: PluginRun, warehouse: WarehouseControls): PluginWarehouse => ({
  heldFurniture: warehouse.heldFurniture,
  hold: (furniture) => run.keep(warehouse.hold(furniture)),
  choose: (onChoose) => run.keep(warehouse.choose(run.protect(onChoose))),
});

const watchFurniture = (room: Room, onPlace: (furniture: FloorFurniture) => void): (() => void) => {
  for (const furniture of room.floorFurniture.values()) onPlace(furniture);
  return room.subscribe((change) => {
    if (change.kind !== 'furniture' || change.furniture.kind !== 'floor') return;
    const furniture = room.floorFurniture.get(change.furniture.id);
    if (furniture) onPlace(furniture);
  });
};

const handleKeys = (handler: (event: KeyboardEvent) => boolean): (() => void) => {
  const listening = new AbortController();
  const offerKey = (event: KeyboardEvent): void => {
    if (!handler(event)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  window.addEventListener('keydown', offerKey, { capture: true, signal: listening.signal });
  return () => listening.abort();
};

const createContributionMethods = (run: PluginRun, contributions: Contributions) => {
  const nameEntry = (id: string): string => `${run.id}.${id}`;
  return {
    addAvatarPart: ({ component, id, ...part }) =>
      run.keep(contributions.avatarParts.add({ ...part, id: nameEntry(id), component: protectPart(run, component) })),
    addButton: (place, button) =>
      run.keep(
        contributions.buttons[place].add({
          ...button,
          id: nameEntry(button.id),
          onPress: run.protect(button.onPress),
          ...(button.isVisible && { isVisible: run.protectChoice(button.isVisible) }),
        }),
      ),
    addChatCommand: (command, onUse) =>
      run.keep(contributions.chatCommands.add({ id: `${run.id}-${command}`, onUse: run.protect(onUse) })),
    addPanel: ({ component, id, ...panel }) => {
      const [isOpen, setIsOpen] = createSignal(false, { ownedWrite: true });
      const close = (): void => {
        setIsOpen(false);
      };
      run.keep(
        contributions.panels.add({
          ...panel,
          id: nameEntry(id),
          isOpen,
          component: protectPart(run, component),
          onClose: close,
        }),
      );
      return { isOpen, open: () => setIsOpen(true), close };
    },
    addPart: (place, { component, id, ...part }) =>
      run.keep(contributions.parts[place].add({ ...part, id: nameEntry(id), component: protectPart(run, component) })),
    addSetting: (setting) => createPluginSetting(run, contributions.settings, setting),
    addToolbarButton: ({ count = NO_COUNT, id, isVisible = isAlways, onPress, ...button }) =>
      run.keep(
        contributions.toolbarButtons.add({
          ...button,
          count,
          isVisible,
          id: nameEntry(id),
          onPress: run.protect(onPress),
        }),
      ),
  } satisfies Partial<PluginApi>;
};

export const createPluginApi = (run: PluginRun, sources: HostSources, files: PluginFiles): PluginApi => {
  const { announcements, chatField, contributions } = sources;
  return {
    id: run.id,
    version: run.version,
    chatField: {
      text: chatField.text,
      isFocused: chatField.isFocused,
      showSuggestions: chatField.showSuggestions,
      focus: () => chatField.focus(),
      write: (text) => chatField.write(text),
      handleKeys: (handler) => run.keep(chatField.handleKeys(run.protectChoice(handler))),
    },
    state: followHotel(sources),
    lighting: createPluginLighting(run, sources.lighting),
    picking: createPluginPicking(run, sources.picking),
    messages: createPluginMessenger(run, files.link),
    notices: createPluginNotices(run, { announcements, questions: contributions.questions }),
    storage: createPluginStorage(run.id),
    warehouse: createPluginWarehouse(run, sources.warehouse),
    text: (key, values = {}) =>
      Object.entries(values).reduce(
        (text, [name, value]) => text.replaceAll(`%${name}%`, String(value)),
        files.texts[key] ?? key,
      ),
    loadFurnitureDescriber: sources.loadFurnitureDescriber,
    loadFurniturePainter: sources.loadFurniturePainter,
    handleKeys: (handler) => run.keep(handleKeys(run.protectChoice(handler))),
    loadFurnitureSearch: sources.loadFurnitureSearch,
    loadFurnitureType: sources.loadFurnitureType,
    loadRewardDescriber: () => loadRewardDescriber(sources),
    describeCurrency: (pointsType) => describeCurrency(sources.locateImage, pointsType),
    turnAvatar: sources.turnAvatar,
    locateFile: (path) => `${files.folderUrl}/${path}`,
    wait: (milliseconds, onEnd) => {
      const stop = run.keep(() => clearTimeout(timer));
      const timer = setTimeout(() => {
        stop();
        run.protect(onEnd)();
      }, milliseconds);
      return stop;
    },
    watchFurniture: (onPlace) => run.keep(watchFurniture(sources.room, run.protect(onPlace))),
    ...createContributionMethods(run, contributions),
  };
};
