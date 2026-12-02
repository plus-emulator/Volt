import { addPluginProblem, PluginState, setPluginStatus } from './pluginStatus';
import { reportClientError } from './serverLink';

/** After this many errors in one session Volt stops the plugin for the rest of the session. */
export const MAX_PLUGIN_ERRORS = 3;

export interface PluginInstance {
    readonly id: string;
    /** Each start of a plugin has its own number, so Volt can tell a new start from the one before it. */
    readonly run: number;
    /** The plugin folder, ending with a slash. */
    readonly baseUrl: string;
    readonly version: string;
    readonly texts: Readonly<Record<string, string>>;
    /** The `messages` number of `plugin.json`. Only a plugin with a server part has one. */
    readonly messages?: number;
    /** The start counter of the server plugin that this start belongs to. */
    readonly serverStart?: number;
    /** Undo steps for everything the plugin added, run in reverse order when it stops. */
    readonly cleanups: (() => void)[];
    stopped: boolean;
    errors: number;
    deactivate?: () => void;
}

const plugins = new Map<string, PluginInstance>();
let lastRun = 0;

/** `state` is `waiting` when the plugin stops because its server part stopped. */
export const stopPlugin = (plugin: PluginInstance, reason: string, error?: unknown, state: PluginState = 'stopped') => {
    if (plugin.stopped) return;

    (state === 'stopped' ? console.error : console.info)(`[plugins] ${plugin.id} stopped: ${reason}`, ...(error === undefined ? [] : [error]));
    plugin.stopped = true;

    try {
        plugin.deactivate?.();
    } catch (deactivateError) {
        console.error(`[plugins] ${plugin.id}: deactivate() failed`, deactivateError);
        addPluginProblem(plugin.id, 'deactivate', deactivateError, false);
    }

    for (const cleanup of plugin.cleanups.splice(0).reverse()) {
        try {
            cleanup();
        } catch (cleanupError) {
            console.error(`[plugins] ${plugin.id}: a clean-up step failed`, cleanupError);
        }
    }

    setPluginStatus(plugin.id, { state });
};

const describe = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** The errors of a client part with a server part also go to the emulator, where the owner sees them in `plugins info`. */
export const reportToServer = (plugin: PluginInstance, kind: string, error: unknown) => {
    if (plugin.messages === undefined) return;

    const windowKind = /^the (?:window|Wired editor) (.+)$/.exec(kind);

    if (windowKind) reportClientError(plugin.id, 'render', `${windowKind[1]}: ${describe(error)}`);
    else reportClientError(plugin.id, kind === 'start' ? 'activate' : kind, describe(error));
};

/** Counts an error of a running plugin and stops the plugin at the limit. */
export const reportPluginError = (plugin: PluginInstance, kind: string, error: unknown) => {
    if (plugin.stopped) return;

    console.error(`[plugins] ${plugin.id}: an error in ${kind}`, error);
    addPluginProblem(plugin.id, kind, error);
    reportToServer(plugin, kind, error);
    plugin.errors++;

    if (plugin.errors >= MAX_PLUGIN_ERRORS) stopPlugin(plugin, `${MAX_PLUGIN_ERRORS} errors in this session`);
};

const isThenable = (value: unknown): value is PromiseLike<unknown> => typeof (value as PromiseLike<unknown>)?.then === 'function';

/** Wraps a function of a plugin. It never runs after the plugin stopped, and its errors and rejections are counted, not thrown. */
export const guard =
    <Args extends unknown[]>(plugin: PluginInstance, kind: string, fn: (...args: Args) => unknown) =>
    (...args: Args): void => {
        if (plugin.stopped) return;

        try {
            const result = fn(...args);

            if (isThenable(result)) result.then(undefined, (error: unknown) => reportPluginError(plugin, kind, error));
        } catch (error) {
            reportPluginError(plugin, kind, error);
        }
    };

/** Finds the plugin whose file is named in an error stack or an error address. */
const findOwner = (text: string) => {
    for (const plugin of plugins.values()) if (text.includes(plugin.baseUrl)) return plugin;

    return null;
};

let isListening = false;

/** Errors that no guard caught, for example in a timer or a promise the plugin made itself. */
const listenForPageErrors = () => {
    if (isListening) return;

    isListening = true;
    window.addEventListener('error', (event) => {
        const owner = findOwner(`${event.filename ?? ''}\n${event.error?.stack ?? ''}`);

        if (owner) reportPluginError(owner, 'page', event.error ?? event.message);
    });
    window.addEventListener('unhandledrejection', (event) => {
        const owner = findOwner(String(event.reason?.stack ?? ''));

        if (owner) reportPluginError(owner, 'promise', event.reason);
    });
};

export const createPluginInstance = (
    id: string,
    baseUrl: string,
    version: string,
    texts: Readonly<Record<string, string>>,
    messages: number | undefined,
    serverStart?: number
): PluginInstance => {
    const plugin: PluginInstance = { id, run: ++lastRun, baseUrl, version, texts, messages, serverStart, cleanups: [], stopped: false, errors: 0 };

    listenForPageErrors();
    plugins.set(id, plugin);

    return plugin;
};
