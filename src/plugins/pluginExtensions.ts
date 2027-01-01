import {
    DispatchLinkEvent,
    GetEventDispatcher,
    GetRoomEngine,
    GetSessionDataManager,
    IRoomUserData,
    RoomEngineObjectEvent,
    RoomObjectCategory,
    RoomObjectOperationType,
    RoomObjectType,
    RoomObjectVariable,
    RoomSessionChatEvent,
    RoomSessionEvent,
    SetLinkEventFilter,
    VoltEventType
} from '@volt/renderer';
import type { ChatReceived, FurniTarget, InfoStandName, MenuName, MenuTargets, PluginHookValues, RoomAvatar } from '../../packages/plugin-sdk';
import { AvatarInfoFurni, AvatarInfoPet, AvatarInfoRentableBot, AvatarInfoUser, ChatMessageTypeEnum, GetRoomSession } from '../api';
import { getPlainNotificationText } from '../components/notification-center/views/native/getPlainNotificationText';
import { getChatLineId } from './chatLines';
import { PLUGIN_STATUS_LINK } from './pluginParts';
import { defineEventSource, emitPluginEvent, hasHooks, runHooks } from './pluginHooks';
import { guard, PluginInstance } from './pluginRuntime';
import { pluginState } from './pluginState';

/** Longest text a hook can give for a chat line, a link or a notification. */
const LONGEST_HOOK_TEXT = 1000;

/** A plugin text is plain text, never HTML. */
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

/** Letters that draw as an empty place. */
const BLANK_LETTERS = /[\u115F\u1160\u2800\u3164\uFFA0]/g;

/** False for a text that shows as nothing, so a chat line never becomes an empty bubble. */
export const hasVisibleText = (text: string) => /[\p{L}\p{N}\p{P}\p{S}]/u.test(text.replace(BLANK_LETTERS, ''));

export const changedText = (answer: object, key: string, current: string) => {
    if (!(key in answer)) return current;

    const value = (answer as Record<string, unknown>)[key];

    if (typeof value !== 'string' || value.length > LONGEST_HOOK_TEXT) throw new TypeError(`${key} must be a text of at most ${LONGEST_HOOK_TEXT} characters`);

    return value;
};

const furniTypeId = (id: number, category: number) => {
    const roomId = GetRoomSession()?.roomId ?? -1;
    const typeId = GetRoomEngine().getRoomObject(roomId, id, category)?.model?.getValue<number>(RoomObjectVariable.FURNITURE_TYPE_ID);

    return Number.isInteger(typeId) ? typeId : -1;
};

const furniTarget = (id: number, category: number, name: string, ownerId: number): FurniTarget => ({
    id,
    kind: category === RoomObjectCategory.WALL ? 'wall' : 'floor',
    typeId: furniTypeId(id, category),
    name,
    ownerId
});

export type MenuInfo = AvatarInfoUser | AvatarInfoPet | AvatarInfoRentableBot | AvatarInfoFurni | 'me';

export type DescribedMenu = { [M in MenuName]: { menu: M; target: MenuTargets[M] } }[MenuName];

/** The menu and the plain data a plugin gets for an object that Volt shows a menu for. Every plugin gets the same target, so it is frozen. */
export const describeMenu = (info: unknown): DescribedMenu | null => {
    const menu = readMenu(info);

    if (menu) Object.freeze(menu.target);

    return menu;
};

const readMenu = (info: unknown): DescribedMenu | null => {
    if (info === 'me') {
        const session = GetSessionDataManager();

        return { menu: 'me', target: { userId: session.userId, name: session.userName } };
    }

    if (info instanceof AvatarInfoUser) {
        if (info.type === AvatarInfoUser.BOT) return { menu: 'bot', target: { botId: info.webID, name: info.name, roomIndex: info.roomIndex, isRentable: false } };

        const target = { userId: info.webID, name: info.name, roomIndex: info.roomIndex, figure: info.figure, motto: info.motto };

        return info.isOwnUser ? { menu: 'own-avatar', target } : { menu: 'user', target };
    }

    if (info instanceof AvatarInfoPet)
        return {
            menu: 'pet',
            target: { petId: info.id, name: info.name, roomIndex: info.roomIndex, petType: info.petType, ownerId: info.ownerId, ownerName: info.ownerName }
        };

    if (info instanceof AvatarInfoRentableBot) return { menu: 'bot', target: { botId: info.webID, name: info.name, roomIndex: info.roomIndex, isRentable: true } };

    if (info instanceof AvatarInfoFurni) return { menu: 'furni-infostand', target: furniTarget(info.id, info.category, info.name, info.ownerId) };

    return null;
};

const INFOSTAND_OF: Partial<Record<MenuName, InfoStandName>> = {
    user: 'user-infostand',
    'own-avatar': 'own-avatar-infostand',
    pet: 'pet-infostand',
    bot: 'bot-infostand',
    'furni-infostand': 'furni-infostand'
};

/** The info stand of an object in the room, with the same target as its menu. */
export const describeInfoStand = (info: unknown): DescribedMenu | null => {
    const menu = describeMenu(info);
    const infoStand = menu && INFOSTAND_OF[menu.menu];

    return infoStand ? ({ menu: infoStand, target: menu.target } as DescribedMenu) : null;
};

/** Runs the `menu.open` hooks. `done` gets false when a hook cancelled the menu. */
export const beforeMenuOpens = (menu: PluginHookValues['menu.open'], done: (show: boolean) => void) => {
    if (!hasHooks('menu.open')) {
        done(true);
        return;
    }

    runHooks('menu.open', { menu: menu.menu, target: Object.freeze({ ...menu.target }) }, (_answer, value) => value, (value) => done(!!value));
};

const chatKind = (chatType: number): PluginHookValues['chat.send']['kind'] =>
    chatType === ChatMessageTypeEnum.CHAT_SHOUT ? 'shout' : chatType === ChatMessageTypeEnum.CHAT_WHISPER ? 'whisper' : 'chat';

/** Runs the `chat.send` hooks, then `send` with the text they gave. Nothing is sent when a hook cancels or empties the text. */
export const beforeChatSend = (text: string, chatType: number, recipient: string, send: (text: string) => void) => {
    if (!hasHooks('chat.send')) {
        send(text);
        return;
    }

    runHooks(
        'chat.send',
        { text, kind: chatKind(chatType), recipient },
        (answer, value) => ({ ...value, text: changedText(answer, 'text', value.text) }),
        (value) => value?.text && send(value.text)
    );
};

/**
 * Runs the `notification.show` hooks, then `show` with the texts. A hook reads and writes plain text.
 * A message with markup of the hotel goes to the hooks as it came, and a message that no hook changed is shown as it came.
 * Notices of the plugin system itself skip the hooks, so a plugin cannot hide them.
 */
export const beforeNotification = (
    kind: 'bubble' | 'alert',
    message: string,
    title: string,
    link: string | null,
    show: (message: string, title: string) => void
) => {
    if (link === PLUGIN_STATUS_LINK || !hasHooks('notification.show')) {
        show(message, title);
        return;
    }

    const read = getPlainNotificationText(message ?? '').text ?? message ?? '';

    runHooks(
        'notification.show',
        { kind, message: read, title: title ?? '' },
        (answer, value) => ({ ...value, message: changedText(answer, 'message', value.message), title: changedText(answer, 'title', value.title) }),
        // Volt draws the message as markup and the title as plain text.
        (value) => value && show(value.message === read ? message : escapeHtml(value.message), value.title)
    );
};

let isLinkFilterSet = false;

/** Links pass the `link.open` hooks once a plugin has one. Links of the plugin system itself never do. */
export const installLinkHooks = () => {
    if (isLinkFilterSet) return;

    isLinkFilterSet = true;
    SetLinkEventFilter((link) => {
        if (link.startsWith('volt/') || !hasHooks('link.open')) return false;

        runHooks(
            'link.open',
            { link },
            (answer, value) => ({ link: changedText(answer, 'link', value.link) }),
            (value) => value?.link && DispatchLinkEvent(value.link)
        );

        return true;
    });
};

interface ChatCommand {
    plugin: PluginInstance;
    handler: (args: string[], text: string) => void;
}

const commands = new Map<string, ChatCommand>();

export const COMMAND_RULE = 'a command is ":", the plugin id, a hyphen and 1 to 24 lower-case letters or digits, for example ":battlepass-top"';

/** Volt and the emulator name their commands without a hyphen, so a plugin command never takes one over. */
export const isOwnCommand = (pluginId: string, command: unknown): command is string =>
    typeof command === 'string' && new RegExp(`^:${pluginId}-[a-z0-9]{1,24}$`).test(command);

export const addChatCommand = (plugin: PluginInstance, command: string, handler: (args: string[], text: string) => void) => {
    if (commands.has(command)) return null;

    const entry = { plugin, handler: guard(plugin, `the command ${command}`, handler) };

    commands.set(command, entry);

    return () => {
        if (commands.get(command) === entry) commands.delete(command);
    };
};

/** True when a plugin command took the text. Its text does not go to the room. */
export const runPluginCommand = (text: string) => {
    if (!commands.size || !text.startsWith(':')) return false;

    const [command, ...args] = text.split(' ');
    const entry = commands.get(command.toLowerCase());

    if (!entry || entry.plugin.stopped) return false;

    entry.handler(
        args.filter((arg) => arg.length),
        text
    );

    return true;
};

const listen = <T>(type: string, handler: (event: T) => void) => {
    const listener = (event: unknown) => handler(event as T);

    GetEventDispatcher().addEventListener(type, listener);

    return () => GetEventDispatcher().removeEventListener(type, listener);
};

// Volt loads this file also without plugins, so these tables read the Renderer only when an event comes.
const avatarKind = (type: number): RoomAvatar['kind'] | undefined =>
    ({
        [RoomObjectType.USER]: 'user',
        [RoomObjectType.PET]: 'pet',
        [RoomObjectType.BOT]: 'bot',
        [RoomObjectType.RENTABLE_BOT]: 'rentable-bot'
    } as Record<number, RoomAvatar['kind']>)[type];

/** The plain data of an avatar in the room, or null for a user data that is no avatar. Every plugin gets the same object, so it is frozen. */
export const describeAvatar = (user: IRoomUserData | null | undefined): RoomAvatar | null => {
    const kind = user ? avatarKind(user.type) : undefined;

    if (!kind) return null;

    return Object.freeze({
        kind,
        id: user.webID,
        name: user.name,
        roomIndex: user.roomIndex,
        isOwn: user.type === RoomObjectType.USER && user.webID === GetSessionDataManager().userId
    });
};

const isFurni = (category: number) => category === RoomObjectCategory.FLOOR || category === RoomObjectCategory.WALL;

/** A furni of the room the player is in, read from its room object. Null when the room has no such furni. */
const describeFurni = (roomId: number, id: number, category: number): FurniTarget | null => {
    const model = GetRoomEngine().getRoomObject(roomId, id, category)?.model;

    if (!model) return null;

    const typeId = model.getValue<number>(RoomObjectVariable.FURNITURE_TYPE_ID);
    const session = GetSessionDataManager();
    const data = !Number.isInteger(typeId) ? null : category === RoomObjectCategory.WALL ? session.getWallItemData(typeId) : session.getFloorItemData(typeId);

    return Object.freeze({
        id,
        kind: category === RoomObjectCategory.WALL ? 'wall' : 'floor',
        typeId: Number.isInteger(typeId) ? typeId : -1,
        name: data?.name ?? '',
        ownerId: model.getValue<number>(RoomObjectVariable.FURNITURE_OWNER_ID) ?? -1
    });
};

const chatReceivedKind = (type: number): ChatReceived['kind'] | undefined =>
    ({
        [RoomSessionChatEvent.CHAT_TYPE_SPEAK]: 'chat',
        [RoomSessionChatEvent.CHAT_TYPE_SHOUT]: 'shout',
        [RoomSessionChatEvent.CHAT_TYPE_WHISPER]: 'whisper'
    } as Record<number, ChatReceived['kind']>)[type];

defineEventSource('room.entered', () => listen<RoomSessionEvent>(RoomSessionEvent.CREATED, (event) => emitPluginEvent('room.entered', { roomId: event.session.roomId })));

defineEventSource('room.left', () => listen<RoomSessionEvent>(RoomSessionEvent.ENDED, (event) => emitPluginEvent('room.left', { roomId: event.session.roomId })));

defineEventSource('avatar.clicked', () =>
    listen<RoomEngineObjectEvent>(RoomEngineObjectEvent.SELECTED, (event) => {
        if (event.category !== RoomObjectCategory.UNIT) return;

        const avatar = describeAvatar(GetRoomSession()?.userDataManager.getUserDataByIndex(event.objectId));

        if (avatar) emitPluginEvent('avatar.clicked', avatar);
    })
);

defineEventSource('furni.clicked', () =>
    listen<RoomEngineObjectEvent>(RoomEngineObjectEvent.SELECTED, (event) => {
        if (!isFurni(event.category)) return;

        emitPluginEvent('furni.clicked', describeFurni(event.roomId, event.objectId, event.category) ?? furniTarget(event.objectId, event.category, '', -1));
    })
);

defineEventSource('chat.received', () =>
    listen<RoomSessionChatEvent>(RoomSessionChatEvent.CHAT_EVENT, (event) => {
        const kind = chatReceivedKind(event.chatType);

        if (!kind) return;

        const user = event.session?.userDataManager.getUserDataByIndex(event.objectId);

        emitPluginEvent('chat.received', {
            id: getChatLineId(event),
            roomIndex: event.objectId,
            userId: user?.type === RoomObjectType.USER ? user.webID : -1,
            name: user?.name ?? '',
            text: event.message,
            kind
        });
    })
);

defineEventSource('purse.changed', () =>
    pluginState.subscribe((state, previous) => {
        if (state.currencies === previous.currencies) return;

        const before = previous.currencies;
        const after = state.currencies;

        if (after.credits !== before.credits) emitPluginEvent('purse.changed', { currency: -1, amount: after.credits, previous: before.credits });

        for (const type of new Set([...Object.keys(before.points), ...Object.keys(after.points)].map(Number))) {
            const amount = after.points[type] ?? 0;
            const old = before.points[type] ?? 0;

            if (amount !== old) emitPluginEvent('purse.changed', { currency: type, amount, previous: old });
        }
    })
);

/** The avatars of the room the player is in, by kind, id and room index, so a new avatar on a freed room index counts as new. */
const readAvatars = (session: ReturnType<typeof GetRoomSession>) => {
    const avatars = new Map<string, RoomAvatar>();

    for (const user of session?.userDataManager.getRoomUserListSnapshot() ?? []) {
        const avatar = describeAvatar(user);

        if (avatar) avatars.set(`${avatar.kind}:${avatar.id}:${avatar.roomIndex}`, avatar);
    }

    return avatars;
};

/**
 * Compares the avatar list with the last one. The avatars of a new room all count as joined. Leaving a room is no
 * `avatar.left`, and the avatars that were there before the first listener came are not sent.
 */
const watchAvatars = (name: 'avatar.joined' | 'avatar.left') => {
    let session = GetRoomSession();
    let known = readAvatars(session);

    const check = () => {
        const current = GetRoomSession();
        const avatars = readAvatars(current);
        const isSameRoom = current === session;

        if (!isSameRoom) {
            session = current;
            known = new Map();
        }

        const [from, to] = name === 'avatar.joined' ? [known, avatars] : [avatars, isSameRoom ? known : new Map<string, RoomAvatar>()];

        known = avatars;

        for (const [key, avatar] of to) if (!from.has(key)) emitPluginEvent(name, avatar);
    };

    let isWaiting = false;
    let isStopped = false;

    // An update of an avatar takes it from the list and puts it back in one step, so the list is read after the step ends.
    const checkLater = () => {
        if (isWaiting) return;

        isWaiting = true;
        queueMicrotask(() => {
            isWaiting = false;

            if (!isStopped) check();
        });
    };

    const stopList = listen(VoltEventType.ROOM_USER_LIST_UPDATED, checkLater);
    const stopSession = listen(VoltEventType.ROOM_SESSION_UPDATED, checkLater);

    return () => {
        isStopped = true;
        stopList();
        stopSession();
    };
};

defineEventSource('avatar.joined', () => watchAvatars('avatar.joined'));

defineEventSource('avatar.left', () => watchAvatars('avatar.left'));

/** An event of a furni in the room the player is in, not of the room previewer. */
const isRoomFurni = (event: RoomEngineObjectEvent) => isFurni(event.category) && event.roomId === GetRoomSession()?.roomId;

/** A furni that the room holds. The furni that follows the mouse while the player places it has the id of the real one, so it is left out. */
const describeRealFurni = (roomId: number, id: number, category: number) => {
    const placing = GetRoomEngine().getSelectedRoomObjectData(roomId);

    if (placing?.operation === RoomObjectOperationType.OBJECT_PLACE && placing.id === id && placing.category === category) return null;

    return describeFurni(roomId, id, category);
};

defineEventSource('furni.placed', () =>
    listen<RoomEngineObjectEvent>(RoomEngineObjectEvent.ADDED, (event) => {
        const furni = isRoomFurni(event) ? describeRealFurni(event.roomId, event.objectId, event.category) : null;

        if (furni) emitPluginEvent('furni.placed', furni);
    })
);

/** A furni is gone from the room when its event comes, so this keeps what each furni of the room is. */
defineEventSource('furni.removed', () => {
    let session = GetRoomSession();
    const known = new Map<string, FurniTarget>();
    const key = (event: RoomEngineObjectEvent) => `${event.category}:${event.objectId}`;

    const keepSession = () => {
        if (GetRoomSession() === session) return;

        session = GetRoomSession();
        known.clear();
    };

    for (const category of [RoomObjectCategory.FLOOR, RoomObjectCategory.WALL]) {
        for (const object of session ? GetRoomEngine().getRoomObjects(session.roomId, category) : []) {
            const furni = describeRealFurni(session.roomId, object.id, category);

            if (furni) known.set(`${category}:${object.id}`, furni);
        }
    }

    const stopAdded = listen<RoomEngineObjectEvent>(RoomEngineObjectEvent.ADDED, (event) => {
        if (!isRoomFurni(event)) return;

        keepSession();

        const furni = describeRealFurni(event.roomId, event.objectId, event.category);

        if (furni) known.set(key(event), furni);
    });

    const stopRemoved = listen<RoomEngineObjectEvent>(RoomEngineObjectEvent.REMOVED, (event) => {
        if (!isRoomFurni(event)) return;

        keepSession();

        const furni = known.get(key(event));

        known.delete(key(event));

        if (furni) emitPluginEvent('furni.removed', furni);
    });

    return () => {
        stopAdded();
        stopRemoved();
    };
});
