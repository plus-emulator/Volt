import { ComponentType } from 'react';
import { createVoltStore } from '../state/createVoltStore';

/** The link that opens the plugin status window for staff. */
export const PLUGIN_STATUS_LINK = 'volt/plugin-status';

export interface PluginWindow {
    pluginId: string;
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

interface PluginPartsState {
    windows: Readonly<Record<string, PluginWindow>>;
    toolbarItems: Readonly<Record<string, PluginToolbarItem>>;
    dialogs: readonly PluginDialog[];
    isStatusOpen: boolean;
}

/** The windows, toolbar buttons and dialogs that plugins added. Volt draws them. */
export const usePluginParts = createVoltStore<PluginPartsState>()(() => ({ windows: {}, toolbarItems: {}, dialogs: [], isStatusOpen: false }));

export const setPluginWindowOpen = (id: string, nextIsOpen: (isOpen: boolean) => boolean) =>
    usePluginParts.setState((state) => {
        const window = state.windows[id];
        const isOpen = window ? nextIsOpen(window.isOpen) : false;

        if (!window || window.isOpen === isOpen) return state;

        return { windows: { ...state.windows, [id]: { ...window, isOpen } } };
    });

export const removeRecord = <Key extends 'windows' | 'toolbarItems'>(key: Key, id: string) =>
    usePluginParts.setState((state) => {
        const { [id]: removed, ...rest } = state[key];

        return { [key]: rest } as Pick<PluginPartsState, Key>;
    });

export const sortToolbarItems = (items: Readonly<Record<string, PluginToolbarItem>>) =>
    Object.values(items).sort((a, b) => a.order - b.order || a.pluginId.localeCompare(b.pluginId) || a.id.localeCompare(b.id));

let resolveHotelReady: () => void;

/** Resolves when the hotel view or a room is on screen for the first time. Plugins start then. */
export const hotelReady = new Promise<void>((resolve) => {
    resolveHotelReady = resolve;
});

export const markHotelReady = () => resolveHotelReady();
