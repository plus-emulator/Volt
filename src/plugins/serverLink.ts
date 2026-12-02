import { GetCommunication, GetEventDispatcher, PluginMessageComposer, PluginMessageEvent, VoltEventType } from '@volt/renderer';
import { ID_PATTERN } from './loading';
import { takeWiredList } from './wiredEditors';

/** The messages of Volt itself on the plugin message packet. The contract is `docs/plugins/client-messages.md` of the emulator. */
const PLUGIN_LIST = 'volt.plugins';
const READY_SIGNAL = 'volt.ready';
const ERROR_REPORT = 'volt.error';
const WIRED_LIST = 'volt.wired';

/** The emulator allows 10 ready signals and 10 error reports per minute. The longer window leaves room for network delays. */
const SIGNALS_PER_WINDOW = 10;
const SIGNAL_WINDOW_MS = 65_000;
const PARTS_PER_READY_SIGNAL = 64;
/** The emulator drops a larger message from a client. */
const LARGEST_SIGNAL_BYTES = 8192;
const LONGEST_ERROR_KIND = 32;
const LONGEST_ERROR_TEXT = 200;
const MAX_INT = 0x7fffffff;

export interface ServerPlugin {
    messages: number;
    start: number;
}

/** The server plugins by id, from the last `volt.plugins` message. */
export type ServerList = ReadonlyMap<string, ServerPlugin>;

export interface ReadyPart {
    id: string;
    version: string;
    messages: number;
    /** The start counter of the server plugin that this part was started for. The emulator ignores a signal for another start. */
    start: number;
}

/** Gets the messages of one plugin: its own names, and answers to its questions. */
export type MessageRoute = (name: string, requestId: number, body: Record<string, unknown>) => void;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

const isWholeNumber = (value: unknown, min: number): value is number => Number.isInteger(value) && (value as number) >= min && (value as number) <= MAX_INT;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** At most `limit` sends in any `windowMs`. */
const createLimit = (limit: number, windowMs: number) => {
    const times: number[] = [];
    const prune = (now: number) => {
        while (times.length && now - times[0] >= windowMs) times.shift();
    };

    return {
        /** Milliseconds until the next send is allowed. 0 means now. */
        wait: () => {
            const now = performance.now();

            prune(now);

            return times.length < limit ? 0 : times[0] + windowMs - now;
        },
        take: () => times.push(performance.now())
    };
};

let serverList: ServerList | null = null;
const listListeners = new Set<(list: ServerList) => void>();
const routes = new Map<string, MessageRoute>();

const readyLimit = createLimit(SIGNALS_PER_WINDOW, SIGNAL_WINDOW_MS);
const errorLimit = createLimit(SIGNALS_PER_WINDOW, SIGNAL_WINDOW_MS);
const readyQueue = new Map<string, { part: ReadyPart; onSent: () => void }>();
/** Parts whose ready signal went out. A new login forgets them on the server, so they are sent again after the next list. */
const readySent = new Map<string, ReadyPart>();
let readyTimer: number | null = null;
let isLoginAgain = false;

/** Sends one message on the plugin message packet. The body is JSON in UTF-8. */
export const sendPluginMessage = (name: string, requestId: number, body: Uint8Array) =>
    GetCommunication().connection.send(new PluginMessageComposer(name, requestId, body));

const sendJson = (name: string, body: unknown) => sendPluginMessage(name, 0, encoder.encode(JSON.stringify(body)));

export const getServerList = () => serverList;

export const onServerList = (listener: (list: ServerList) => void) => {
    listListeners.add(listener);

    return () => listListeners.delete(listener);
};

/** The last message of each name, for the plugin in development mode. A new build of it gets them again, because the server part sends its first data only once. */
const lastMessages = new Map<string, Map<string, Record<string, unknown>>>();

export const keepLastMessages = (pluginId: string) => lastMessages.set(pluginId, lastMessages.get(pluginId) ?? new Map());

export const replayLastMessages = (pluginId: string) => {
    for (const [name, data] of lastMessages.get(pluginId) ?? []) routes.get(pluginId)?.(name, 0, data);
};

/** Routes the messages whose name starts with `pluginId.` to `route`. Returns the function that removes it. */
export const setMessageRoute = (pluginId: string, route: MessageRoute) => {
    routes.set(pluginId, route);

    return () => {
        if (routes.get(pluginId) === route) routes.delete(pluginId);
    };
};

const flushReady = () => {
    readyTimer = null;

    if (!readyQueue.size) return;

    const wait = readyLimit.wait();

    if (wait > 0) {
        readyTimer = window.setTimeout(flushReady, wait);
        return;
    }

    // Parts that do not fit in this signal go in the next one.
    const entries: { part: ReadyPart; onSent: () => void }[] = [];
    const parts: ReadyPart[] = [];

    for (const entry of readyQueue.values()) {
        const next = [...parts, { id: entry.part.id, version: entry.part.version, messages: entry.part.messages, start: entry.part.start }];

        if (entries.length && (next.length > PARTS_PER_READY_SIGNAL || encoder.encode(JSON.stringify({ parts: next })).byteLength > LARGEST_SIGNAL_BYTES)) break;

        entries.push(entry);
        parts.push(next.at(-1));
    }

    readyLimit.take();
    sendJson(READY_SIGNAL, { parts });
    console.info(`[plugins] ready signal: ${entries.map(({ part }) => part.id).join(', ')}`);

    for (const { part, onSent } of entries) {
        readyQueue.delete(part.id);
        readySent.set(part.id, part);
        onSent();
    }

    if (readyQueue.size) readyTimer = window.setTimeout(flushReady, 0);
};

/** Parts that become ready in the same moment go out in one message. */
const queueReady = (part: ReadyPart, onSent: () => void) => {
    readyQueue.set(part.id, { part, onSent });
    readyTimer ??= window.setTimeout(flushReady, 0);
};

/** Tells the emulator that a client part is ready. Returns the function that forgets it when the part stops. */
export const signalReady = (part: ReadyPart, onSent: () => void) => {
    queueReady(part, onSent);

    return () => {
        if (readyQueue.get(part.id)?.part === part) readyQueue.delete(part.id);
        if (readySent.get(part.id) === part) readySent.delete(part.id);
    };
};

/** Sends an error of a client part to the emulator. Over the limit of the emulator the report is not sent. */
export const reportClientError = (id: string, kind: string, text: string) => {
    if (errorLimit.wait() > 0) return false;

    errorLimit.take();
    sendJson(ERROR_REPORT, { id, kind: kind.slice(0, LONGEST_ERROR_KIND) || 'error', text: text.slice(0, LONGEST_ERROR_TEXT) });

    return true;
};

const readList = (body: Record<string, unknown>): ServerList | null => {
    if (!Array.isArray(body.plugins)) return null;

    const list = new Map<string, ServerPlugin>();

    for (const entry of body.plugins) {
        if (isObject(entry) && typeof entry.id === 'string' && ID_PATTERN.test(entry.id) && isWholeNumber(entry.messages, 0) && isWholeNumber(entry.start, 0))
            list.set(entry.id, { messages: entry.messages, start: entry.start });
    }

    return list;
};

const takeList = (body: Record<string, unknown>) => {
    const list = readList(body);

    if (!list) {
        console.warn('[plugins] the emulator sent a list of server plugins that Volt cannot read');
        return;
    }

    serverList = list;

    for (const listener of listListeners) listener(list);

    if (!isLoginAgain) return;

    isLoginAgain = false;

    for (const part of readySent.values()) {
        const server = list.get(part.id);

        if (server?.messages === part.messages && server.start === part.start && !readyQueue.has(part.id)) queueReady(part, () => {});
    }
};

const receive = (event: PluginMessageEvent) => {
    const { name, requestId, body } = event.getParser();
    let data: unknown;

    try {
        data = JSON.parse(decoder.decode(body));
    } catch {
        data = null;
    }

    if (!isObject(data)) {
        console.warn(`[plugins] the message ${name} has no JSON object as its body`);
        return;
    }

    if (name === PLUGIN_LIST) {
        // The list is never an answer, so its request number is always 0.
        if (requestId === 0) takeList(data);
        return;
    }

    if (name === WIRED_LIST) {
        if (requestId === 0) takeWiredList(data);
        return;
    }

    const dot = name.indexOf('.');

    if (dot <= 0) return;

    const pluginId = name.slice(0, dot);

    if (requestId === 0) lastMessages.get(pluginId)?.set(name, data);

    routes.get(pluginId)?.(name, requestId, data);
};

let isListening = false;

/** Starts to listen for the lists of server plugins and Wired editors. It must run before Volt releases the login packets, so the first lists are not lost. */
export const listenForServerPlugins = () => {
    if (isListening) return;

    isListening = true;
    GetCommunication().registerMessageEvent(new PluginMessageEvent(receive));
    GetEventDispatcher().addEventListener(VoltEventType.SOCKET_REAUTHENTICATED, () => {
        isLoginAgain = true;
    });
};
