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
    values ? template.replace(/%(\w+)%/g, (match, name: string) => (Object.hasOwn(values, name) ? String(values[name]) : match)) : template;

/** An address from a manifest or from `asset()`. It must stay inside the plugin folder, on the same origin. */
export const pluginFileUrl = (path: unknown, baseUrl: string, name: string) => {
    if (typeof path !== 'string' || !path) throw new Error(`${name} is missing`);

    let url = '';

    try {
        url = new URL(path, baseUrl).href;
    } catch {}

    if (!url.startsWith(baseUrl)) throw new Error(`${name} "${path}" is outside the plugin folder ${baseUrl}`);

    return url;
};

const checkToolbarItem = (item: ToolbarItem) => {
    const isValid =
        typeof item?.id === 'string' &&
        typeof item.icon === 'string' &&
        typeof item.label === 'string' &&
        typeof item.onClick === 'function' &&
        (item.order === undefined || Number.isFinite(item.order));

    if (!isValid) throw new TypeError('toolbar.add() needs { id: string, icon: string, label: string, onClick: function, order?: number }');
};

export const createPluginApi = (plugin: PluginInstance): VoltPluginApi => {
    const ownId = (id: string) => {
        if (!id.startsWith(`${plugin.id}.`)) throw new Error(`The id "${id}" must start with "${plugin.id}."`);

        return id;
    };

    const text = (key: string, values?: Record<string, string | number>) => {
        const localization = GetLocalizationManager();
        const template = localization.hasValue(key) ? localization.getValue(key, false) : Object.hasOwn(plugin.texts, key) ? plugin.texts[key] : key;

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
                checkToolbarItem(item);

                const id = ownId(item.id);
                const inert: ToolbarItemHandle = { setBadge: () => {}, remove: () => {} };

                if (plugin.stopped) return inert;

                if (usePluginParts.getState().toolbarItems[id]) {
                    console.warn(`[plugins] ${plugin.id}: the toolbar button ${id} already exists`);
                    return inert;
                }

                let isAdded = true;

                const remove = () => {
                    if (!isAdded) return;

                    isAdded = false;
                    usePluginParts.setState((state) => {
                        const { [id]: removed, ...toolbarItems } = state.toolbarItems;

                        return { toolbarItems };
                    });
                };

                usePluginParts.setState((state) => ({
                    toolbarItems: {
                        ...state.toolbarItems,
                        [id]: { id, pluginId: plugin.id, icon: item.icon, label: text(item.label), order: item.order ?? 0, badge: 0, onClick: item.onClick }
                    }
                }));
                plugin.cleanups.push(remove);

                return {
                    setBadge: (badge: number) => {
                        if (!isAdded) return;

                        usePluginParts.setState((state) =>
                            state.toolbarItems[id] ? { toolbarItems: { ...state.toolbarItems, [id]: { ...state.toolbarItems[id], badge } } } : state
                        );
                    },
                    remove
                };
            }
        },
        text,
        asset: (path: string) => pluginFileUrl(path, plugin.baseUrl, 'volt.asset()'),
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
