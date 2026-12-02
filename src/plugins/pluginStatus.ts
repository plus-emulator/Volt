import { createVoltStore } from '../state/createVoltStore';

/**
 * loading: the files load or the plugin waits for the hotel view.
 * off: the freeze check switched it off on this device.
 * failed: a file did not load, so it never ran.
 * stopped: it ran, and Volt stopped it after an error.
 * safe: the player started Volt without plugins.
 */
export type PluginState = 'loading' | 'running' | 'stopped' | 'off' | 'failed' | 'safe';

export interface PluginProblem {
    time: number;
    /** Where it happened, for example `click`, `draw` or `timer`. */
    kind: string;
    message: string;
    /** Errors count for the switch-off, warnings do not. */
    isError: boolean;
}

export interface PluginStatusEntry {
    id: string;
    name?: string;
    version?: string;
    state: PluginState;
    loadMs?: number;
    sizeBytes?: number;
    problems: readonly PluginProblem[];
}

interface PluginStatusState {
    plugins: Readonly<Record<string, PluginStatusEntry>>;
    theme: PluginStatusEntry | null;
}

const KEPT_PROBLEMS = 10;

/** What staff see in the plugin status window. */
export const usePluginStatus = createVoltStore<PluginStatusState>()(() => ({ plugins: {}, theme: null }));

const newEntry = (id: string): PluginStatusEntry => ({ id, state: 'loading', problems: [] });

export const setPluginStatus = (id: string, change: Partial<Omit<PluginStatusEntry, 'id' | 'problems'>>) =>
    usePluginStatus.setState((state) => ({ plugins: { ...state.plugins, [id]: { ...(state.plugins[id] ?? newEntry(id)), ...change } } }));

export const setThemeStatus = (id: string, change: Partial<Omit<PluginStatusEntry, 'id' | 'problems'>>) =>
    usePluginStatus.setState((state) => ({ theme: { ...(state.theme?.id === id ? state.theme : newEntry(id)), ...change } }));

const describe = (error: unknown) => (error instanceof Error ? error.message : String(error));

const withProblem = (entry: PluginStatusEntry, kind: string, error: unknown, isError: boolean): PluginStatusEntry => ({
    ...entry,
    problems: [...entry.problems, { time: Date.now(), kind, message: describe(error), isError }].slice(-KEPT_PROBLEMS)
});

export const addPluginProblem = (id: string, kind: string, error: unknown, isError = true) =>
    usePluginStatus.setState((state) => ({ plugins: { ...state.plugins, [id]: withProblem(state.plugins[id] ?? newEntry(id), kind, error, isError) } }));

export const addThemeProblem = (id: string, kind: string, error: unknown, isError = true) =>
    usePluginStatus.setState((state) => ({ theme: withProblem(state.theme?.id === id ? state.theme : newEntry(id), kind, error, isError) }));

const STATE_TEXT: Record<PluginState, string> = {
    loading: 'loading',
    running: 'running',
    stopped: 'stopped',
    off: 'off on this device',
    failed: 'failed to load',
    safe: 'off: started without plugins'
};

export const describeState = (state: PluginState) => STATE_TEXT[state];

const formatEntry = (kind: string, entry: PluginStatusEntry) =>
    [
        `${kind} ${entry.id} ${entry.version ?? '-'}: ${describeState(entry.state)}` +
            (entry.loadMs === undefined ? '' : `, loaded in ${Math.round(entry.loadMs)} ms`) +
            (entry.sizeBytes ? `, ${entry.sizeBytes} bytes` : ''),
        ...entry.problems.map(
            (problem) => `  ${new Date(problem.time).toISOString()} ${problem.isError ? 'error' : 'warning'} (${problem.kind}): ${problem.message}`
        )
    ].join('\n');

/** The plain text report that staff copy from the status window. */
export const formatStatusReport = () => {
    const { plugins, theme } = usePluginStatus.getState();
    const lines = [`Volt plugin report, ${new Date().toISOString()}`, `Page: ${window.location.origin}${window.location.pathname}`];

    if (theme) lines.push(formatEntry('theme', theme));

    for (const id of Object.keys(plugins).sort()) lines.push(formatEntry('plugin', plugins[id]));

    if (!theme && !Object.keys(plugins).length) lines.push('No theme and no plugins.');

    return lines.join('\n');
};
