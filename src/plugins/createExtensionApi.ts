import { GetConfiguration, GetLocalizationManager, GetRoomEngine, GetSessionDataManager, GetSoundManager } from '@volt/renderer';
import { ComponentType, useCallback, useMemo, useSyncExternalStore } from 'react';
import { useStore } from 'zustand';
import type {
    ChatFieldPopup,
    MenuEntry,
    MenuName,
    PluginChat,
    PluginChatField,
    PluginChatLines,
    PluginEvents,
    PluginGameData,
    PluginHandle,
    PluginHooks,
    PluginHotelTexts,
    PluginMenus,
    PluginNotifications,
    PluginRoomTools,
    PluginScreen,
    PluginSettings,
    PluginSounds,
    PluginStateApi,
    ScreenPlace,
    StateValue,
    VoltPluginApi
} from '../../packages/plugin-sdk';
import { LocalizeBadgeName, localizeWithFallback, PlaySound, WiredSelectionVisualizer } from '../api';
import { LocalizeBadgeDescription } from '../api/utils/LocalizeBadgeDescription';
import { folderFileUrl, isComponent, isPlainObject, versionedUrl } from './loading';
import { addChatFieldKeyHandler, setChatFieldPopup, setChatFieldText, useChatFieldState } from './chatField';
import { setChatLineText } from './chatLines';
import { addMissingTextsHandler, forgetReportedTexts, removeHotelTexts, replaceHotelTexts } from './hotelTexts';
import { addChatCommand, changedText, COMMAND_RULE, escapeHtml, installLinkHooks, isOwnCommand } from './pluginExtensions';
import { addEventListener, addHook, isEventName } from './pluginHooks';
import { addRecord, removeRecord, usePluginParts } from './pluginParts';
import { guard, PluginInstance, reportPluginError } from './pluginRuntime';
import { notificationActions, pluginState, PluginStateValues } from './pluginState';
import { addPluginProblem } from './pluginStatus';
import { watchRoomArea } from './roomArea';
import { watchRoomTile } from './roomTile';

type ExtensionApi = Pick<
    VoltPluginApi,
    'menus' | 'roomTools' | 'chat' | 'settings' | 'screen' | 'notifications' | 'sounds' | 'state' | 'gameData' | 'hotelTexts' | 'events' | 'hooks'
>;

interface PluginTools {
    plugin: PluginInstance;
    record: (undo: () => void) => () => void;
    ownId: (id: string) => string;
    text: (key: string) => string;
    storage: VoltPluginApi['storage'];
}

const INERT_HANDLE: PluginHandle = { remove: () => {} };
const MOST_HIGHLIGHTED = 1000;
const HIGHLIGHT_TRIES = 50;
const HIGHLIGHT_RETRY_MS = 100;
const MENU_NAMES: readonly MenuName[] = [
    'user',
    'own-avatar',
    'pet',
    'bot',
    'user-infostand',
    'own-avatar-infostand',
    'pet-infostand',
    'bot-infostand',
    'furni-infostand',
    'me',
    'inventory-furni',
    'friend',
    'chat-name',
    'navigator-room',
    'wired-variable'
];
const SCREEN_PLACES: readonly ScreenPlace[] = [
    'purse',
    'room',
    'hotel-view',
    'chat-field',
    'messenger',
    'user-infostand',
    'own-avatar-infostand',
    'pet-infostand',
    'bot-infostand',
    'furni-infostand',
    'avatar'
];
const HOOK_NAMES = ['chat.send', 'link.open', 'menu.open', 'notification.show'];
const SOUND_NAME = /^[A-Za-z0-9_.-]{1,64}$/;
const LONGEST_NOTIFICATION = 1000;
const NOT_SAVED = Symbol('not saved');

const checkFunction = (value: unknown, name: string) => {
    if (typeof value !== 'function') throw new TypeError(`${name} needs a function`);
};

const checkOrder = (order: unknown, name: string) => {
    if (order !== undefined && !Number.isFinite(order)) throw new TypeError(`${name}: order must be a number`);

    return (order as number) ?? 0;
};

const checkText = (value: unknown, name: string, isOptional = false) => {
    if (isOptional && value === undefined) return undefined;

    if (typeof value !== 'string') throw new TypeError(`${name} must be a text`);

    return value;
};

const stateValue = <K extends keyof PluginStateValues>(key: K, onRead?: () => void): StateValue<PluginStateValues[K]> => ({
    get: () => {
        onRead?.();
        return pluginState.getState()[key];
    },
    use: () => {
        onRead?.();
        return useStore(pluginState, (state) => state[key]);
    }
});

/** A read can happen while a part draws, so the request to load waits until the drawing is done. */
const wantInventory = () => {
    if (!pluginState.getState().isInventoryWanted) queueMicrotask(() => pluginState.setState({ isInventoryWanted: true }));
};

/** Read only, and the same for every plugin and the theme. */
export const readOnlyState: PluginStateApi = {
    player: stateValue('player'),
    permissions: stateValue('permissions'),
    room: stateValue('room'),
    currencies: stateValue('currencies'),
    inventory: stateValue('inventory', wantInventory),
    config: (key, fallback) => {
        if (typeof key !== 'string') throw new TypeError('state.config() needs a key');

        return GetConfiguration().getValue(key, fallback);
    }
};

export const gameDataApi: PluginGameData = {
    furni: (typeId, kind = 'floor') => {
        const session = GetSessionDataManager();
        const data = kind === 'wall' ? session.getWallItemData(typeId) : session.getFloorItemData(typeId);

        if (!data) return null;

        const engine = GetRoomEngine();

        return {
            typeId,
            kind,
            className: data.className,
            name: data.name,
            description: data.description,
            iconUrl: (kind === 'wall' ? engine.getFurnitureWallIconUrl(typeId) : engine.getFurnitureFloorIconUrl(typeId)) ?? ''
        };
    },
    badge: (code) => {
        checkText(code, 'gameData.badge()');

        return { code, name: LocalizeBadgeName(code), description: LocalizeBadgeDescription(code), imageUrl: GetSessionDataManager().getBadgeUrl(code) };
    },
    currency: (type) => {
        const key = type === -1 ? 'purse_coins' : `achievements.activitypoint.${type}`;
        const localization = GetLocalizationManager();

        return {
            type,
            name: localization.hasValue(key) ? localization.getValue(key, false) : String(type),
            iconUrl: String(GetConfiguration().getValue<string>('currency.asset.icon.url', '')).replace('%type%', String(type))
        };
    }
};

/** The values of `volt.settings` of each plugin, so every part that reads one draws again when it changes. */
const settingsListeners = new Map<string, Set<() => void>>();

/** The extension points of plugin API 1.2. Everything is recorded, so it goes away when the plugin stops. */
export const createExtensionApi = ({ plugin, record, ownId, text, storage }: PluginTools): ExtensionApi => {
    const { id: pluginId } = plugin;
    const add = <Key extends 'menuEntries' | 'roomTools' | 'screenParts' | 'settingsTabs'>(key: Key, id: string, value: Parameters<typeof addRecord<Key>>[2], kind: string) => {
        if (plugin.stopped) return INERT_HANDLE;

        if (usePluginParts.getState()[key][id]) {
            console.warn(`[plugins] ${pluginId}: the ${kind} ${id} already exists`);
            return INERT_HANDLE;
        }

        addRecord(key, id, value);

        return { remove: record(() => removeRecord(key, id)) };
    };

    const menus: PluginMenus = {
        add: <M extends MenuName>(entry: MenuEntry<M>) => {
            const id = ownId(entry?.id);
            let menu: MenuName = entry.menu;

            if (menu === 'furni') {
                console.warn(`[plugins] ${pluginId}: the menu "furni" is deprecated. Use "furni-infostand" in ${id}.`);
                menu = 'furni-infostand';
            }

            if (!MENU_NAMES.includes(menu)) throw new TypeError(`menus.add(): menu must be one of ${MENU_NAMES.join(', ')}`);

            checkText(entry.label, 'menus.add(): label');
            checkText(entry.icon, 'menus.add(): icon', true);
            checkFunction(entry.onClick, 'menus.add(): onClick');

            const isVisible = entry.isVisible;

            if (isVisible !== undefined) checkFunction(isVisible, 'menus.add(): isVisible');

            return add(
                'menuEntries',
                id,
                {
                    id,
                    pluginId,
                    menu,
                    label: text(entry.label),
                    icon: entry.icon,
                    order: checkOrder(entry.order, 'menus.add()'),
                    isVisible: (target) => {
                        if (!isVisible || plugin.stopped) return !plugin.stopped;

                        try {
                            return isVisible(target as never) !== false;
                        } catch (error) {
                            // A menu draws while it asks this, so the error counts after the drawing.
                            queueMicrotask(() => reportPluginError(plugin, `the menu entry ${id}`, error));
                            return false;
                        }
                    },
                    onClick: guard(plugin, `the menu entry ${id}`, entry.onClick as (target: object) => void)
                },
                'menu entry'
            );
        }
    };

    let highlighted: number[] = [];
    let isHighlightRecorded = false;
    let highlightTimer = 0;

    // A furni that just came into the room, or changed its look, gets new sprites a few frames later, so the glow is given again until it holds.
    const keepHighlight = (tries: number) => {
        window.clearTimeout(highlightTimer);

        const missing = highlighted.filter((id) => !WiredSelectionVisualizer.hasSelectionShader(id));

        if (!missing.length || plugin.stopped) return;

        WiredSelectionVisualizer.applySelectionShaderToFurni(missing);

        if (tries > 0) highlightTimer = window.setTimeout(() => keepHighlight(tries - 1), HIGHLIGHT_RETRY_MS);
    };

    const roomTools: PluginRoomTools = {
        highlightFurni: (furniIds) => {
            if (!Array.isArray(furniIds) || furniIds.length > MOST_HIGHLIGHTED || !furniIds.every((id) => Number.isSafeInteger(id) && id > 0))
                throw new TypeError(`roomTools.highlightFurni() needs a list of at most ${MOST_HIGHLIGHTED} floor furni ids`);

            if (plugin.stopped) return;

            WiredSelectionVisualizer.clearSelectionShaderFromFurni(highlighted);
            highlighted = [...furniIds];
            keepHighlight(HIGHLIGHT_TRIES);

            if (!isHighlightRecorded) {
                isHighlightRecorded = true;
                record(() => {
                    window.clearTimeout(highlightTimer);
                    WiredSelectionVisualizer.clearSelectionShaderFromFurni(highlighted);
                });
            }
        },
        onAreaSelect: (handler) => {
            checkFunction(handler, 'roomTools.onAreaSelect()');

            if (plugin.stopped) return INERT_HANDLE;

            return { remove: record(watchRoomArea(guard(plugin, 'area', handler))) };
        },
        onTileSelect: (handler) => {
            checkFunction(handler, 'roomTools.onTileSelect()');

            if (plugin.stopped) return INERT_HANDLE;

            return { remove: record(watchRoomTile(guard(plugin, 'tile', handler))) };
        },
        add: (tool) => {
            const id = ownId(tool?.id);

            checkText(tool.icon, 'roomTools.add(): icon');
            checkText(tool.label, 'roomTools.add(): label');
            checkFunction(tool.onClick, 'roomTools.add(): onClick');

            return add(
                'roomTools',
                id,
                { id, pluginId, icon: tool.icon, label: text(tool.label), order: checkOrder(tool.order, 'roomTools.add()'), onClick: guard(plugin, 'click', tool.onClick) },
                'room tool'
            );
        }
    };

    let isPopupRecorded = false;

    const field: PluginChatField = {
        use: useChatFieldState,
        setText: (text) => {
            checkText(text, 'chat.field.setText()');

            if (!plugin.stopped) setChatFieldText(text);
        },
        onKey: (handler) => {
            checkFunction(handler, 'chat.field.onKey()');

            if (plugin.stopped) return INERT_HANDLE;

            return {
                remove: record(
                    addChatFieldKeyHandler((key) => {
                        if (plugin.stopped) return false;

                        try {
                            return handler(key) === true;
                        } catch (error) {
                            reportPluginError(plugin, 'the chat field key handler', error);
                            return false;
                        }
                    })
                )
            };
        },
        setPopup: (popup) => {
            let mark: ChatFieldPopup | null = null;

            if (popup !== null) {
                if (typeof popup !== 'object') throw new TypeError('chat.field.setPopup() needs a popup or null');

                mark = Object.freeze({
                    listId: checkText(popup.listId, 'chat.field.setPopup(): listId'),
                    activeId: checkText(popup.activeId, 'chat.field.setPopup(): activeId')
                });
            }

            if (plugin.stopped) return;

            if (!isPopupRecorded) {
                isPopupRecorded = true;
                record(() => setChatFieldPopup(pluginId, null));
            }

            setChatFieldPopup(pluginId, mark);
        }
    };

    const lines: PluginChatLines = {
        setText: (id, text) => {
            const shown = changedText({ 'chat.lines.setText()': text }, 'chat.lines.setText()', '');

            return !plugin.stopped && !!shown.trim() && setChatLineText(id, shown);
        }
    };

    const chat: PluginChat = {
        field,
        lines,
        registerCommand: (command, handler) => {
            if (!isOwnCommand(pluginId, command)) throw new Error(`The command "${command}" is not allowed: ${COMMAND_RULE}`);

            checkFunction(handler, 'chat.registerCommand()');

            if (plugin.stopped) return INERT_HANDLE;

            const remove = addChatCommand(plugin, command, handler);

            if (!remove) {
                console.warn(`[plugins] ${pluginId}: the command ${command} already exists`);
                return INERT_HANDLE;
            }

            return { remove: record(remove) };
        }
    };

    const settingsKey = (key: string) => {
        if (typeof key !== 'string' || !key) throw new TypeError('A settings key must be a text');

        return `settings.${key}`;
    };

    const listeners = (key: string) => {
        const name = `${pluginId}.${key}`;

        if (!settingsListeners.has(name)) settingsListeners.set(name, new Set());

        return settingsListeners.get(name);
    };

    const settings: PluginSettings = {
        addTab: (tab) => {
            const id = ownId(tab?.id);

            checkText(tab.label, 'settings.addTab(): label');
            if (!isComponent(tab.component)) throw new TypeError('settings.addTab(): component needs a component');

            return add(
                'settingsTabs',
                id,
                { id, pluginId, plugin, label: text(tab.label), order: checkOrder(tab.order, 'settings.addTab()'), component: tab.component as ComponentType, isOpen: false },
                'settings tab'
            );
        },
        get: (key, fallback) => storage.get(settingsKey(key), fallback),
        set: (key, value) => {
            const isSaved = storage.set(settingsKey(key), value);

            if (isSaved) listeners(key).forEach((listener) => listener());

            return isSaved;
        },
        use: <T>(key: string, fallback: T) => {
            const name = settingsKey(key);
            const subscribe = useCallback(
                (listener: () => void) => {
                    listeners(key).add(listener);

                    return () => listeners(key).delete(listener);
                },
                [key]
            );
            // The saved JSON text is the snapshot, so an unchanged value never draws again. No JSON text is empty, so that stands for "nothing saved".
            const stored = useSyncExternalStore(subscribe, () => {
                const saved = storage.get<unknown>(name, NOT_SAVED);

                return saved === NOT_SAVED ? '' : JSON.stringify(saved);
            });

            return useMemo(() => (stored === '' ? fallback : (JSON.parse(stored) as T)), [stored, fallback]);
        }
    };

    const screen: PluginScreen = {
        add: (part) => {
            const id = ownId(part?.id);

            if (!SCREEN_PLACES.includes(part.place)) throw new TypeError(`screen.add(): place must be one of ${SCREEN_PLACES.join(', ')}`);

            if (!isComponent(part.component)) throw new TypeError('screen.add(): component needs a component');

            return add(
                'screenParts',
                id,
                { id, pluginId, plugin, place: part.place, order: checkOrder(part.order, 'screen.add()'), component: part.component as ComponentType },
                'screen part'
            );
        }
    };

    const notificationText = (value: unknown, name: string, isOptional = false) => checkText(value, name, isOptional)?.slice(0, LONGEST_NOTIFICATION) ?? null;
    /** Volt draws a message as markup, so the text of a plugin is escaped. A title and a link label are drawn as plain text. */
    const messageText = (value: unknown, name: string) => escapeHtml(notificationText(value, name));

    const notifications: PluginNotifications = {
        bubble: (options) => {
            const message = messageText(options?.message, 'notifications.bubble(): message');
            const image = checkText(options.image, 'notifications.bubble(): image', true) ?? null;
            const link = checkText(options.link, 'notifications.bubble(): link', true) ?? null;

            if (!plugin.stopped) notificationActions?.bubble(message, image, link);
        },
        alert: (options) => {
            const message = messageText(options?.message, 'notifications.alert(): message');
            const title = notificationText(options.title, 'notifications.alert(): title', true);
            const link = checkText(options.link, 'notifications.alert(): link', true) ?? null;
            // An alert opens a link of Volt only with this prefix, and draws the button of a link only with a label.
            const alertLink = !link || /^(event:|https?:\/\/)/i.test(link) ? link : `event:${link}`;
            const linkText = notificationText(options.linkText, 'notifications.alert(): linkText', true) ?? (link ? localizeWithFallback('generic.ok', 'OK') : null);

            if (!plugin.stopped) notificationActions?.alert(message, title, alertLink, linkText);
        }
    };

    const sounds: PluginSounds = {
        play: (name) => {
            if (typeof name !== 'string' || !SOUND_NAME.test(name)) throw new TypeError('sounds.play() needs the name of a sound of the hotel');

            if (!plugin.stopped) PlaySound(name);
        },
        playFile: (path) => {
            const url = versionedUrl(folderFileUrl(path, plugin.baseUrl, 'sounds.playFile()'), plugin.version);

            if (plugin.stopped) return;

            const audio = new Audio(url);
            const stop = record(() => audio.pause());

            audio.volume = Math.min(1, Math.max(0, GetSoundManager()?.getVolumesSnapshot().system ?? 1));
            audio.addEventListener('ended', stop);
            audio.play().catch((error: unknown) => {
                stop();
                addPluginProblem(pluginId, 'sound', new Error(`${path}: ${(error as Error)?.message ?? error}`), false);
            });
        }
    };

    let areTextsRecorded = false;

    const hotelTexts: PluginHotelTexts = {
        replace: (replacements) => {
            if (!isPlainObject(replacements)) throw new TypeError('hotelTexts.replace() needs an object of hotel texts and the texts to show');

            if (plugin.stopped) return 0;

            if (!areTextsRecorded) {
                areTextsRecorded = true;
                record(() => removeHotelTexts(pluginId));
            }

            return replaceHotelTexts(pluginId, replacements);
        },
        clear: () => {
            if (plugin.stopped) return;

            forgetReportedTexts();
            removeHotelTexts(pluginId);
        },
        onMissing: (handler) => {
            checkFunction(handler, 'hotelTexts.onMissing()');

            if (plugin.stopped) return INERT_HANDLE;

            return { remove: record(addMissingTextsHandler(guard(plugin, 'the missing texts handler', handler))) };
        }
    };

    const events: PluginEvents = {
        on: (name, handler) => {
            if (!isEventName(name)) throw new TypeError(`events.on(): there is no event "${name}"`);

            checkFunction(handler, 'events.on()');

            if (plugin.stopped) return INERT_HANDLE;

            return { remove: record(addEventListener(plugin, name, handler as (value: never) => unknown)) };
        }
    };

    const hooks: PluginHooks = {
        on: (name, handler, options) => {
            if (!HOOK_NAMES.includes(name)) throw new TypeError(`hooks.on(): there is no hook "${name}"`);

            checkFunction(handler, 'hooks.on()');

            const order = checkOrder(options?.order, 'hooks.on()');

            if (plugin.stopped) return INERT_HANDLE;

            if (name === 'link.open') installLinkHooks();

            return { remove: record(addHook(plugin, name, handler as (value: never) => unknown, order)) };
        }
    };

    return { menus, roomTools, chat, settings, screen, notifications, sounds, state: readOnlyState, gameData: gameDataApi, hotelTexts, events, hooks };
};
