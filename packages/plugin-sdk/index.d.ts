import type { ComponentType, CSSProperties, FC, ReactNode } from 'react';

/** The stable plugin API. Version 1.1. Everything a plugin adds through it is removed when the plugin stops. */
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

/**
 * Named JSON messages between the client part and the server part of the plugin. The plugin needs `messages` in `plugin.json`.
 * A name is the plugin id, a dot, then 1 to 64 letters, digits, dots, hyphens or underscores, for example `battlepass.claim`.
 * The server part sends its first data when `activate` is done, so add the handlers in `activate`.
 */
export interface PluginMessages {
    /** Calls `handler` with the body of each message with this name from the server part. */
    on<T = unknown>(name: string, handler: (body: T) => void): PluginHandle;
    /** Sends a message to the server part. Throws, and sends nothing, when the name is not the plugin's own or the JSON body is over 8 KB. */
    send(name: string, body?: object): void;
    /**
     * Sends a question and gives the body of the answer. Rejects when the name is not the plugin's own, the JSON body is
     * over 8 KB, or no answer comes in 5 seconds, for example because the server handler failed.
     */
    request<T = unknown>(name: string, body?: object): Promise<T>;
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
    /** The plugin API the plugin needs, for example `1.1`. */
    api: string;
    /** The built entry file. The build writes its hashed name. */
    entry: string;
    styles?: string[];
    /** Text files by language, for example `{ "en": "texts/en.json" }`. Volt loads the language of the hotel (`base.locale`), else its base language, else `en`. */
    texts?: Record<string, string>;
    /**
     * A plugin with this whole number needs its server part, the server plugin with the same id. Volt starts it only while
     * the server plugin runs with the same `messages` number. Raise it in both parts when the messages change in a way
     * that the other part cannot read.
     */
    messages?: number;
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

/** The parts of the Volt interface that a theme can replace, with the props Volt gives each one. */
export interface PartProps {
    'core.toolbar': { isInRoom: boolean };
    'core.navigator': {};
}

export type PartId = keyof PartProps;

/** A place in a part where Volt draws another part. A theme part draws it with `<Place name="..." />`. */
export type PlaceName = 'toolbar.chat-field' | 'toolbar.friend-bar';

export interface PlaceProps {
    name: PlaceName;
    id?: string;
    className?: string;
    style?: CSSProperties;
}

/**
 * Marks where Volt draws the part that belongs in this place. Without it, Volt puts the chat field at its standard place.
 * Only a theme part takes a place. In a plugin window it is a plain element, and the plugin gets a warning.
 */
export declare const Place: FC<PlaceProps>;

/** The object that the theme code gets. */
export interface VoltThemeApi {
    /** The theme id. */
    readonly id: string;
    readonly parts: ThemeParts;
    /** The address of a file in the theme folder. */
    asset(path: string): string;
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
