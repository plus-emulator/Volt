import { ComponentType } from 'react';
import type { MenuName, ScreenPlace } from '../../packages/plugin-sdk';
import { createVoltStore } from '../state/createVoltStore';
import type { PluginInstance } from './pluginRuntime';

/** The link that opens the plugin status window for staff. */
export const PLUGIN_STATUS_LINK = 'volt/plugin-status';

export interface PluginWindow {
    pluginId: string;
    /** The start of the plugin that added the window. */
    plugin: PluginInstance;
    component: ComponentType;
    isOpen: boolean;
}

export interface PluginToolbarItem {
    id: string;
    pluginId: string;
    icon: string;
    label: string;
    order: number;
    badge: number;
    /** Guarded: it never throws. */
    onClick: () => void;
}

export interface PluginDialog {
    key: number;
    pluginId: string;
    kind: 'confirm' | 'alert' | 'prompt';
    title: string;
    message: string;
    confirmText: string;
    cancelText: string;
    danger: boolean;
    value: string;
    maxLength: number;
    /** The value of the prompt, true or false for a confirm, null for cancel. */
    answer: (value: string | boolean | null) => void;
}

export interface PluginMenuEntry {
    id: string;
    pluginId: string;
    menu: MenuName;
    label: string;
    /** Only the "me" menu draws an icon. */
    icon?: string;
    order: number;
    /** Guarded: it never throws, and it is false after an error. */
    isVisible: (target: object) => boolean;
    /** Guarded: it never throws. */
    onClick: (target: object) => void;
}

export interface PluginRoomTool {
    id: string;
    pluginId: string;
    icon: string;
    label: string;
    order: number;
    /** Guarded: it never throws. */
    onClick: () => void;
}

/** A small part in a fixed place of the screen, or a page of the settings. */
export interface PluginPanel {
    id: string;
    pluginId: string;
    plugin: PluginInstance;
    order: number;
    component: ComponentType;
}

export interface PluginScreenPart extends PluginPanel {
    place: ScreenPlace;
}

export interface PluginSettingsTab extends PluginPanel {
    label: string;
    isOpen: boolean;
}

interface PluginPartsState {
    windows: Readonly<Record<string, PluginWindow>>;
    toolbarItems: Readonly<Record<string, PluginToolbarItem>>;
    menuEntries: Readonly<Record<string, PluginMenuEntry>>;
    roomTools: Readonly<Record<string, PluginRoomTool>>;
    screenParts: Readonly<Record<string, PluginScreenPart>>;
    settingsTabs: Readonly<Record<string, PluginSettingsTab>>;
    dialogs: readonly PluginDialog[];
    isStatusOpen: boolean;
}

type RecordKey = 'windows' | 'toolbarItems' | 'menuEntries' | 'roomTools' | 'screenParts' | 'settingsTabs';

/** Everything that plugins added to the interface. Volt draws it. */
export const usePluginParts = createVoltStore<PluginPartsState>()(() => ({
    windows: {},
    toolbarItems: {},
    menuEntries: {},
    roomTools: {},
    screenParts: {},
    settingsTabs: {},
    dialogs: [],
    isStatusOpen: false
}));

export const setPluginWindowOpen = (id: string, nextIsOpen: (isOpen: boolean) => boolean) =>
    usePluginParts.setState((state) => {
        const window = state.windows[id];
        const isOpen = window ? nextIsOpen(window.isOpen) : false;

        if (!window || window.isOpen === isOpen) return state;

        return { windows: { ...state.windows, [id]: { ...window, isOpen } } };
    });

export const setSettingsTabOpen = (id: string, isOpen: boolean) =>
    usePluginParts.setState((state) => {
        const tab = state.settingsTabs[id];

        return !tab || tab.isOpen === isOpen ? state : { settingsTabs: { ...state.settingsTabs, [id]: { ...tab, isOpen } } };
    });

export const addRecord = <Key extends RecordKey>(key: Key, id: string, value: PluginPartsState[Key][string]) =>
    usePluginParts.setState((state) => ({ [key]: { ...state[key], [id]: value } }) as unknown as Pick<PluginPartsState, Key>);

export const removeRecord = <Key extends RecordKey>(key: Key, id: string) =>
    usePluginParts.setState((state) => {
        const { [id]: removed, ...rest } = state[key];

        return { [key]: rest } as Pick<PluginPartsState, Key>;
    });

/** Order is the declared number first, then the plugin id, so it is the same on every load. */
export const sortByOrder = <T extends { order: number; pluginId: string; id: string }>(items: Iterable<T>) =>
    [...items].sort((a, b) => a.order - b.order || a.pluginId.localeCompare(b.pluginId) || a.id.localeCompare(b.id));

export const sortToolbarItems = (items: Readonly<Record<string, PluginToolbarItem>>) => sortByOrder(Object.values(items));

let resolveHotelReady: () => void;

/** Resolves when the hotel view or a room is on screen for the first time. Plugins start then. */
export const hotelReady = new Promise<void>((resolve) => {
    resolveHotelReady = resolve;
});

export const markHotelReady = () => resolveHotelReady();
