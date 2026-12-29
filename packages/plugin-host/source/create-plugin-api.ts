import {
  type ChatField,
  type Contributions,
  followSource,
  type FurniturePainterLoader,
  type FurnitureSearch,
  loadRewardDescriber,
  type RewardSources,
  type RoomLighting,
  type RoomPicking,
  type RoomSelection,
  type WarehouseControls,
} from '@volt/interface';
import { type HotelState, isText, type PluginApi, type PluginLinks, type PluginWarehouse } from '@volt/plugin-api';
import {
  type Announcements,
  type Badges,
  canManageRoom,
  type Inventory,
  type Player,
  type Purse,
  type Room,
  type SoundCues,
} from '@volt/world';
import { createSignal } from 'solid-js';
import { createPluginSetting } from './create-plugin-setting.ts';
import { describeCurrency } from './describe-currency.ts';
import type { PluginLink } from './plugin-link.ts';
import { createPluginMessenger } from './plugin-mailbox.ts';
import { createPluginNotices } from './plugin-notices.ts';
import type { PluginRun } from './plugin-run.ts';
import { createPluginSounds } from './plugin-sounds.ts';
import { createPluginStorage } from './plugin-storage.ts';
import { createPluginTimers } from './plugin-timers.ts';
import { createPluginWatchers } from './plugin-watchers.ts';
import { protectPanel, protectPart } from './protected-part.tsx';

export interface HostSources extends RewardSources {
  readonly announcements: Announcements;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly inventory: Inventory;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly loadFurnitureType: PluginApi['loadFurnitureType'];
  readonly followLink: PluginApi['links']['open'];
  readonly turnAvatar: PluginApi['turnAvatar'];
  readonly lighting: RoomLighting;
  readonly picking: RoomPicking;
  readonly loadFurnitureSearch: () => Promise<FurnitureSearch>;
  readonly player: Player;
  readonly purse: Purse;
  readonly room: Room;
  readonly selection: RoomSelection;
  readonly soundCues: SoundCues;
  readonly badges: Badges;
  readonly warehouse: WarehouseControls;
}

export interface PluginFiles {
  readonly folderUrl: string;
  readonly texts: Readonly<Record<string, string>>;
  readonly link: PluginLink;
}

const NO_COUNT = (): number => 0;
const BUTTON_LISTS = { toolbar: 'toolbarButtons', roomTools: 'roomTools' } as const;
const isAlways = (): boolean => true;

const followHotel = ({ badges, inventory, player, purse, room, selection }: HostSources): HotelState => ({
  player: followSource(player, ({ details }) => details),
  isClubMember: followSource(player, ({ isClubMember }) => isClubMember),
  permissions: followSource(player, ({ permissions }) => permissions),
  visit: followSource(room, ({ visit }) => visit),
  rightsLevel: followSource(room, ({ rightsLevel }) => rightsLevel),
  canBuild: followSource(room, ({ canBuild }) => canBuild),
  canUseWarehouse: followSource(room, canManageRoom),
  credits: followSource(purse, ({ credits }) => credits),
  points: followSource(purse, ({ points }) => points),
  ownedFurniture: followSource(inventory, ({ furniture }) => furniture),
  ownedBadges: followSource(badges, ({ owned }) => owned),
  selectedAvatar: selection.avatar,
  selectedFurniture: selection.furniture,
});

const createDescribers = (sources: HostSources) =>
  ({
    loadBadgeDescriber: sources.badgeControls.loadDescriber,
    locateBadge: sources.badgeControls.locateBadge,
    loadFurnitureDescriber: sources.loadFurnitureDescriber,
    loadFurniturePainter: sources.loadFurniturePainter,
    loadFurnitureSearch: sources.loadFurnitureSearch,
    loadFurnitureType: sources.loadFurnitureType,
    loadRewardDescriber: () => loadRewardDescriber(sources),
    describeCurrency: (pointsType) => describeCurrency(sources.locateImage, pointsType),
  }) satisfies Partial<PluginApi>;

const createPluginChatField = (run: PluginRun, chatField: ChatField): PluginApi['chatField'] => ({
  text: chatField.text,
  isFocused: chatField.isFocused,
  showSuggestions: chatField.showSuggestions,
  focus: () => chatField.focus(),
  write: (text) => chatField.write(text),
  handleKeys: (handler) => run.keep(chatField.handleKeys(run.protectChoice(handler))),
  changeMessages: (changer) => run.keep(chatField.changeMessages(run.protectChange(changer, isText))),
});

const createPluginLinks = (run: PluginRun, { contributions, followLink }: HostSources): PluginLinks => ({
  open: followLink,
  handle: (path, onOpen) => run.keep(contributions.links.add({ id: `${run.id}/${path}`, onOpen: run.protect(onOpen) })),
});

const createPluginPicking = (run: PluginRun, picking: RoomPicking): PluginApi['picking'] => ({
  highlight: (furniture, color) => run.keep(picking.highlight(furniture, color)),
  pickFurniture: (onPick) => run.keep(picking.pickFurniture(run.protect(onPick))),
  pickTile: (onPick) => run.keep(picking.pickTile(run.protect(onPick))),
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
          component: protectPanel(run, component),
          onClose: close,
        }),
      );
      return { isOpen, open: () => setIsOpen(true), close };
    },
    addPart: (place, { component, id, ...part }) =>
      run.keep(contributions.parts[place].add({ ...part, id: nameEntry(id), component: protectPart(run, component) })),
    addSetting: (setting) => createPluginSetting(run, contributions.settings, setting),
    addToolbarButton: ({ count = NO_COUNT, id, isVisible = isAlways, onPress, place = 'toolbar', ...button }) =>
      run.keep(
        contributions[BUTTON_LISTS[place]].add({
          ...button,
          count: run.protectReading(count, 0),
          isVisible: run.protectChoice(isVisible),
          id: nameEntry(id),
          onPress: run.protect(onPress),
        }),
      ),
  } satisfies Partial<PluginApi>;
};

export const createPluginApi = (run: PluginRun, sources: HostSources, files: PluginFiles): PluginApi => {
  const { announcements, chatField, contributions } = sources;
  const locateFile = (path: string): string => `${files.folderUrl}/${path}`;
  return {
    id: run.id,
    version: run.version,
    stopSignal: run.stopSignal,
    chatField: createPluginChatField(run, chatField),
    state: followHotel(sources),
    lighting: createPluginLighting(run, sources.lighting),
    picking: createPluginPicking(run, sources.picking),
    links: createPluginLinks(run, sources),
    messages: createPluginMessenger(run, files.link),
    notices: createPluginNotices(run, { announcements, questions: contributions.questions }),
    sounds: createPluginSounds(run, sources.soundCues, locateFile),
    storage: createPluginStorage(run.id),
    warehouse: createPluginWarehouse(run, sources.warehouse),
    text: (key, values = {}) =>
      Object.entries(values).reduce(
        (text, [name, value]) => text.replaceAll(`%${name}%`, String(value)),
        files.texts[key] ?? key,
      ),
    handleKeys: (handler) => run.keep(handleKeys(run.protectChoice(handler))),
    turnAvatar: sources.turnAvatar,
    locateFile,
    ...createDescribers(sources),
    ...createPluginTimers(run),
    ...createPluginWatchers(run, sources.room),
    ...createContributionMethods(run, contributions),
  };
};
