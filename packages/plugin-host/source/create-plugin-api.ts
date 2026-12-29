import {
  type ChatField,
  type Contributions,
  followSource,
  type FurnitureDescriber,
  type RoomPicking,
} from '@volt/interface';
import type { HotelState, PluginApi } from '@volt/plugin-api';
import type { Announcements, Inventory, Player, Purse, Room } from '@volt/world';
import { createSignal } from 'solid-js';
import type { PluginLink } from './plugin-link.ts';
import { createPluginMessenger } from './plugin-mailbox.ts';
import { createPluginNotices } from './plugin-notices.ts';
import type { PluginRun } from './plugin-run.ts';
import { createPluginStorage } from './plugin-storage.ts';
import { protectPart } from './protected-part.tsx';

export interface HostSources {
  readonly announcements: Announcements;
  readonly chatField: ChatField;
  readonly contributions: Contributions;
  readonly inventory: Inventory;
  readonly loadFurnitureDescriber: () => Promise<FurnitureDescriber>;
  readonly picking: RoomPicking;
  readonly player: Player;
  readonly purse: Purse;
  readonly room: Room;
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
  credits: followSource(purse, ({ credits }) => credits),
  points: followSource(purse, ({ points }) => points),
  ownedFurniture: followSource(inventory, ({ furniture }) => furniture),
});

const createPluginPicking = (run: PluginRun, picking: RoomPicking): RoomPicking => ({
  highlight: (furniture, color) => run.keep(picking.highlight(furniture, color)),
  pickFurniture: (onPick) => run.keep(picking.pickFurniture(run.protect(onPick))),
  pickArea: (onPick) => run.keep(picking.pickArea(run.protect(onPick))),
});

const createContributionMethods = (run: PluginRun, contributions: Contributions) => {
  const nameEntry = (id: string): string => `${run.id}.${id}`;
  return {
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
    picking: createPluginPicking(run, sources.picking),
    messages: createPluginMessenger(run, files.link),
    notices: createPluginNotices(run, { announcements, questions: contributions.questions }),
    storage: createPluginStorage(run.id),
    text: (key, values = {}) =>
      Object.entries(values).reduce(
        (text, [name, value]) => text.replaceAll(`%${name}%`, String(value)),
        files.texts[key] ?? key,
      ),
    loadFurnitureDescriber: sources.loadFurnitureDescriber,
    locateFile: (path) => `${files.folderUrl}/${path}`,
    wait: (milliseconds, onEnd) => {
      const stop = run.keep(() => clearTimeout(timer));
      const timer = setTimeout(() => {
        stop();
        run.protect(onEnd)();
      }, milliseconds);
      return stop;
    },
    ...createContributionMethods(run, contributions),
  };
};
