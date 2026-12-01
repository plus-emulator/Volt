import { GetLocalizationManager } from '@volt/renderer';
import { ComponentType } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import type { PluginStore, ToolbarItem, ToolbarItemHandle, VoltPluginApi } from '../../packages/plugin-sdk';
import { setPluginWindowOpen, usePluginParts } from './pluginParts';

export interface PluginInstance {
    readonly id: string;
    /** The plugin folder, ending with a slash. */
    readonly baseUrl: string;
    readonly texts: Readonly<Record<string, string>>;
    /** Undo steps for everything the plugin added, run in reverse order when it stops. */
    readonly cleanups: (() => void)[];
    stopped: boolean;
}

const fillText = (template: string, values?: Record<string, string | number>) =>
    values ? template.replace(/%(\w+)%/g, (match, name: string) => (name in values ? String(values[name]) : match)) : template;

export const createPluginApi = (plugin: PluginInstance): VoltPluginApi => {
    const ownId = (id: string) => {
        if (!id.startsWith(`${plugin.id}.`)) throw new Error(`The id "${id}" must start with "${plugin.id}."`);

        return id;
    };

    const text = (key: string, values?: Record<string, string | number>) => {
        const localization = GetLocalizationManager();
        const template = localization.hasValue(key) ? localization.getValue(key, false) : (plugin.texts[key] ?? key);

        return fillText(template, values);
    };

    const showWindow = (id: string, isOpen: (current: boolean) => boolean) => {
        if (!plugin.stopped) setPluginWindowOpen(ownId(id), isOpen);
    };

    return {
        id: plugin.id,
        windows: {
            register: (id: string, component: ComponentType) => {
                if (plugin.stopped) return;

                const { windows } = usePluginParts.getState();

                if (windows[ownId(id)]) {
                    console.warn(`[plugins] ${plugin.id}: the window ${id} already exists`);
                    return;
                }

                usePluginParts.setState({ windows: { ...windows, [id]: { pluginId: plugin.id, component, isOpen: false } } });
                plugin.cleanups.push(() =>
                    usePluginParts.setState((state) => {
                        const { [id]: removed, ...windows } = state.windows;

                        return { windows };
                    })
                );
            },
            open: (id: string) => showWindow(id, () => true),
            close: (id: string) => showWindow(id, () => false),
            toggle: (id: string) => showWindow(id, (current) => !current)
        },
        toolbar: {
            add: (item: ToolbarItem): ToolbarItemHandle => {
                const id = ownId(item.id);
                const inert: ToolbarItemHandle = { setBadge: () => {}, remove: () => {} };

                if (plugin.stopped) return inert;

                if (usePluginParts.getState().toolbarItems[id]) {
                    console.warn(`[plugins] ${plugin.id}: the toolbar button ${id} already exists`);
                    return inert;
                }

                const remove = () =>
                    usePluginParts.setState((state) => {
                        const { [id]: removed, ...toolbarItems } = state.toolbarItems;

                        return { toolbarItems };
                    });

                usePluginParts.setState((state) => ({
                    toolbarItems: {
                        ...state.toolbarItems,
                        [id]: { id, pluginId: plugin.id, icon: item.icon, label: text(item.label), order: item.order ?? 0, badge: 0, onClick: item.onClick }
                    }
                }));
                plugin.cleanups.push(remove);

                return {
                    setBadge: (badge: number) => {
                        if (plugin.stopped) return;

                        usePluginParts.setState((state) =>
                            state.toolbarItems[id] ? { toolbarItems: { ...state.toolbarItems, [id]: { ...state.toolbarItems[id], badge } } } : state
                        );
                    },
                    remove
                };
            }
        },
        text,
        asset: (path: string) => new URL(path, plugin.baseUrl).href,
        store: <T>(initial: T): PluginStore<T> => {
            const store = createStore<T>(() => initial);

            return {
                use: () => useStore(store),
                get: () => store.getState(),
                set: (value) => {
                    if (!plugin.stopped) store.setState(value, true);
                }
            };
        }
    };
};
