import { PluginInstance, reportPluginError } from './pluginRuntime';

/** A hook that does not answer in this time is skipped, and it counts as an error of its plugin. */
export const HOOK_TIME_LIMIT_MS = 500;
/** A hook may open a link from a link hook. Deeper than this, links go on without hooks, so two hooks cannot loop. */
const LARGEST_HOOK_DEPTH = 8;

interface Listener {
    plugin: PluginInstance;
    order: number;
    handler: (value: never) => unknown;
}

const byOrder = (a: Listener, b: Listener) => a.order - b.order || a.plugin.id.localeCompare(b.plugin.id);

/** Adds a listener in its place: order first, then the plugin id. Gives the step that removes it. */
const addListener = (list: Listener[], listener: Listener) => {
    list.push(listener);
    list.sort(byOrder);

    return () => {
        const index = list.indexOf(listener);

        if (index >= 0) list.splice(index, 1);
    };
};

const hooks = new Map<string, Listener[]>();

export const hasHooks = (name: string) => !!hooks.get(name)?.some((listener) => !listener.plugin.stopped);

export const addHook = (plugin: PluginInstance, name: string, handler: (value: never) => unknown, order: number) => {
    if (!hooks.has(name)) hooks.set(name, []);

    return addListener(hooks.get(name), { plugin, order, handler });
};

const isThenable = (value: unknown): value is PromiseLike<unknown> => typeof (value as PromiseLike<unknown>)?.then === 'function';

const withTimeLimit = (answer: PromiseLike<unknown>) =>
    new Promise<{ answer?: unknown; error?: unknown }>((resolve) => {
        const timer = window.setTimeout(() => resolve({ error: new Error(`no answer in ${HOOK_TIME_LIMIT_MS} ms`) }), HOOK_TIME_LIMIT_MS);

        const fail = (error: unknown) => {
            window.clearTimeout(timer);
            resolve({ error: error ?? new Error('the hook failed') });
        };

        // The answer of a plugin can be any object with a `then`, and that `then` can throw.
        try {
            answer.then((value) => {
                window.clearTimeout(timer);
                resolve({ answer: value });
            }, fail);
        } catch (error) {
            fail(error);
        }
    });

let depth = 0;

/**
 * Runs the hooks of one action, in order. Each hook gets the value that the hook before it gave.
 * A hook returns nothing to go on, `false` to cancel, or a changed value that `change` checks.
 * `done` gets the final value, or null when a hook cancelled. It runs at once when no hook returns a promise.
 * A hook that throws, fails or does not answer in time counts as an error, and the action goes on without it.
 */
export const runHooks = <T extends object>(name: string, value: T, change: (answer: object, value: T) => T, done: (value: T | null) => void) => {
    const listeners = depth < LARGEST_HOOK_DEPTH ? [...(hooks.get(name) ?? [])] : [];
    const kind = `the hook ${name}`;
    // The action of a hook can run the same hooks again, such as a link that opens another link, so it counts as one level deeper.
    const finish = (result: T | null) => {
        depth++;

        try {
            done(result);
        } finally {
            depth--;
        }
    };

    const apply = (listener: Listener, answer: unknown, current: T): T | null => {
        if (answer === false) return null;

        if (answer === undefined || answer === true) return current;

        try {
            if (typeof answer !== 'object' || answer === null) throw new TypeError(`${name}: a hook returns nothing, false, or a changed value`);

            return change(answer, current);
        } catch (error) {
            reportPluginError(listener.plugin, kind, error);
            return current;
        }
    };

    const step = (index: number, current: T) => {
        for (let next = index; next < listeners.length; next++) {
            const listener = listeners[next];

            if (listener.plugin.stopped) continue;

            let answer: unknown;

            depth++;

            try {
                answer = listener.handler(Object.freeze({ ...current }) as never);
            } catch (error) {
                reportPluginError(listener.plugin, kind, error);
                continue;
            } finally {
                depth--;
            }

            if (isThenable(answer)) {
                withTimeLimit(answer).then((result) => {
                    if ('error' in result) {
                        reportPluginError(listener.plugin, kind, result.error);
                        step(next + 1, current);
                        return;
                    }

                    const changed = listener.plugin.stopped ? current : apply(listener, result.answer, current);

                    if (changed) step(next + 1, changed);
                    else finish(null);
                });
                return;
            }

            const changed = apply(listener, answer, current);

            if (!changed) {
                finish(null);
                return;
            }

            current = changed;
        }

        finish(current);
    };

    step(0, value);
};

const events = new Map<string, Listener[]>();
/** The sources that feed an event. A source starts with its first listener and stops after its last one. */
const sources = new Map<string, () => () => void>();
const runningSources = new Map<string, () => void>();

export const defineEventSource = (name: string, start: () => () => void) => sources.set(name, start);

export const isEventName = (name: string) => sources.has(name);

export const hasEventListeners = (name: string) => runningSources.has(name);

export const addEventListener = (plugin: PluginInstance, name: string, handler: (value: never) => unknown) => {
    if (!events.has(name)) events.set(name, []);

    const list = events.get(name);
    const remove = addListener(list, { plugin, order: 0, handler });

    if (!runningSources.has(name)) runningSources.set(name, sources.get(name)());

    return () => {
        remove();

        if (list.length || !runningSources.has(name)) return;

        runningSources.get(name)();
        runningSources.delete(name);
    };
};

/** Tells the plugins that something happened. Each plugin gets its own frozen copy, so one cannot change it for another. */
export const emitPluginEvent = (name: string, value: object) => {
    for (const listener of [...(events.get(name) ?? [])]) {
        if (listener.plugin.stopped) continue;

        try {
            const result = listener.handler(Object.freeze({ ...value }) as never);

            if (isThenable(result)) result.then(undefined, (error: unknown) => reportPluginError(listener.plugin, `the event ${name}`, error));
        } catch (error) {
            reportPluginError(listener.plugin, `the event ${name}`, error);
        }
    }
};
