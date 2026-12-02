import type { ComponentType, CSSProperties, FC, ReactNode } from 'react';

/** The stable plugin API. Version 1.0. */
export interface VoltPluginApi {
    /** The plugin id. Every id the plugin gives starts with it and a dot. */
    readonly id: string;
    readonly windows: PluginWindows;
    readonly toolbar: PluginToolbar;
    /** A text of the hotel or of the plugin. `%name%` in the text is replaced by `values.name`. */
    text(key: string, values?: Record<string, string | number>): string;
    /** The address of a file in the plugin folder. */
    asset(path: string): string;
    /** A value that plugin windows can read with `use()` and draw again when it changes. */
    store<T>(initial: T): PluginStore<T>;
}

export interface PluginWindows {
    register(id: string, component: ComponentType): void;
    open(id: string): void;
    close(id: string): void;
    toggle(id: string): void;
}

export interface PluginToolbar {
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

export interface PluginStore<T> {
    use(): T;
    get(): T;
    set(value: T | ((previous: T) => T)): void;
}

export interface VoltPlugin {
    activate(volt: VoltPluginApi): void | Promise<void>;
    /** Only for things the plugin made outside the API. Volt removes everything it added through the API. */
    deactivate?(): void;
}

export declare function definePlugin(plugin: VoltPlugin): VoltPlugin;

export interface WindowProps {
    title: string;
    width?: number;
    height?: number;
    children?: ReactNode;
}

export interface ButtonProps {
    onClick?(): void;
    disabled?: boolean;
    children?: ReactNode;
}

export interface TextProps {
    bold?: boolean;
    children?: ReactNode;
}

export interface ProgressBarProps {
    value: number;
    max?: number;
    text?: string;
}

export declare const Window: FC<WindowProps>;
export declare const Button: FC<ButtonProps>;
export declare const Text: FC<TextProps>;
export declare const ProgressBar: FC<ProgressBarProps>;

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

/** Marks where Volt draws the part that belongs in this place. Without it, Volt puts the chat field at its standard place. */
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
