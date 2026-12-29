import type {
  AvatarPart,
  ButtonTargets,
  ChatField,
  Contribution,
  FurnitureDescriber,
  FurniturePainterLoader,
  FurnitureSearch,
  PartPlaces,
  PlacedPart,
  RewardDescriber,
  RoomLighting,
  RoomPicking,
  TargetButton,
  WarehouseControls,
} from '@volt/interface';
import type { FloorFurniture, Inventory, PlayerDetails, Purse, RoomVisit, Tile } from '@volt/world';
import type { Accessor, Component } from 'solid-js';
import type { Guard } from './guards.ts';
import type { PluginMessenger } from './messages.ts';

export interface PluginButton<Target> extends Omit<TargetButton<Target>, 'onPress'> {
  readonly onPress: (target: Target) => void | Promise<void>;
}

export interface PluginPanel extends Contribution {
  readonly title: string;
  readonly component: Component;
}

export interface PanelHandle {
  readonly isOpen: Accessor<boolean>;
  readonly open: () => void;
  readonly close: () => void;
}

export interface PluginToolbarButton extends Contribution {
  readonly title: string;
  readonly iconUrl: string;
  readonly count?: Accessor<number>;
  readonly isVisible?: Accessor<boolean>;
  readonly onPress: () => void;
}

export interface PluginSetting extends Contribution {
  readonly title: string;
  readonly isInitiallyOn: boolean;
}

export interface PluginQuestion {
  readonly title: string;
  readonly text: string;
  readonly acceptTitle?: string;
  readonly declineTitle?: string;
}

export interface PluginTextQuestion extends PluginQuestion {
  readonly longestText: number;
  readonly startText?: string;
}

export interface PluginNumberQuestion extends PluginQuestion {
  readonly highest: number;
}

export interface PluginNotices {
  readonly show: (text: string, imageUrl?: string, onPress?: () => void) => void;
  readonly alert: (question: Pick<PluginQuestion, 'title' | 'text'>) => Promise<void>;
  readonly confirm: (question: PluginQuestion) => Promise<boolean>;
  readonly askNumber: (question: PluginNumberQuestion) => Promise<number | undefined>;
  readonly askText: (question: PluginTextQuestion) => Promise<string | undefined>;
}

export interface Currency {
  readonly name: string;
  readonly imageUrl: string;
}

export interface PluginStorage {
  readonly read: <Value>(key: string, isValue: Guard<Value>) => Value | undefined;
  readonly write: (key: string, value: unknown) => boolean;
  readonly forget: (key: string) => void;
}

export interface HotelState {
  readonly player: Accessor<PlayerDetails | undefined>;
  readonly permissions: Accessor<ReadonlySet<string>>;
  readonly visit: Accessor<RoomVisit>;
  readonly canBuild: Accessor<boolean>;
  readonly canUseWarehouse: Accessor<boolean>;
  readonly credits: Accessor<Purse['credits']>;
  readonly points: Accessor<Purse['points']>;
  readonly ownedFurniture: Accessor<Inventory['furniture']>;
}

export type PluginWarehouse = Pick<WarehouseControls, 'choose' | 'heldFurniture' | 'hold'>;

export interface PluginApi {
  readonly id: string;
  readonly version: string;
  readonly chatField: Pick<ChatField, 'focus' | 'handleKeys' | 'isFocused' | 'showSuggestions' | 'text' | 'write'>;
  readonly state: HotelState;
  readonly lighting: RoomLighting;
  readonly picking: Omit<RoomPicking, 'pickAvatar' | 'showArea'>;
  readonly messages: PluginMessenger;
  readonly notices: PluginNotices;
  readonly storage: PluginStorage;
  readonly text: (key: string, values?: Readonly<Record<string, string | number>>) => string;
  readonly handleKeys: (handler: (event: KeyboardEvent) => boolean) => () => void;
  readonly loadFurnitureDescriber: () => Promise<FurnitureDescriber>;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly loadFurnitureSearch: () => Promise<FurnitureSearch>;
  readonly loadRewardDescriber: () => Promise<RewardDescriber>;
  readonly describeCurrency: (pointsType: number) => Currency;
  readonly loadFurnitureType: (className: string) => Promise<number | undefined>;
  readonly locateFile: (path: string) => string;
  readonly addAvatarPart: (part: AvatarPart) => () => void;
  readonly addButton: <Name extends keyof ButtonTargets>(
    place: Name,
    button: PluginButton<ButtonTargets[Name]>,
  ) => () => void;
  readonly addChatCommand: (command: string, onUse: (words: readonly string[]) => void) => () => void;
  readonly addPanel: (panel: PluginPanel) => PanelHandle;
  readonly addPart: <Name extends keyof PartPlaces>(place: Name, part: PlacedPart<PartPlaces[Name]>) => () => void;
  readonly addSetting: (setting: PluginSetting) => Accessor<boolean>;
  readonly addToolbarButton: (button: PluginToolbarButton) => () => void;
  readonly turnAvatar: (tile: Tile) => void;
  readonly watchFurniture: (onPlace: (furniture: FloorFurniture) => void) => () => void;
  readonly warehouse: PluginWarehouse;
  readonly wait: (milliseconds: number, onEnd: () => void) => () => void;
}

export interface Plugin {
  readonly activate: (hotel: PluginApi) => void | Promise<void>;
}
