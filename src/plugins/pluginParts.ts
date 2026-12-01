import { ComponentType } from 'react';
import { createVoltStore } from '../state/createVoltStore';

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
    onClick: () => void;
}

interface PluginPartsState {
    windows: Readonly<Record<string, PluginWindow>>;
    toolbarItems: Readonly<Record<string, PluginToolbarItem>>;
}

/** The windows and toolbar buttons that plugins added. Volt draws them. */
export const usePluginParts = createVoltStore<PluginPartsState>()(() => ({ windows: {}, toolbarItems: {} }));

export const setPluginWindowOpen = (id: string, nextIsOpen: (isOpen: boolean) => boolean) =>
    usePluginParts.setState((state) => {
        const window = state.windows[id];
        const isOpen = window ? nextIsOpen(window.isOpen) : false;

        if (!window || window.isOpen === isOpen) return state;

        return { windows: { ...state.windows, [id]: { ...window, isOpen } } };
    });

export const sortToolbarItems = (items: Readonly<Record<string, PluginToolbarItem>>) =>
    Object.values(items).sort((a, b) => a.order - b.order || a.pluginId.localeCompare(b.pluginId) || a.id.localeCompare(b.id));

let resolveHotelReady: () => void;

/** Resolves when the hotel view or a room is on screen for the first time. Plugins start then. */
export const hotelReady = new Promise<void>((resolve) => {
    resolveHotelReady = resolve;
});

export const markHotelReady = () => resolveHotelReady();
