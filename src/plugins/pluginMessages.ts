import type { FromClient, PluginHandle, PluginMessages, Request, ToClient } from '../../packages/plugin-sdk';
import { guard, PluginInstance } from './pluginRuntime';
import { addPluginProblem, countPluginMessage } from './pluginStatus';
import { sendPluginMessage, setMessageRoute } from './serverLink';

const NAME_PATTERN = /^[a-z][a-z0-9]{2,23}\.[A-Za-z0-9_.-]{1,64}$/;
/** The emulator drops a larger message from a client. */
const LARGEST_BODY_BYTES = 8192;
const ANSWER_TIME_LIMIT_MS = 5_000;
const LARGEST_REQUEST_ID = 0x7fffffff;

const encoder = new TextEncoder();
let lastRequestId = 0;

const nextRequestId = () => (lastRequestId = lastRequestId >= LARGEST_REQUEST_ID ? 1 : lastRequestId + 1);

interface WaitingRequest {
    resolve: (body: unknown) => void;
    timer: number;
}

/**
 * `volt.messages` of one start of a plugin. Handlers are guarded, and Volt removes them, the route and the waiting
 * questions when the plugin stops.
 */
export const createMessagesApi = (plugin: PluginInstance, record: (undo: () => void) => () => void): PluginMessages => {
    const { id: pluginId } = plugin;
    const handlers = new Map<string, Set<(body: unknown) => void>>();
    const requests = new Map<number, WaitingRequest>();

    let hasWarnedOfTextNames = false;

    /** The name of a typed message of the expected kind. A plain text name still works for API 1.3, with one warning per start. */
    const nameOf = (message: unknown, kind: 'toClient' | 'fromClient' | 'request', call: string) => {
        if (typeof message === 'string') {
            if (!hasWarnedOfTextNames) {
                hasWarnedOfTextNames = true;
                console.warn(
                    `[plugins] ${pluginId}: ${call} with a text name is deprecated. Use a typed name from src/messages.gen.ts, for example ${call.replace('()', '')}(messages.${kind === 'request' ? 'giveKudos' : 'kudosState'}, ...).`
                );
            }

            return message;
        }

        const typed = message as { kind?: unknown; name?: unknown } | null;

        if (typed?.kind !== kind) throw new TypeError(`${call} needs a message made by ${kind}(), not ${typeof typed?.kind === 'string' ? `${typed.kind}()` : String(message)}`);

        return typed.name;
    };

    const ownName = (name: unknown, call: string) => {
        if (typeof name !== 'string' || !NAME_PATTERN.test(name) || !name.startsWith(`${pluginId}.`))
            throw new Error(`${call}: the message name "${name}" must be "${pluginId}." and 1 to 64 letters, digits, dots, hyphens or underscores`);

        return name;
    };

    const encode = (name: unknown, body: unknown, call: string) => {
        if (plugin.messages === undefined) throw new Error(`${call}: ${pluginId} has no server part. Add "messages" to its plugin.json.`);

        const ownedName = ownName(name, call);
        const value = body === undefined ? {} : body;

        // A date, or an object with its own `toJSON`, can give JSON that is no object.
        const json = typeof value === 'object' && value !== null && !Array.isArray(value) ? JSON.stringify(value) : undefined;

        if (typeof json !== 'string' || !json.startsWith('{')) throw new TypeError(`${call}: the body of ${ownedName} must be an object`);

        const bytes = encoder.encode(json);

        if (bytes.byteLength > LARGEST_BODY_BYTES)
            throw new Error(`${call}: ${ownedName} has ${bytes.byteLength} bytes of JSON. A message to the server has at most ${LARGEST_BODY_BYTES} bytes.`);

        return { name: ownedName, bytes };
    };

    const send = (name: string, requestId: number, bytes: Uint8Array) => {
        sendPluginMessage(name, requestId, bytes);
        countPluginMessage(pluginId, 'out');
    };

    // A stopped start must not take the route of the start that followed it.
    if (plugin.messages !== undefined && !plugin.stopped) {
        record(
            setMessageRoute(pluginId, (name, requestId, body) => {
                if (plugin.stopped) return;

                countPluginMessage(pluginId, 'in');

                if (requestId > 0) {
                    const request = requests.get(requestId);

                    if (!request) return;

                    requests.delete(requestId);
                    window.clearTimeout(request.timer);
                    request.resolve(body);
                    return;
                }

                for (const handler of handlers.get(name) ?? []) handler(body);
            })
        );
        record(() => {
            for (const request of requests.values()) window.clearTimeout(request.timer);

            requests.clear();
        });
    }

    return {
        on: <T>(message: ToClient<T> | string, handler: (body: T) => void): PluginHandle => {
            if (plugin.messages === undefined) throw new Error(`messages.on(): ${pluginId} has no server part. Add "messages" to its plugin.json.`);

            const ownedName = ownName(nameOf(message, 'toClient', 'messages.on()'), 'messages.on()');

            if (typeof handler !== 'function') throw new TypeError('messages.on() needs a function');

            if (plugin.stopped) return { remove: () => {} };

            const guarded = guard(plugin, 'message', handler as (body: unknown) => void);
            const set = handlers.get(ownedName) ?? new Set();

            set.add(guarded);
            handlers.set(ownedName, set);

            return { remove: record(() => set.delete(guarded)) };
        },
        send: <T>(name: FromClient<T> | string, body?: T) => {
            const message = encode(nameOf(name, 'fromClient', 'messages.send()'), body, 'messages.send()');

            if (!plugin.stopped) send(message.name, 0, message.bytes);
        },
        request: <TBody, TAnswer>(name: Request<TBody, TAnswer> | string, body?: TBody) =>
            new Promise<TAnswer>((resolve, reject) => {
                const message = encode(nameOf(name, 'request', 'messages.request()'), body, 'messages.request()');

                if (plugin.stopped) return;

                const requestId = nextRequestId();
                const timer = window.setTimeout(() => {
                    requests.delete(requestId);

                    const error = new Error(`${message.name} got no answer in ${ANSWER_TIME_LIMIT_MS / 1000} seconds`);

                    addPluginProblem(pluginId, 'message', error, false);
                    reject(error);
                }, ANSWER_TIME_LIMIT_MS);

                requests.set(requestId, { resolve: resolve as (body: unknown) => void, timer });
                send(message.name, requestId, message.bytes);
            })
    };
};
