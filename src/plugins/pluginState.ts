import { createStore } from 'zustand/vanilla';
import type { CurrenciesState, InventoryState, PlayerState, RoomState } from '../../packages/plugin-sdk';

export interface PluginStateValues {
    player: PlayerState | null;
    permissions: readonly string[];
    room: RoomState | null;
    currencies: CurrenciesState;
    inventory: InventoryState;
    /** A plugin read the inventory, so Volt loads it. */
    isInventoryWanted: boolean;
}

/** The read-only state that plugins see. Volt writes it from its own hooks while a plugin is loaded. */
export const pluginState = createStore<PluginStateValues>(() => ({
    player: null,
    permissions: [],
    room: null,
    currencies: { credits: 0, points: {} },
    inventory: { loaded: false, furni: [], badges: [] },
    isInventoryWanted: false
}));

export interface NotificationActions {
    bubble: (message: string, imageUrl: string | null, link: string | null) => void;
    alert: (message: string, title: string | null, link: string | null, linkText: string | null) => void;
}

/** The notification functions of Volt. They live in a React hook, so the state host hands them over. */
export let notificationActions: NotificationActions | null = null;

export const setNotificationActions = (actions: NotificationActions | null) => {
    notificationActions = actions;
};
