import type { ComponentType, CSSProperties, FC, ReactNode } from 'react';

/** The stable plugin API. Version 1.11. Everything a plugin adds through it is removed when the plugin stops. */
export interface VoltPluginApi {
    /** The plugin id. Every id the plugin gives starts with it and a dot, every link with it and a slash. */
    readonly id: string;
    /** The version from `plugin.json`. */
    readonly version: string;
    readonly windows: PluginWindows;
    readonly dialogs: PluginDialogs;
    readonly toolbar: PluginToolbar;
    readonly links: PluginLinks;
    readonly styles: PluginStyles;
    readonly storage: PluginStorage;
    readonly timers: PluginTimers;
    /** Since API 1.1. */
    readonly messages: PluginMessages;
    /** Since API 1.2. */
    readonly menus: PluginMenus;
    /** Since API 1.2. */
    readonly roomTools: PluginRoomTools;
    /** Since API 1.2. */
    readonly chat: PluginChat;
    /** Since API 1.2. */
    readonly settings: PluginSettings;
    /** Since API 1.2. */
    readonly screen: PluginScreen;
    /** Since API 1.2. */
    readonly notifications: PluginNotifications;
    /** Since API 1.2. */
    readonly sounds: PluginSounds;
    /** Since API 1.2. */
    readonly state: PluginStateApi;
    /** Since API 1.2. */
    readonly gameData: PluginGameData;
    /** Since API 1.11. */
    readonly hotelTexts: PluginHotelTexts;
    /** Since API 1.2. */
    readonly events: PluginEvents;
    /** Since API 1.2. */
    readonly hooks: PluginHooks;
    /** Since API 1.2. */
    readonly wired: PluginWired;
    /** A text of the hotel or of the plugin. `%name%` in the text is replaced by `values.name`. The hotel texts win. */
    text(key: string, values?: Record<string, string | number>): string;
    /** The address of a file in the plugin folder, for example `volt.asset('img/icon.png')`. */
    asset(path: string): string;
    /** A value that plugin windows can read with `use()` and draw again when it changes. */
    store<T>(initial: T): PluginStore<T>;
}

export interface PluginWindows {
    /** The component draws the window. Use `Window` as its outer part. */
    register(id: string, component: ComponentType): void;
    open(id: string): void;
    close(id: string): void;
    toggle(id: string): void;
    isOpen(id: string): boolean;
}

export interface ConfirmOptions {
    message: string;
    title?: string;
    confirmText?: string;
    cancelText?: string;
    /** Draws the dialog in red, for an action that cannot be undone. */
    danger?: boolean;
}

export interface AlertOptions {
    message: string;
    title?: string;
}

export interface PromptOptions {
    message: string;
    title?: string;
    /** The text in the field when the dialog opens. */
    value?: string;
    /** At most 1000. */
    maxLength?: number;
    confirmText?: string;
    cancelText?: string;
}

/** Dialogs in the look of Volt. All texts are plain text. */
export interface PluginDialogs {
    /** True when the player confirms, false when the player cancels. */
    confirm(options: ConfirmOptions): Promise<boolean>;
    /** Done when the player closes the notice. */
    alert(options: AlertOptions): Promise<void>;
    /** The text the player typed, or null when the player cancels. */
    prompt(options: PromptOptions): Promise<string | null>;
}

export interface PluginToolbar {
    /** On a touch device the button is in the menu of the own avatar. */
    add(item: ToolbarItem): ToolbarItemHandle;
}

export interface ToolbarItem {
    id: string;
    /** Image address, usually from `volt.asset()`. */
    icon: string;
    /** A text key or a plain text. */
    label: string;
    /** Lower numbers come first. Equal numbers keep the order of the plugin ids. */
    order?: number;
    onClick(): void;
}

export interface ToolbarItemHandle {
    /** Shows a number on the button. 0 hides it. */
    setBadge(count: number): void;
    remove(): void;
}

export interface PluginHandle {
    remove(): void;
}

export interface PluginLinks {
    /**
     * Calls `handler` for the link and for every longer link below it: `battlepass/open` also gets `battlepass/open/3`.
     * The link starts with the plugin id and a slash.
     */
    register(link: string, handler: (link: string) => void): PluginHandle;
    /** Opens any Volt link, for example `navigator/toggle` or a link of another plugin. */
    open(link: string): void;
}

/** CSS of the plugin. It goes into the `volt-plugins` layer: it wins over Volt CSS, and theme CSS wins over it. */
export interface PluginStyles {
    add(css: string): PluginHandle;
    /** Loads a CSS file from the plugin folder. */
    load(path: string): PluginHandle;
}

/** Values saved in the browser of the player, separate for each plugin. At most 256 KB for each plugin. */
export interface PluginStorage {
    get<T>(key: string, fallback: T): T;
    /** False when the browser blocks storage or the plugin is over its limit. */
    set(key: string, value: unknown): boolean;
    remove(key: string): void;
    keys(): string[];
}

export interface PluginTimer {
    cancel(): void;
}

/** Timers that Volt stops when the plugin stops. */
export interface PluginTimers {
    every(ms: number, callback: () => void): PluginTimer;
    after(ms: number, callback: () => void): PluginTimer;
}

/** A message that the server part sends to the client part. `src/messages.gen.ts` makes one for each, with `toClient`. */
export interface ToClient<T> {
    readonly kind: 'toClient';
    readonly name: string;
    /** Only for the type check. It has no value. */
    readonly __body?: T;
}

/** A message that the client part sends to the server part. `src/messages.gen.ts` makes one for each, with `fromClient`. */
export interface FromClient<T> {
    readonly kind: 'fromClient';
    readonly name: string;
    /** Only for the type check. It has no value. */
    readonly __body?: T;
}

/** A question of the client part and the type of its answer. `src/messages.gen.ts` makes one for each, with `request`. */
export interface Request<TBody, TAnswer> {
    readonly kind: 'request';
    readonly name: string;
    /** Only for the type check. It has no value. */
    readonly __body?: TBody;
    /** Only for the type check. It has no value. */
    readonly __answer?: TAnswer;
}

/** Since API 1.3. The build writes these calls into `src/messages.gen.ts` from the `messages.json` of the server part. */
export declare function toClient<T>(name: string): ToClient<T>;
/** Since API 1.3. */
export declare function fromClient<T>(name: string): FromClient<T>;
/** Since API 1.3. */
export declare function request<TBody, TAnswer>(name: string): Request<TBody, TAnswer>;
/** Since API 1.3. Keeps the typed names of one plugin together, as `messages.<name>`. */
export declare function defineMessages<M extends Record<string, ToClient<any> | FromClient<any> | Request<any, any>>>(messages: M): Readonly<M>;

/**
 * Named JSON messages between the client part and the server part of the plugin. The plugin needs a server part with `messages`.
 * Use the typed names of `src/messages.gen.ts`, so a name and its body cannot disagree: `volt.messages.on(messages.kudosState, ...)`.
 * The server part sends its first data when `activate` is done, so add the handlers in `activate`.
 */
export interface PluginMessages {
    /** Calls `handler` with the body of each message of this kind from the server part. */
    on<T>(message: ToClient<T>, handler: (body: T) => void): PluginHandle;
    /** @deprecated Since API 1.3. Use a typed name: `on(messages.kudosState, handler)`. */
    on<T = unknown>(name: string, handler: (body: T) => void): PluginHandle;
    /** Sends a message to the server part. Throws, and sends nothing, when the JSON body is over 8 KB. */
    send<T>(message: FromClient<T>, body: T): void;
    /** @deprecated Since API 1.3. Use a typed name: `send(messages.wave, body)`. */
    send(name: string, body?: object): void;
    /**
     * Sends a question and gives the answer. Rejects when the JSON body is over 8 KB, or no answer comes in 5 seconds,
     * for example because the server handler failed.
     */
    request<TBody, TAnswer>(message: Request<TBody, TAnswer>, body: TBody): Promise<TAnswer>;
    /** @deprecated Since API 1.3. Use a typed name: `request(messages.giveKudos, body)`. */
    request<T = unknown>(name: string, body?: object): Promise<T>;
}

/**
 * The menus a plugin can add entries to. Plugin entries come after the entries of Volt.
 * - `user`, `own-avatar`, `pet`, `bot`: the menu over a figure in the room. `user` is another player.
 * - `user-infostand`, `own-avatar-infostand`, `pet-infostand`, `bot-infostand`, `furni-infostand`: buttons of the info stand, the panel in the lower right corner.
 * - `me`: the menu of the "me" button.
 * - `inventory-furni`: a furni in the inventory.
 * - `friend`: a friend in the friend list.
 * - `chat-name`: a name in the chat history.
 * - `navigator-room`: a room in the navigator.
 * - `wired-variable`: buttons for the picked custom variable in the Variables tab of the Wired tools. Since API 1.9.
 */
export type MenuName = keyof MenuTargets;

/** The info stands. Each one is also a menu for buttons and a place in `volt.screen`. */
export type InfoStandName = 'user-infostand' | 'own-avatar-infostand' | 'pet-infostand' | 'bot-infostand' | 'furni-infostand';

/** A player in the room. */
export interface AvatarTarget {
    userId: number;
    name: string;
    /** The number of the avatar in this room. */
    roomIndex: number;
    figure: string;
    motto: string;
}

export interface PetTarget {
    petId: number;
    name: string;
    roomIndex: number;
    petType: number;
    ownerId: number;
    ownerName: string;
}

export interface BotTarget {
    botId: number;
    name: string;
    roomIndex: number;
    /** True for a bot that a player owns and can control. */
    isRentable: boolean;
}

/** A furni in the room. */
export interface FurniTarget {
    id: number;
    kind: 'floor' | 'wall';
    /** The furni type in the furni data, or -1 when Volt cannot find it. */
    typeId: number;
    name: string;
    ownerId: number;
}

export interface MeTarget {
    userId: number;
    name: string;
}

/** A stack of one furni type in the inventory of the player. */
export interface InventoryFurniTarget {
    /** The id of one furni of the stack. */
    itemId: number;
    /** The ids of all furni of the stack. Since API 1.8. */
    itemIds: readonly number[];
    typeId: number;
    kind: 'floor' | 'wall';
    name: string;
    count: number;
}

export interface FriendTarget {
    userId: number;
    name: string;
    isOnline: boolean;
}

/** The sender of a line in the chat history. */
export interface ChatNameTarget {
    /** The user id, or -1 for a pet or a bot. */
    userId: number;
    name: string;
    /** The number of the avatar in the room of the line. */
    roomIndex: number;
}

export interface NavigatorRoomTarget {
    roomId: number;
    name: string;
    ownerId: number;
    ownerName: string;
    userCount: number;
}

/** A custom Wired variable, picked in the Variables tab of the Wired tools. */
export interface WiredVariableTarget {
    /** The id of the variable furni that defines the variable. */
    itemId: number;
    name: string;
    /** Who holds the variable: a furni, a user, the room (`global`) or one Wired run (`context`). */
    holder: 'furni' | 'user' | 'global' | 'context';
}

export interface MenuTargets {
    user: AvatarTarget;
    'own-avatar': AvatarTarget;
    pet: PetTarget;
    bot: BotTarget;
    'user-infostand': AvatarTarget;
    'own-avatar-infostand': AvatarTarget;
    'pet-infostand': PetTarget;
    'bot-infostand': BotTarget;
    'furni-infostand': FurniTarget;
    /** @deprecated Use `furni-infostand`. Volt reads `furni` as `furni-infostand` and warns. */
    furni: FurniTarget;
    me: MeTarget;
    'inventory-furni': InventoryFurniTarget;
    friend: FriendTarget;
    'chat-name': ChatNameTarget;
    'navigator-room': NavigatorRoomTarget;
    'wired-variable': WiredVariableTarget;
}

export interface MenuEntry<M extends MenuName = MenuName> {
    id: string;
    menu: M;
    /** A text key or a plain text. */
    label: string;
    /** Image address. The "me" menu and the info sheet on a phone show it. */
    icon?: string;
    /** Lower numbers come first. Equal numbers keep the order of the plugin ids. */
    order?: number;
    /** Leave it out to show the entry for every target. */
    isVisible?(target: MenuTargets[M]): boolean;
    /** Gets who or what the menu is for. Volt closes the menu after the click. */
    onClick(target: MenuTargets[M]): void;
}

/** Entries in the menus of Volt. See `MenuName` for the menus. */
export interface PluginMenus {
    add<M extends MenuName>(entry: MenuEntry<M>): PluginHandle;
}

export interface RoomTool {
    id: string;
    /** Image address, usually from `volt.asset()`. */
    icon: string;
    /** A text key or a plain text. */
    label: string;
    order?: number;
    onClick(): void;
}

/** Entries in the room tools panel, after the tools of Volt. */
export interface PluginRoomTools {
    add(tool: RoomTool): PluginHandle;
    /**
     * Since API 1.6. Marks floor furni in the room with the glow of a Wired selection. A new call replaces the furni of the
     * last call, and an empty list removes the glow. At most 1000 furni. A furni that comes into the room later gets no glow.
     */
    highlightFurni(furniIds: readonly number[]): void;
    /**
     * Since API 1.6. While the handle lives, Shift and a drag on the room floor select an area of tiles, with the area tool
     * of Wired. Furni are see-through while Shift is down. The handler gets the area when the mouse button goes up.
     */
    onAreaSelect(handler: (area: RoomArea) => void): PluginHandle;
    /**
     * Since API 1.5. While the handle lives, a click on the room floor gives the handler its tile, and the own avatar
     * does not walk there. A click on a furni or an avatar works as usual. When two handles wait, the newest gets the tile.
     * No tile comes while the player moves furni, watches as a spectator or plays in a game room.
     */
    onTileSelect(handler: (tile: RoomTile) => void): PluginHandle;
}

/** Since API 1.5. One tile of the room floor. */
export interface RoomTile {
    x: number;
    y: number;
}

/** Since API 1.6. A rectangle of tiles: the corner with the lowest x and y, and its size in tiles. */
export interface RoomArea {
    x: number;
    y: number;
    width: number;
    length: number;
}

/**
 * Chat commands that only need the client. The command is `:`, the plugin id, a hyphen and a word of 1 to 24 lower-case
 * letters or digits, for example `:battlepass-top`. So a command of Volt or of the emulator is never taken over.
 */
export interface PluginChat {
    /** `args` are the words after the command. The text does not go to the room. */
    registerCommand(command: string, handler: (args: string[], text: string) => void): PluginHandle;
    /** Since API 1.6. */
    readonly field: PluginChatField;
    /** Since API 1.11. */
    readonly lines: PluginChatLines;
}

/** Since API 1.11. The chat lines of the room the player is in. */
export interface PluginChatLines {
    /**
     * Changes the text of a chat line in the room and in the chat history. `id` comes from the event `chat.received`. The text is plain text
     * of at most 1,000 characters. The player can still see the original text: as a hover hint on a computer, and as a second line in the chat history
     * on a phone. A report always sends the original text. False when nothing can show the text any more, or the text has no visible character.
     */
    setText(id: number, text: string): boolean;
}

/** The text and the focus of the chat field of the room. */
export interface ChatFieldState {
    /** The text in the field. Empty when there is no chat field, for example on the hotel view or while the flood block runs. */
    text: string;
    /** True while the field has the keyboard focus. */
    focused: boolean;
}

/** A key pressed in the chat field. Only these keys reach a plugin, never while an input method composes, and never with Ctrl, Alt or Meta held. */
export interface ChatFieldKey {
    key: 'ArrowUp' | 'ArrowDown' | 'Tab' | 'Enter' | 'Escape';
    shiftKey: boolean;
    /** The text in the field when the key was pressed. */
    text: string;
}

/** The list that a plugin draws for the chat field, for the WAI-ARIA combobox state of the field. */
export interface ChatFieldPopup {
    /** The id of the element with `role="listbox"`. */
    listId: string;
    /** The id of the highlighted option, or an empty text. */
    activeId: string;
}

/** Since API 1.6. */
export interface PluginChatField {
    /** A React hook: the state of the chat field, drawn again when it changes. */
    use(): ChatFieldState;
    /** Puts the text in the chat field with the caret at the end, as if the player typed it. Does nothing when there is no chat field. */
    setText(text: string): void;
    /** Runs before Volt uses a key in the chat field. Return true when the plugin used the key: Volt and the browser then do nothing with it. A handler that throws counts as false. */
    onKey(handler: (key: ChatFieldKey) => boolean | void): PluginHandle;
    /** Marks the chat field as a combobox with an open list: `aria-expanded="true"`, `aria-controls` and `aria-activedescendant`. `null` marks the list as closed. Volt takes the mark away when the plugin stops. */
    setPopup(popup: ChatFieldPopup | null): void;
}

export interface SettingsTab {
    id: string;
    /** A text key or a plain text. It is the entry in the settings menu and the title of the window. */
    label: string;
    order?: number;
    /** Draws the content of the window with the public interface parts. Volt draws the window frame. */
    component: ComponentType;
}

/** A page in the settings of the player, and values that stay in the browser, separate for each plugin. */
export interface PluginSettings {
    addTab(tab: SettingsTab): PluginHandle;
    get<T>(key: string, fallback: T): T;
    /** Saves the value and draws again every part that reads it with `use`. False when the browser blocks storage or the plugin is over its storage limit. */
    set(key: string, value: unknown): boolean;
    /** A React hook: the value, drawn again when it changes. */
    use<T>(key: string, fallback: T): T;
}

/**
 * The places for small parts: under the purse, in the room view, on the hotel view, above the chat field, above the message
 * field of the messenger, at the bottom of each info stand, and above each avatar in the room.
 */
export type ScreenPlace = keyof ScreenPlaceProps;

/** The props each place gives its parts. An info stand gives who or what it shows. */
export interface ScreenPlaceProps {
    purse: {};
    room: {};
    'hotel-view': {};
    /** Since API 1.6. A box above the chat field of the room, as wide as the field. Its bottom edge is the top edge of the field. */
    'chat-field': {};
    /**
     * Since API 1.7. A box above the message field of the messenger, as wide as the field. Its bottom edge is the top edge of
     * the field. Volt draws it only while the open chat is with a friend. `friendId` is that friend, and `text` is what the
     * player typed in the field and has not sent yet.
     */
    messenger: { friendId: number; text: string };
    'user-infostand': { target: AvatarTarget };
    'own-avatar-infostand': { target: AvatarTarget };
    'pet-infostand': { target: PetTarget };
    'bot-infostand': { target: BotTarget };
    'furni-infostand': { target: FurniTarget };
    /**
     * Since API 1.5. Volt draws the part once above each avatar in the room: players, pets and bots. The part follows its
     * avatar and takes no clicks. Draw nothing (null) for an avatar that needs no part.
     */
    avatar: { target: RoomAvatar };
}

export interface ScreenPart<P extends ScreenPlace = ScreenPlace> {
    id: string;
    place: P;
    order?: number;
    component: ComponentType<ScreenPlaceProps[P]>;
}

export interface PluginScreen {
    /** An error while the part draws removes only that part, and it counts as an error of the plugin. */
    add<P extends ScreenPlace>(part: ScreenPart<P>): PluginHandle;
}

export interface BubbleOptions {
    message: string;
    /** Image address, usually from `volt.asset()`. */
    image?: string;
    /** A Volt link that opens when the player clicks the bubble. */
    link?: string;
}

export interface NotificationAlertOptions {
    message: string;
    title?: string;
    /** A Volt link for the button of the alert. */
    link?: string;
    linkText?: string;
}

/** Notifications in the look of Volt. All texts are plain text. */
export interface PluginNotifications {
    bubble(options: BubbleOptions): void;
    alert(options: NotificationAlertOptions): void;
}

export interface PluginSounds {
    /** A sound of the hotel by its name, for example `credits`. Like every sound of Volt, it plays only after the first click of the player. */
    play(name: string): void;
    /** A sound file in the plugin folder, at the system volume of the player. Volt stops it when the plugin stops. */
    playFile(path: string): void;
}

/** A value that a plugin can read at any time with `get`, or with `use` in a React part, which draws again when it changes. */
export interface StateValue<T> {
    get(): T;
    use(): T;
}

export interface PlayerState {
    userId: number;
    name: string;
    figure: string;
    gender: string;
    motto: string;
    clubLevel: number;
}

export interface RoomState {
    roomId: number;
    /** Empty until the room data arrives. */
    name: string;
    ownerId: number;
    ownerName: string;
    isOwner: boolean;
    /** 0 for a visitor, 4 for the owner. */
    controllerLevel: number;
}

export interface CurrenciesState {
    credits: number;
    /** Other currencies by their type, for example 0 for duckets and 5 for diamonds. */
    points: Readonly<Record<number, number>>;
}

export interface InventoryFurni {
    typeId: number;
    kind: 'floor' | 'wall';
    name: string;
    count: number;
    /** The ids of the furni, so a plugin sees which ones left the inventory. Since API 1.8. */
    itemIds: readonly number[];
}

export interface InventoryState {
    /** False until Volt loaded the inventory. Reading it asks Volt to load it. */
    loaded: boolean;
    furni: readonly InventoryFurni[];
    badges: readonly string[];
}

/** Read only. A plugin cannot change any of these values. */
export interface PluginStateApi {
    player: StateValue<PlayerState | null>;
    /** The keys of the permissions the player has, for example `moderation.tool`. */
    permissions: StateValue<readonly string[]>;
    room: StateValue<RoomState | null>;
    currencies: StateValue<CurrenciesState>;
    inventory: StateValue<InventoryState>;
    /** A value of the client config. Config values do not change while the page runs. */
    config<T>(key: string, fallback: T): T;
}

export interface FurniInfo {
    typeId: number;
    kind: 'floor' | 'wall';
    className: string;
    name: string;
    description: string;
    iconUrl: string;
}

export interface BadgeInfo {
    code: string;
    name: string;
    description: string;
    imageUrl: string;
}

export interface CurrencyInfo {
    type: number;
    name: string;
    iconUrl: string;
}

/** Names and pictures from the game data of the hotel. */
export interface PluginGameData {
    /** Null when the furni data has no such type. */
    furni(typeId: number, kind?: 'floor' | 'wall'): FurniInfo | null;
    badge(code: string): BadgeInfo;
    /** -1 is credits. */
    currency(type: number): CurrencyInfo;
}

/**
 * Since API 1.11. Shows other texts in the place of the hotel texts: the localization texts, the names and descriptions of furni and
 * products, and the captions and texts of catalog pages. Texts of players are never part of this.
 */
export interface PluginHotelTexts {
    /**
     * Gives Volt replacements: the key is a hotel text exactly as the hotel has it, the value is the text to show in its place.
     * New entries come on top of the earlier ones. Returns how many Volt took, and throws a `TypeError` for a value that is not an object.
     *
     * Volt drops a replacement that does not have the same HTML tags in the same order, does not have the same `%name%` parameters, has more
     * line breaks, starts with `event:`, `http://`, `https://`, `/` or `:` or like another address, has `${`, `%{` or `<!` in it, is the key
     * of a hotel text, or is much longer than the hotel text. The page "Extension points" has the full list.
     */
    replace(replacements: Record<string, string>): number;
    /**
     * Removes all replacements of this plugin, for example before it changes the language. Volt then reports missing texts to this plugin
     * again. A text that Volt drew but did not report or replace yet comes in the next batch.
     */
    clear(): void;
    /**
     * Calls the handler with hotel texts that Volt drew and that no plugin has a replacement for.
     * Texts come in batches, at most every 250 ms. Each handler gets a text once until its plugin calls `clear()`, and only texts that Volt
     * draws after the handler was added. Links, paths, commands and other values that the client uses never come.
     */
    onMissing(handler: (texts: string[]) => void): PluginHandle;
}

/** An avatar in the room: a player, a pet or a bot. */
export interface RoomAvatar {
    kind: 'user' | 'pet' | 'bot' | 'rentable-bot';
    /** The user id, pet id or bot id. */
    id: number;
    name: string;
    roomIndex: number;
    isOwn: boolean;
}

export type AvatarClicked = RoomAvatar;

export interface ChatReceived {
    /** Since API 1.11. The id of this chat line, for `volt.chat.lines.setText`. */
    id: number;
    roomIndex: number;
    /** The user id, or -1 for a pet or a bot. */
    userId: number;
    name: string;
    text: string;
    kind: 'chat' | 'shout' | 'whisper';
}

/** What a plugin gets after something happened. */
export interface PluginEventValues {
    'room.entered': { roomId: number };
    'room.left': { roomId: number };
    'avatar.clicked': AvatarClicked;
    /** Since API 1.5. An avatar came into the room. When the player enters a room, it comes for each avatar there. */
    'avatar.joined': RoomAvatar;
    /** Since API 1.5. An avatar left the room. It does not come when the player leaves the room: then `room.left` comes. */
    'avatar.left': RoomAvatar;
    /** Since API 1.5. A furni came into the room. When the player enters a room, it comes for each furni there. */
    'furni.placed': FurniTarget;
    /** Since API 1.5. A furni left the room: picked up or deleted. It does not come when the player leaves the room. */
    'furni.removed': FurniTarget;
    'furni.clicked': FurniTarget;
    'chat.received': ChatReceived;
    /** -1 is credits. */
    'purse.changed': { currency: number; amount: number; previous: number };
}

export type PluginEventName = keyof PluginEventValues;

export interface PluginEvents {
    on<N extends PluginEventName>(name: N, handler: (value: Readonly<PluginEventValues[N]>) => void): PluginHandle;
}

/** What a plugin gets before something happens. The fields a hook can change are named in the field comments. */
export interface PluginHookValues {
    /** A hook can change `text`. */
    'chat.send': { text: string; kind: 'chat' | 'shout' | 'whisper'; recipient: string };
    /** A hook can change `link`. Links of the plugin system itself (`volt/...`) do not pass hooks. */
    'link.open': { link: string };
    /** Runs before a menu over a figure or the furni info stand opens. A hook can only cancel. */
    'menu.open': { [M in MenuOpenName]: { menu: M; target: Readonly<MenuTargets[M]> } }[MenuOpenName];
    /** A hook can change `message` and `title`. A changed text is shown as plain text. */
    'notification.show': { kind: 'bubble' | 'alert'; message: string; title: string };
}

export type PluginHookName = keyof PluginHookValues;

/** The menus that pass the `menu.open` hooks before they open. */
export type MenuOpenName = 'user' | 'own-avatar' | 'pet' | 'bot' | 'furni-infostand';

/** Return nothing to go on, false to cancel, or the value with changes. A promise counts only when it is done in 500 ms. */
export type HookAnswer<T> = void | boolean | Partial<T> | Promise<void | boolean | Partial<T>>;

export interface HookOptions {
    /** Lower numbers run first. Equal numbers keep the order of the plugin ids. */
    order?: number;
}

/**
 * Handlers that run before an action, in order. Each one gets the value the one before it gave.
 * A hook that throws, fails or does not answer in 500 ms counts as an error, and the action goes on as if the hook was not there.
 */
export interface PluginHooks {
    on<N extends PluginHookName>(name: N, handler: (value: Readonly<PluginHookValues[N]>) => HookAnswer<PluginHookValues[N]>, options?: HookOptions): PluginHandle;
}

/** Editors for the Wired boxes of the plugin's server part. */
export interface PluginWired {
    /**
     * Registers the editor that a box with its own editor names as `component`, for example `wirer.check`. The name starts with
     * the plugin id and a dot. While the client part does not run, or after the editor throws, Volt shows the form that it builds
     * from the fields of the box.
     */
    registerEditor(name: string, component: ComponentType<WiredEditorProps>): PluginHandle;
}

export type WiredKind = 'effect' | 'condition' | 'trigger';

/** A field that edits one int slot of the box. */
export interface WiredSlotField<Type extends 'number' | 'check' | 'choice' | 'team'> {
    type: Type;
    label: string;
    slot: number;
    min: number;
    max: number;
    default: number;
}

/**
 * A field of a plugin box, from the list that the emulator sends. A `check` is 0 or 1, a `choice` is the index of an option,
 * a `team` is 1 red, 2 green, 3 blue or 4 yellow. A box has at most one `text`, `furni`, `userSource`, `furniSource` and `delay`.
 */
export type WiredField =
    | WiredSlotField<'number' | 'check' | 'team'>
    | (WiredSlotField<'choice'> & { options: string[] })
    | { type: 'text' | 'furni'; label: string; max: number }
    | { type: 'userSource' | 'furniSource' | 'delay'; label: string };

/** A plugin box whose editor Volt draws. */
export interface WiredEditorEntry {
    kind: WiredKind;
    /** The code in the editor packet, from 20000 to 29999. */
    code: number;
    plugin: string;
    box: string;
    /** 2 for a form that Volt builds from the fields, 3 for an editor of the client part. */
    way: 2 | 3;
    component?: string;
    fields: WiredField[];
}

/** The settings of the box in the editor. Volt saves them when the player clicks the save button. */
export interface WiredBoxValues {
    /** The int of each slot, from slot 0 to the highest slot of a field. */
    numbers: number[];
    text: string;
    /** 0 the furni of the event, 100 the picked furni, 200 the selector, 201 the signal. */
    furniSource: number;
    /** 0 the user of the event, 200 the selector, 201 the signal. */
    userSource: number;
    /** The delay of an effect, as the hotel's effects save it. */
    delay: number;
}

/**
 * The props of an editor of a client part. Draw the fields of the box with the Wired form parts. Volt draws the frame, the
 * title, the furni picks, the delay, the furni and user sources, and the save and cancel buttons.
 */
export interface WiredEditorProps {
    box: WiredEditorEntry;
    values: WiredBoxValues;
    /** Changes some of the values. The emulator checks them when the player saves, and keeps the old settings when they do not fit. */
    change(values: Partial<WiredBoxValues>): void;
}

export interface PluginStore<T> {
    use(): T;
    get(): T;
    set(value: T | ((previous: T) => T)): void;
}

/**
 * Errors in the handlers that a plugin gives to Volt are caught. After 3 errors in one session Volt stops the plugin
 * and removes everything it added.
 */
export interface VoltPlugin {
    activate(volt: VoltPluginApi): void | Promise<void>;
    /** Only for things the plugin made outside the API. Volt removes everything it added through the API. */
    deactivate?(): void;
}

export declare function definePlugin(plugin: VoltPlugin): VoltPlugin;

/** The file `plugin.json` in the plugin folder. The folder name is the id. */
export interface PluginManifest {
    /** 3 to 24 lower-case letters and digits, the first one a letter. */
    id: string;
    name?: string;
    /** 1 to 32 characters for a plugin with `messages`. */
    version?: string;
    authors?: string[];
    /** The plugin API the plugin needs, for example `1.2`. */
    api: string;
    /** The built entry file. The build writes its hashed name. */
    entry: string;
    styles?: string[];
    /** Text files by language, for example `{ "en": "texts/en.json" }`. Volt loads the language of the hotel (`base.locale`), else its base language, else `en`. */
    texts?: Record<string, string>;
    /**
     * A plugin with this whole number needs its server part, the server plugin with the same id. Volt starts it only while
     * the server plugin runs with the same `messages` number. Do not write it by hand in a two-part plugin: the build takes
     * it from the `messages.json` of the server part and writes it into `dist/plugin.json`.
     */
    messages?: number;
    /**
     * Since API 1.3. The theme values of the plugin. Each name is `--<plugin id>-<word>`. Volt sets the default on the page
     * root under the plugin CSS, so a theme that sets the same name in its `values` wins. The plugin status window lists them.
     */
    values?: Record<`--${string}`, DeclaredThemeValue>;
    /** Since API 1.10. The built file that draws in photos. The build writes it when the plugin has `src/photo.ts`. */
    photo?: string;
}

/**
 * Since API 1.10. The default export of `src/photo.ts` in a two-part plugin. The camera calls it in a page of its own, when the room of the
 * photo is ready. It draws in that room and may return a function that takes the drawing away after the photo.
 * The page has only the Renderer and `pixi.js`: no `volt` object, no interface parts and no player.
 * `data` is the answer of the server part to the request that `photo` in its `plugin.json` names.
 */
export type PhotoDrawing<TData = unknown> = (photo: { readonly roomId: number; readonly data: TData }) => void | (() => void) | Promise<void | (() => void)>;

export interface DeclaredThemeValue {
    /** The standard value. It may read a contract value, such as `var(--habbo-success)`, so the plugin follows every theme. */
    default: string;
    /** One plain sentence: where the value shows. Theme authors read it in the plugin status window. */
    description: string;
}

export interface WindowProps {
    title: string;
    width?: number;
    height?: number;
    children?: ReactNode;
}

export interface ButtonProps {
    onClick?(): void;
    disabled?: boolean;
    variant?: 'primary' | 'secondary' | 'danger';
    children?: ReactNode;
}

export interface TextProps {
    bold?: boolean;
    small?: boolean;
    center?: boolean;
    variant?: 'normal' | 'gray' | 'danger' | 'success';
    children?: ReactNode;
}

export interface TabItem {
    id: string;
    label: string;
    /** A number on the tab. 0 hides it. */
    count?: number;
}

export interface TabsProps {
    tabs: TabItem[];
    active: string;
    onChange(id: string): void;
}

export interface InputProps {
    value: string;
    onChange(value: string): void;
    placeholder?: string;
    maxLength?: number;
    type?: 'text' | 'number';
    disabled?: boolean;
}

export interface CheckboxProps {
    checked: boolean;
    onChange(checked: boolean): void;
    label?: string;
    disabled?: boolean;
}

export interface FlexProps {
    column?: boolean;
    gap?: 0 | 1 | 2 | 3;
    center?: boolean;
    wrap?: boolean;
    children?: ReactNode;
}

export interface ScrollAreaProps {
    height?: number;
    maxHeight?: number;
    children?: ReactNode;
}

export interface ProgressBarProps {
    value: number;
    max?: number;
    text?: string;
}

/** The frame of a Volt window, with a title and a close button. It can be dragged and remembers its position. */
export declare const Window: FC<WindowProps>;
export declare const Button: FC<ButtonProps>;
/** Text is always plain text, never HTML. */
export declare const Text: FC<TextProps>;
export declare const Tabs: FC<TabsProps>;
/** A text field. */
export declare const Input: FC<InputProps>;
export declare const Checkbox: FC<CheckboxProps>;
export declare const Flex: FC<FlexProps>;
export declare const Column: FC<Omit<FlexProps, 'column'>>;
export declare const ScrollArea: FC<ScrollAreaProps>;
export declare const ProgressBar: FC<ProgressBarProps>;
export declare const LoadingSpinner: FC<{}>;

export interface DropdownOption<T extends string | number> {
    value: T;
    label: string;
}

export interface DropdownProps<T extends string | number> {
    options: DropdownOption<T>[];
    value: T;
    onChange(value: T): void;
    disabled?: boolean;
}

export interface GridProps {
    /** Columns of equal width. Without it the parts fill the row. */
    columns?: number;
    gap?: 0 | 1 | 2 | 3;
    children?: ReactNode;
}

export interface FormGroupProps {
    label?: string;
    children?: ReactNode;
}

export interface SliderProps {
    value: number;
    onChange(value: number): void;
    min?: number;
    max?: number;
    step?: number;
    disabled?: boolean;
}

export interface AvatarImageProps {
    figure: string;
    gender?: 'M' | 'F';
    /** 0 to 7. 2 looks to the front right. */
    direction?: number;
    headOnly?: boolean;
    scale?: number;
}

export interface FurniImageProps {
    typeId: number;
    kind?: 'floor' | 'wall';
    direction?: number;
}

export interface BadgeImageProps {
    code: string;
    /** A group badge code instead of a badge code. */
    isGroup?: boolean;
    grayscale?: boolean;
    scale?: number;
}

export interface PetImageProps {
    typeId: number;
    paletteId?: number;
    /** A colour as a number, for example 0xffffff. */
    color?: number;
    direction?: number;
    headOnly?: boolean;
}

export interface CurrencyIconProps {
    /** -1 is credits. */
    type: number;
    big?: boolean;
}

export declare function Dropdown<T extends string | number>(props: DropdownProps<T>): ReactNode;
export declare const Grid: FC<GridProps>;
/** A group of fields with a label above them. */
export declare const FormGroup: FC<FormGroupProps>;
export declare const Slider: FC<SliderProps>;
export declare const AvatarImage: FC<AvatarImageProps>;
export declare const FurniImage: FC<FurniImageProps>;
export declare const BadgeImage: FC<BadgeImageProps>;
export declare const PetImage: FC<PetImageProps>;
export declare const CurrencyIcon: FC<CurrencyIconProps>;
export interface WiredSectionProps {
    title?: string;
    children?: ReactNode;
}

export interface WiredNumberFieldProps {
    label: string;
    value: number;
    min: number;
    max: number;
    onChange(value: number): void;
}

export interface WiredCheckFieldProps {
    label: string;
    checked: boolean;
    onChange(checked: boolean): void;
}

export interface WiredChoiceFieldProps {
    label: string;
    options: string[];
    /** The index of the chosen option. */
    value: number;
    onChange(index: number): void;
}

export interface WiredTeamFieldProps {
    label: string;
    /** 1 red, 2 green, 3 blue, 4 yellow. */
    value: number;
    onChange(team: number): void;
}

export interface WiredTextFieldProps {
    label: string;
    value: string;
    maxLength?: number;
    onChange(text: string): void;
}

/**
 * The Wired form parts. They look like the parts of the hotel's own Wired editors and work only in a Wired editor.
 * Each field part is a section with the label as its title. All texts are plain text.
 */
export declare const WiredSection: FC<WiredSectionProps>;
export declare const WiredNumberField: FC<WiredNumberFieldProps>;
export declare const WiredCheckField: FC<WiredCheckFieldProps>;
export declare const WiredChoiceField: FC<WiredChoiceFieldProps>;
export declare const WiredTeamField: FC<WiredTeamFieldProps>;
export declare const WiredTextField: FC<WiredTextFieldProps>;

/**
 * The parts of the Volt interface that a theme can replace, with the props Volt gives each one.
 * `isInRoom` is false while the hotel view shows.
 */
export interface PartProps {
    /** The whole interface inside the shell. The loading, error and lost-connection screens and the window layer stay with Volt. */
    'core.root': { isInRoom: boolean };
    'core.hotel-view': {};
    'core.toolbar': { isInRoom: boolean };
    'core.mod-tools': {};
    'core.wired-creator-tools': {};
    'core.wired-transaction-logs': {};
    'core.variables-explorer': {};
    'core.room': {};
    'core.chat-history': {};
    'core.wired': {};
    'core.avatar-editor': {};
    'core.badge-leaderboard': {};
    'core.achievements': {};
    'core.habbicon-hub': {};
    'core.navigator': {};
    'core.navigator-windows': {};
    'core.voltbubble-hidden': {};
    'core.inventory': {};
    'core.catalog': {};
    'core.cursed-dragon-adoption': {};
    'core.collectibles-hub': {};
    'core.collectibles-reward-box': {};
    'core.friends': {};
    /** The purse, the plugin parts under it, and the quests, offers and notices below it. Replacing it replaces all of them. */
    'core.right-side': {};
    /** Only the purse and the plugin parts of the place `purse` under it. */
    'core.purse': {};
    /** The info stand, the panel in the lower right corner for the avatar, pet, bot or furni the player clicked. On a phone it is a sheet. */
    'core.infostand': { subject: InfoStandSubject; close(): void };
    'core.user-settings': {};
    'core.vault': {};
    'core.quests': {};
    'core.quest-completed': {};
    'core.daily-tasks': {};
    'core.reward-track': {};
    'core.user-profile': {};
    'core.groups': {};
    'core.group-forum': {};
    'core.camera': {};
    'core.help': {};
    'core.habbo-pages': {};
    'core.guide-tool': {};
    'core.hc-center': {};
    'core.campaign': {};
    'core.game-center': {};
    'core.snow-war': {};
    'core.floorplan-editor': {};
    'core.install-prompt': {};
}

export type PartId = keyof PartProps;

/** Who or what an info stand shows, with the same target as its menu. */
export type InfoStandSubject = { [N in InfoStandName]: { kind: N; target: Readonly<MenuTargets[N]> } }[InfoStandName];

/**
 * A place in a part where Volt draws another part. A theme part draws it with `<Place name="..." />`.
 * `room.canvas` is where Volt puts the game canvas of the room, and `right-side.notifications` is where the alerts, bubbles and confirms go.
 * Without a place, Volt draws each one at its standard place.
 */
export type PlaceName = 'toolbar.chat-field' | 'toolbar.friend-bar' | 'room.canvas' | 'right-side.notifications';

export interface PlaceProps {
    name: PlaceName;
    id?: string;
    className?: string;
    style?: CSSProperties;
}

/**
 * Marks where Volt draws the part that belongs in this place. Without it, Volt draws that part at its standard place.
 * Only a theme part takes a place. In a plugin window it is a plain element, and the plugin gets a warning.
 */
export declare const Place: FC<PlaceProps>;

/** A drop-down with the themes that the hotel offers and the pick of the player, as in the settings of Volt, and the switch "Dark mode" when the running theme has a dark look. It draws nothing when there is nothing to pick. */
export declare const ThemePicker: FC<{}>;

/** The props of `VoltPart`: the id and the props of that part. Without a type argument it is a union, one member for each part. */
export type VoltPartProps<Id extends PartId = PartId> = Id extends PartId ? { id: Id } & PartProps[Id] : never;

/**
 * Draws the part with this id where a theme part wants it, with the guard and the fall-back of Volt.
 * It draws the theme part when the theme replaced that id, and else the Volt part. Inside the theme part of the same id it draws the Volt part.
 * Only for themes. In a plugin window it draws nothing, and the plugin gets a warning.
 */
export declare function VoltPart<Id extends PartId>(props: VoltPartProps<Id>): ReactNode;

export * from './theme';

/** The object that the theme code gets. */
export interface VoltThemeApi {
    /** The theme id. */
    readonly id: string;
    readonly parts: ThemeParts;
    /** The address of a file in the theme folder. */
    asset(path: string): string;
    /** The themes the player can pick. A theme that replaces the settings window or the root should offer the pick, for example with `ThemePicker`. */
    readonly choices: ThemeChoices;
    /** The same read-only values as `volt.state` of a plugin, such as the purse: `theme.state.currencies.use()`. */
    readonly state: PluginStateApi;
    /** The same names and pictures as `volt.gameData` of a plugin. */
    readonly gameData: PluginGameData;
    readonly links: ThemeLinks;
}

export interface ThemeLinks {
    /** Opens a Volt link, for example `catalog/open` or `habboUI/open/hccenter`. See the list of links in extension-points.md. */
    open(link: string): void;
}

export interface ThemeOption {
    /** A theme id, or `standard` for the standard look of Volt. */
    id: string;
    /** The name from theme.json, or the id while the name loads. Volt translates the name of `standard` itself. */
    name: string;
}

export interface ThemeChoiceState {
    /** The standard look and each theme of `theme.choices`. Empty when the hotel offers no choice. */
    options: readonly ThemeOption[];
    /** The id of the option that is picked now. */
    current: string;
    /** A text for the player, for example when the picked theme failed and Volt shows the standard look. */
    notice: string | null;
    /** True when the running theme has a dark look (`darkMode` in its theme.json). Only then a dark mode switch makes sense. */
    hasDarkMode: boolean;
    /** True when the player turned the dark mode on. It is kept on this device and holds for every theme with a dark look. */
    darkMode: boolean;
}

export interface ThemeChoices {
    /** A React hook: the options, the pick, the notice and the dark mode. It draws again when they change. */
    use(): ThemeChoiceState;
    /** Picks a theme id, or `standard`. Volt takes back the running theme and applies the new one at once. The pick is kept on this device. */
    pick(id: string): void;
    /** Turns the dark mode on or off. It applies at once and is kept on this device. */
    pickDarkMode(on: boolean): void;
}

export interface ThemeParts {
    /**
     * Draws `component` in the place of the Volt part `id`. When it throws while it draws, Volt draws its own part again.
     * Volt uses only the parts that are replaced before the interface is drawn.
     */
    replace<Id extends PartId>(id: Id, component: ComponentType<PartProps[Id]>): void;
}

export interface VoltTheme {
    activate(theme: VoltThemeApi): void | Promise<void>;
}

export declare function defineTheme(theme: VoltTheme): VoltTheme;
