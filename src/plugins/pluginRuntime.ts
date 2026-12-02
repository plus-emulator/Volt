import { addPluginProblem, setPluginStatus } from './pluginStatus';

/** After this many errors in one session Volt stops the plugin for the rest of the session. */
export const MAX_PLUGIN_ERRORS = 3;

export interface PluginInstance {
    readonly id: string;
    /** The plugin folder, ending with a slash. */
    readonly baseUrl: string;
    readonly version: string;
    readonly texts: Readonly<Record<string, string>>;
    /** Undo steps for everything the plugin added, run in reverse order when it stops. */
    readonly cleanups: (() => void)[];
    stopped: boolean;
    errors: number;
    deactivate?: () => void;
}

const plugins = new Map<string, PluginInstance>();

export const getPlugin = (id: string) => plugins.get(id);

export const stopPlugin = (plugin: PluginInstance, reason: string, error?: unknown) => {
    if (plugin.stopped) return;

    console.error(`[plugins] ${plugin.id} stopped: ${reason}`, ...(error === undefined ? [] : [error]));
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

    setPluginStatus(plugin.id, { state: 'stopped' });
};

/** Counts an error of a running plugin and stops the plugin at the limit. */
export const reportPluginError = (plugin: PluginInstance, kind: string, error: unknown) => {
    if (plugin.stopped) return;

    console.error(`[plugins] ${plugin.id}: an error in ${kind}`, error);
    addPluginProblem(plugin.id, kind, error);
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

export const createPluginInstance = (id: string, baseUrl: string, version: string, texts: Readonly<Record<string, string>>): PluginInstance => {
    const plugin: PluginInstance = { id, baseUrl, version, texts, cleanups: [], stopped: false, errors: 0 };

    listenForPageErrors();
    plugins.set(id, plugin);

    return plugin;
};
