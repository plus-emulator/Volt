import { AddLinkEventTracker, CreateLinkEvent, GetLocalizationManager, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { ComponentType } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import type {
    AlertOptions,
    ConfirmOptions,
    PluginHandle,
    PluginStore,
    PluginTimer,
    PromptOptions,
    ToolbarItem,
    ToolbarItemHandle,
    VoltPluginApi
} from '../../packages/plugin-sdk';
import { localizeWithFallback } from '../api';
import { createExtensionApi } from './createExtensionApi';
import { addLayeredStyle, folderFileUrl, isComponent, versionedUrl } from './loading';
import { PluginDialog, removeRecord, setPluginWindowOpen, usePluginParts } from './pluginParts';
import { createMessagesApi } from './pluginMessages';
import { guard, PluginInstance } from './pluginRuntime';
import { addPluginProblem } from './pluginStatus';
import { createWiredApi } from './wiredApi';

/** The most a plugin may keep in the local storage of the browser, so it cannot fill the space that Volt needs. */
const STORAGE_LIMIT_BYTES = 256 * 1024;
const PROMPT_MAX_LENGTH = 1000;

/** The CSS of a plugin, parsed on its own and written again rule by rule, so a stray brace cannot end the layer it goes into. */
const parsedRules = (css: string) => {
    const sheet = new CSSStyleSheet();

    sheet.replaceSync(css);

    return Array.from(sheet.cssRules, (rule) => rule.cssText).join('\n');
};

/** The browser keeps local storage as UTF-16 text: two bytes for each code unit of a key or a value. */
const storedBytes = (key: string, value: string) => (key.length + value.length) * 2;

const INERT_HANDLE: PluginHandle = { remove: () => {} };
const INERT_TIMER: PluginTimer = { cancel: () => {} };

let nextDialogKey = 1;

const fillText = (template: string, values?: Record<string, string | number>) =>
    values ? template.replace(/%(\w+)%/g, (match, name: string) => (Object.hasOwn(values, name) ? String(values[name]) : match)) : template;

const checkToolbarItem = (item: ToolbarItem) => {
    const isValid =
        typeof item?.id === 'string' &&
        typeof item.icon === 'string' &&
        typeof item.label === 'string' &&
        typeof item.onClick === 'function' &&
        (item.order === undefined || Number.isFinite(item.order));

    if (!isValid) throw new TypeError('toolbar.add() needs { id: string, icon: string, label: string, onClick: function, order?: number }');
};

const checkFunction = (value: unknown, name: string) => {
    if (typeof value !== 'function') throw new TypeError(`${name} needs a function`);
};

const checkDelay = (ms: unknown, name: string) => {
    if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) throw new TypeError(`${name} needs a time in milliseconds`);
};

const optionalText = (value: unknown, name: string) => {
    if (value !== undefined && typeof value !== 'string') throw new TypeError(`${name} must be a text`);

    return value as string | undefined;
};

export const createPluginApi = (plugin: PluginInstance): VoltPluginApi => {
    const { id: pluginId } = plugin;
    const ownId = (id: string) => {
        if (typeof id !== 'string' || !id.startsWith(`${pluginId}.`)) throw new Error(`The id "${id}" must start with "${pluginId}."`);

        return id;
    };

    /** Records an undo step. It runs once, when the plugin removes the part or when the plugin stops. */
    const record = (undo: () => void) => {
        let isDone = false;
        const run = () => {
            if (isDone) return;

            isDone = true;

            const index = plugin.cleanups.indexOf(run);

            if (index >= 0) plugin.cleanups.splice(index, 1);

            undo();
        };

        plugin.cleanups.push(run);

        return run;
    };

    const text = (key: string, values?: Record<string, string | number>) => {
        const localization = GetLocalizationManager();
        const template = localization.hasValue(key) ? localization.getValue(key, false) : Object.hasOwn(plugin.texts, key) ? plugin.texts[key] : key;

        return fillText(template, values);
    };

    const showWindow = (id: string, isOpen: (current: boolean) => boolean) => {
        if (!plugin.stopped) setPluginWindowOpen(ownId(id), isOpen);
    };

    const openDialog = <T>(kind: PluginDialog['kind'], options: ConfirmOptions & PromptOptions, cancelValue: T) =>
        new Promise<T>((resolve) => {
            if (typeof options?.message !== 'string') throw new TypeError(`dialogs.${kind}() needs { message: string }`);

            const title = optionalText(options.title, 'title') ?? localizeWithFallback('notifications.broadcast.title', 'Notice');
            const confirmText =
                optionalText(options.confirmText, 'confirmText') ?? (kind === 'alert' ? localizeWithFallback('generic.ok', 'OK') : localizeWithFallback('generic.confirm', 'Confirm'));
            const cancelText = optionalText(options.cancelText, 'cancelText') ?? localizeWithFallback('generic.cancel', 'Cancel');
            const value = optionalText(options.value, 'value') ?? '';
            const maxLength = Math.min(PROMPT_MAX_LENGTH, Math.max(1, Math.floor(Number(options.maxLength) || PROMPT_MAX_LENGTH)));

            if (plugin.stopped) return;

            const key = nextDialogKey++;
            const close = record(() => usePluginParts.setState((state) => ({ dialogs: state.dialogs.filter((dialog) => dialog.key !== key) })));
            const dialog: PluginDialog = {
                key,
                pluginId,
                kind,
                title,
                message: options.message,
                confirmText,
                cancelText,
                danger: options.danger === true,
                value,
                maxLength,
                answer: (answer) => {
                    close();

                    if (!plugin.stopped) resolve((answer ?? cancelValue) as T);
                }
            };

            usePluginParts.setState((state) => ({ dialogs: [...state.dialogs, dialog] }));
        });

    const storageKey = (key: string) => {
        if (typeof key !== 'string' || !key) throw new TypeError('A storage key must be a text');

        return `volt.plugin.${pluginId}.${key}`;
    };

    const storedKeys = () => {
        const prefix = `volt.plugin.${pluginId}.`;

        try {
            return Object.keys(localStorage).filter((key) => key.startsWith(prefix));
        } catch {
            return [];
        }
    };

    const links = new Map<string, (link: string) => void>();
    const linkTracker: ILinkEventTracker = {
        eventUrlPrefix: `${pluginId}/`,
        linkReceived: (link: string) => {
            let best = '';

            for (const registered of links.keys()) if ((link === registered || link.startsWith(`${registered}/`)) && registered.length > best.length) best = registered;

            if (best) links.get(best)(link);
        }
    };
    let isLinkTrackerAdded = false;

    const core: Omit<VoltPluginApi, keyof ReturnType<typeof createExtensionApi>> = {
        id: pluginId,
        version: plugin.version,
        windows: {
            register: (id: string, component: ComponentType) => {
                ownId(id);
                if (!isComponent(component)) throw new TypeError('windows.register() needs a component');

                if (plugin.stopped) return;

                if (usePluginParts.getState().windows[id]) {
                    console.warn(`[plugins] ${pluginId}: the window ${id} already exists`);
                    return;
                }

                usePluginParts.setState((state) => ({ windows: { ...state.windows, [id]: { pluginId, plugin, component, isOpen: false } } }));
                record(() => removeRecord('windows', id));
            },
            open: (id: string) => showWindow(id, () => true),
            close: (id: string) => showWindow(id, () => false),
            toggle: (id: string) => showWindow(id, (current) => !current),
            isOpen: (id: string) => usePluginParts.getState().windows[ownId(id)]?.isOpen ?? false
        },
        dialogs: {
            confirm: (options: ConfirmOptions) => openDialog('confirm', options, false),
            alert: (options: AlertOptions) => openDialog<void>('alert', options, undefined),
            prompt: (options: PromptOptions) => openDialog<string | null>('prompt', options, null)
        },
        toolbar: {
            add: (item: ToolbarItem): ToolbarItemHandle => {
                checkToolbarItem(item);

                const id = ownId(item.id);

                if (plugin.stopped) return { setBadge: () => {}, remove: () => {} };

                if (usePluginParts.getState().toolbarItems[id]) {
                    console.warn(`[plugins] ${pluginId}: the toolbar button ${id} already exists`);
                    return { setBadge: () => {}, remove: () => {} };
                }

                usePluginParts.setState((state) => ({
                    toolbarItems: {
                        ...state.toolbarItems,
                        [id]: { id, pluginId, icon: item.icon, label: text(item.label), order: item.order ?? 0, badge: 0, onClick: guard(plugin, 'click', item.onClick) }
                    }
                }));

                let isRemoved = false;
                const undo = record(() => removeRecord('toolbarItems', id));
                const remove = () => {
                    isRemoved = true;
                    undo();
                };

                return {
                    setBadge: (badge: number) => {
                        // A new run or a new add can have a button with the same id. An old handle never changes it.
                        if (plugin.stopped || isRemoved) return;

                        const count = Math.max(0, Math.floor(Number(badge) || 0));

                        usePluginParts.setState((state) =>
                            state.toolbarItems[id] && state.toolbarItems[id].badge !== count
                                ? { toolbarItems: { ...state.toolbarItems, [id]: { ...state.toolbarItems[id], badge: count } } }
                                : state
                        );
                    },
                    remove
                };
            }
        },
        links: {
            register: (link: string, handler: (link: string) => void): PluginHandle => {
                if (typeof link !== 'string' || !link.startsWith(`${pluginId}/`) || link.endsWith('/'))
                    throw new Error(`The link "${link}" must start with "${pluginId}/" and must not end with "/"`);

                checkFunction(handler, 'links.register()');

                if (plugin.stopped) return INERT_HANDLE;

                if (links.has(link)) {
                    console.warn(`[plugins] ${pluginId}: the link ${link} already has a handler`);
                    return INERT_HANDLE;
                }

                if (!isLinkTrackerAdded) {
                    isLinkTrackerAdded = true;
                    AddLinkEventTracker(linkTracker);
                    record(() => RemoveLinkEventTracker(linkTracker));
                }

                links.set(link, guard(plugin, 'link', handler));

                return { remove: record(() => links.delete(link)) };
            },
            open: (link: string) => {
                if (typeof link !== 'string') throw new TypeError('links.open() needs a text');

                if (!plugin.stopped) CreateLinkEvent(link);
            }
        },
        styles: {
            add: (css: string): PluginHandle => {
                if (typeof css !== 'string') throw new TypeError('styles.add() needs CSS text');

                if (plugin.stopped) return INERT_HANDLE;

                return { remove: record(addLayeredStyle(pluginId, `@layer volt-plugins {\n${parsedRules(css)}\n}`)) };
            },
            load: (path: string): PluginHandle => {
                const url = versionedUrl(folderFileUrl(path, plugin.baseUrl, 'styles.load()'), plugin.version);

                if (plugin.stopped) return INERT_HANDLE;

                return { remove: record(addLayeredStyle(pluginId, `@import ${JSON.stringify(url)} layer(volt-plugins);`)) };
            }
        },
        storage: {
            get: <T>(key: string, fallback: T): T => {
                const name = storageKey(key);

                try {
                    const stored = localStorage.getItem(name);

                    return stored === null ? fallback : JSON.parse(stored);
                } catch {
                    return fallback;
                }
            },
            set: (key: string, value: unknown) => {
                const name = storageKey(key);
                const stored = JSON.stringify(value);

                if (stored === undefined) throw new TypeError('storage.set() needs a value that JSON can save');

                if (plugin.stopped) return false;

                try {
                    const used = storedKeys()
                        .filter((other) => other !== name)
                        .reduce((total, other) => total + storedBytes(other, localStorage.getItem(other) ?? ''), 0);

                    if (used + storedBytes(name, stored) > STORAGE_LIMIT_BYTES) {
                        addPluginProblem(pluginId, 'storage', new Error(`storage.set("${key}") is over the limit of ${STORAGE_LIMIT_BYTES} bytes`), false);
                        return false;
                    }

                    localStorage.setItem(name, stored);
                    return true;
                } catch {
                    return false;
                }
            },
            remove: (key: string) => {
                const name = storageKey(key);

                try {
                    if (!plugin.stopped) localStorage.removeItem(name);
                } catch {}
            },
            keys: () => storedKeys().map((key) => key.slice(`volt.plugin.${pluginId}.`.length))
        },
        timers: {
            every: (ms: number, callback: () => void): PluginTimer => {
                checkDelay(ms, 'timers.every()');
                checkFunction(callback, 'timers.every()');

                if (plugin.stopped) return INERT_TIMER;

                const timer = window.setInterval(guard(plugin, 'timer', callback), ms);

                return { cancel: record(() => window.clearInterval(timer)) };
            },
            after: (ms: number, callback: () => void): PluginTimer => {
                checkDelay(ms, 'timers.after()');
                checkFunction(callback, 'timers.after()');

                if (plugin.stopped) return INERT_TIMER;

                const run = guard(plugin, 'timer', callback);
                const timer = window.setTimeout(() => {
                    cancel();
                    run();
                }, ms);
                const cancel = record(() => window.clearTimeout(timer));

                return { cancel };
            }
        },
        messages: createMessagesApi(plugin, record),
        wired: createWiredApi(plugin, record),
        text,
        asset: (path: string) => versionedUrl(folderFileUrl(path, plugin.baseUrl, 'volt.asset()'), plugin.version),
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

    return { ...core, ...createExtensionApi({ plugin, record, ownId, text, storage: core.storage }) };
};
