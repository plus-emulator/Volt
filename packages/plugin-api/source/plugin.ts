import type {
  AvatarPart,
  BadgeControls,
  CatalogueControls,
  ChatField,
  Contribution,
  FurnitureDescriber,
  FurniturePainterLoader,
  FurnitureSearch,
  NewsKind,
  PartName,
  PlacedPart,
  ReplacedPart,
  RewardDescriber,
  RoomLighting,
  RoomPicking,
  SuggestionList,
  TargetButton,
  WarehouseControls,
} from '@volt/interface';
import type { Guard, Purse, Tile, WarehouseFurniture } from '@volt/world';
import type { Accessor, Component } from 'solid-js';
import type {
  Avatar,
  Badge,
  ButtonTargets,
  FloorFurniture,
  OwnedFurniture,
  PartPlaces,
  PlayerDetails,
  RoomVisit,
  SelectedFurniture,
  Speech,
  WallFurniture,
} from './hotel-things.ts';
import type { PluginMessenger } from './messages.ts';

export interface PluginButton<Target> extends Omit<TargetButton<Target>, 'onPress' | 'title'> {
  readonly title: string;
  readonly onPress: (target: Target) => void | Promise<void>;
}

export interface PluginPanel extends Contribution {
  readonly title: string | Accessor<string>;
  readonly width?: number;
  readonly component: Component;
}

export interface PanelHandle {
  readonly isOpen: Accessor<boolean>;
  readonly open: () => void;
  readonly close: () => void;
}

export interface PluginToolbarButton extends Contribution {
  readonly place?: 'toolbar' | 'roomTools' | 'meMenu';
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

export interface PluginConfirmation extends PluginQuestion {
  readonly isDangerous?: boolean;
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
  readonly confirm: (question: PluginConfirmation) => Promise<boolean>;
  readonly askNumber: (question: PluginNumberQuestion) => Promise<number | undefined>;
  readonly askText: (question: PluginTextQuestion) => Promise<string | undefined>;
}

export interface Currency {
  readonly name: string;
  readonly imageUrl: string;
}

export interface PluginLinks {
  readonly open: (link: string) => void;
  readonly handle: (path: string, onOpen: (link: string) => void) => () => void;
}

export interface PluginSounds {
  readonly play: (name: string) => void;
  readonly playFile: (path: string) => void;
}

export interface PluginTextReplacements {
  readonly watchMissing: (onMissing: (texts: readonly string[]) => void) => () => void;
  readonly replace: (replacements: ReadonlyMap<string, string>) => void;
  readonly clear: () => void;
}

export interface RoomThings {
  readonly avatar: Avatar;
  readonly floorFurniture: FloorFurniture;
  readonly wallFurniture: WallFurniture;
}

export interface RoomWatcher<Thing> {
  readonly onChange: (thing: Thing) => void;
  readonly onRemove?: (id: number) => void;
}

export interface PluginStorage {
  readonly listKeys: () => readonly string[];
  readonly read: <Value>(key: string, isValue: Guard<Value>) => Value | undefined;
  readonly write: (key: string, value: unknown) => boolean;
  readonly forget: (key: string) => void;
}

export interface HotelState {
  readonly player: Accessor<PlayerDetails | undefined>;
  readonly isClubMember: Accessor<boolean>;
  readonly permissions: Accessor<ReadonlySet<string>>;
  readonly visit: Accessor<RoomVisit>;
  readonly rightsLevel: Accessor<number>;
  readonly canBuild: Accessor<boolean>;
  readonly canUseWarehouse: Accessor<boolean>;
  readonly credits: Accessor<Purse['credits']>;
  readonly points: Accessor<Purse['points']>;
  readonly ownedFurniture: Accessor<ReadonlyMap<number, OwnedFurniture> | undefined>;
  readonly ownedBadges: Accessor<readonly Badge[] | undefined>;
  readonly selectedAvatar: Accessor<Avatar | undefined>;
  readonly selectedFurniture: Accessor<SelectedFurniture | undefined>;
}

export interface WarehousePage {
  readonly id: number;
  readonly title: string;
  readonly offerIds: readonly number[];
}

export interface PluginWarehouse
  extends Pick<WarehouseControls, 'choose' | 'heldFurniture' | 'hold'>,
    Pick<CatalogueControls, 'loadOfferTitles'> {
  readonly loadPages: () => Promise<readonly WarehousePage[]>;
  readonly loadPageFurniture: (pageId: number) => Promise<readonly WarehouseFurniture[]>;
}

export interface PluginChatField
  extends Pick<ChatField, 'changeMessages' | 'focus' | 'handleKeys' | 'isFocused' | 'text' | 'write'> {
  readonly showSuggestions: (suggestions: SuggestionList | undefined) => void;
}

export interface PluginApi {
  readonly id: string;
  readonly version: string;
  readonly stopSignal: AbortSignal;
  readonly chatField: PluginChatField;
  readonly state: HotelState;
  readonly lighting: RoomLighting;
  readonly picking: Omit<RoomPicking, 'pickAvatar' | 'showArea'>;
  readonly links: PluginLinks;
  readonly messages: PluginMessenger;
  readonly notices: PluginNotices;
  readonly sounds: PluginSounds;
  readonly storage: PluginStorage;
  readonly textReplacements: PluginTextReplacements;
  readonly text: (key: string, values?: Readonly<Record<string, string | number>>) => string;
  readonly handleKeys: (handler: (event: KeyboardEvent) => boolean) => () => void;
  readonly loadBadgeDescriber: BadgeControls['loadDescriber'];
  readonly locateBadge: BadgeControls['locateBadge'];
  readonly loadFurnitureDescriber: () => Promise<FurnitureDescriber>;
  readonly loadFurniturePainter: FurniturePainterLoader;
  readonly loadFurnitureSearch: () => Promise<FurnitureSearch>;
  readonly loadRewardDescriber: () => Promise<RewardDescriber>;
  readonly describeCurrency: (pointsType: number) => Currency;
  readonly loadFurnitureType: (className: string) => Promise<number | undefined>;
  readonly locateFile: (path: string) => string;
  readonly locateImage: (path: string) => string;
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
  readonly hideNews: (kind: NewsKind) => () => void;
  readonly turnAvatar: (tile: Tile) => void;
  readonly watchRoom: <Kind extends keyof RoomThings>(kind: Kind, watcher: RoomWatcher<RoomThings[Kind]>) => () => void;
  readonly watchSpeech: (onSpeak: (speech: Speech) => void) => () => void;
  readonly rewordSpeech: (speechId: number, text: string) => void;
  readonly warehouse: PluginWarehouse;
  readonly wait: (milliseconds: number, onEnd: () => void) => () => void;
  readonly repeat: (milliseconds: number, onTurn: () => void) => () => void;
}

export interface ThemeApi extends PluginApi {
  readonly replacePart: (name: PartName, component: Component<ReplacedPart>) => () => void;
}

export interface Theme {
  readonly activate: (hotel: ThemeApi) => void | Promise<void>;
}

export interface Plugin {
  readonly activate: (hotel: PluginApi) => void | Promise<void>;
}
