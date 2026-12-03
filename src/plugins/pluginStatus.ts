import { createVoltStore } from '../state/createVoltStore';

/**
 * loading: the files load or the plugin waits for the hotel view.
 * off: the freeze check switched it off on this device.
 * failed: a file did not load, so it never ran.
 * stopped: it ran, and Volt stopped it after an error.
 * safe: the player started Volt without plugins.
 * waiting: it needs its server part, and the list of server plugins does not allow a start now. `server` says why.
 * degraded: the theme runs, and Volt draws its own part in the place of a theme part that failed.
 */
export type PluginState = 'loading' | 'running' | 'stopped' | 'off' | 'failed' | 'safe' | 'waiting' | 'degraded';

/**
 * The link of a client part to its server part.
 * waiting: no list of server plugins yet. no-list: no list came in time.
 * missing: the server plugin is not in the list. mismatch: it has another `messages` number.
 * starting: `activate` runs. ready: the ready signal went to the emulator.
 */
export type ServerLink = 'waiting' | 'no-list' | 'missing' | 'mismatch' | 'starting' | 'ready';

export interface ServerLinkStatus {
    link: ServerLink;
    /** The `messages` number of the client part. */
    messages: number;
    /** The `messages` number of the server plugin, when the list has it. */
    serverMessages?: number;
}

export interface PluginProblem {
    /** Unique in the session, so two equal problems in the same millisecond still have their own key. */
    id: number;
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
    /** Only for a client part that needs its server part. */
    server?: ServerLinkStatus;
    messagesIn?: number;
    messagesOut?: number;
    /** Only for the theme: the ids of its parts that failed. Volt draws its own part there for the rest of the session. */
    failedParts?: readonly string[];
    /** Only for the theme: development mode, the pick of the player, or the default of the hotel. */
    source?: 'development' | 'player' | 'hotel';
    /** Only for a plugin: the theme values it declares, so a theme author can find them. */
    values?: readonly { name: string; default: string; description: string }[];
    problems: readonly PluginProblem[];
}

interface PluginStatusState {
    plugins: Readonly<Record<string, PluginStatusEntry>>;
    theme: PluginStatusEntry | null;
}

const KEPT_PROBLEMS = 10;

let nextProblemId = 1;

/** What staff see in the plugin status window. */
export const usePluginStatus = createVoltStore<PluginStatusState>()(() => ({ plugins: {}, theme: null }));

const newEntry = (id: string): PluginStatusEntry => ({ id, state: 'loading', problems: [] });

export const setPluginStatus = (id: string, change: Partial<Omit<PluginStatusEntry, 'id' | 'problems'>>) =>
    usePluginStatus.setState((state) => ({ plugins: { ...state.plugins, [id]: { ...(state.plugins[id] ?? newEntry(id)), ...change } } }));

export const setThemeStatus = (id: string, change: Partial<Omit<PluginStatusEntry, 'id' | 'problems'>>) =>
    usePluginStatus.setState((state) => ({ theme: { ...(state.theme?.id === id ? state.theme : newEntry(id)), ...change } }));

/** The player picked the standard look, so no theme runs. */
export const clearThemeStatus = () => usePluginStatus.setState({ theme: null });

const describe = (error: unknown) => (error instanceof Error ? error.message : String(error));

const withProblem = (entry: PluginStatusEntry, kind: string, error: unknown, isError: boolean): PluginStatusEntry => ({
    ...entry,
    problems: [...entry.problems, { id: nextProblemId++, time: Date.now(), kind, message: describe(error), isError }].slice(-KEPT_PROBLEMS)
});

export const countPluginMessage = (id: string, direction: 'in' | 'out') =>
    usePluginStatus.setState((state) => {
        const entry = state.plugins[id] ?? newEntry(id);
        const key = direction === 'in' ? 'messagesIn' : 'messagesOut';

        return { plugins: { ...state.plugins, [id]: { ...entry, [key]: (entry[key] ?? 0) + 1 } } };
    });

export const addPluginProblem = (id: string, kind: string, error: unknown, isError = true) =>
    usePluginStatus.setState((state) => ({ plugins: { ...state.plugins, [id]: withProblem(state.plugins[id] ?? newEntry(id), kind, error, isError) } }));

export const addThemeProblem = (id: string, kind: string, error: unknown, isError = true) =>
    usePluginStatus.setState((state) => ({ theme: withProblem(state.theme?.id === id ? state.theme : newEntry(id), kind, error, isError) }));

export const failThemePart = (partId: string, error: unknown) =>
    usePluginStatus.setState((state) => {
        const { theme } = state;

        if (!theme || theme.failedParts?.includes(partId)) return state;

        return { theme: { ...withProblem(theme, partId, error, true), state: 'degraded', failedParts: [...(theme.failedParts ?? []), partId] } };
    });

const STATE_TEXT: Record<PluginState, string> = {
    loading: 'loading',
    running: 'running',
    stopped: 'stopped',
    off: 'off on this device',
    failed: 'failed to load',
    safe: 'off: started without plugins',
    waiting: 'waits for its server part',
    degraded: 'runs, but a part failed'
};

const LINK_TEXT: Record<ServerLink, string> = {
    waiting: 'waits for the list of server plugins',
    'no-list': 'no list of server plugins came from the emulator',
    missing: 'the server plugin is not running',
    mismatch: 'the server plugin has another messages number',
    starting: 'starting',
    ready: 'ready'
};

export const describeState = (state: PluginState) => STATE_TEXT[state];

export const describeServerLink = ({ link, messages, serverMessages }: ServerLinkStatus) =>
    `server part: ${LINK_TEXT[link]}` + (link === 'mismatch' ? ` (${serverMessages} on the server, ${messages} here)` : `, messages ${messages}`);

const THEME_SOURCES: Record<NonNullable<PluginStatusEntry['source']>, string> = {
    development: 'from development mode',
    player: 'picked by the player on this device',
    hotel: 'the default of the hotel'
};

export const describeThemeSource = (source: NonNullable<PluginStatusEntry['source']>) => THEME_SOURCES[source];

const formatEntry = (kind: string, entry: PluginStatusEntry) =>
    [
        `${kind} ${entry.id} ${entry.version ?? '-'}: ${describeState(entry.state)}` +
            (entry.loadMs === undefined ? '' : `, loaded in ${Math.round(entry.loadMs)} ms`) +
            (entry.sizeBytes ? `, ${entry.sizeBytes} bytes` : ''),
        ...(entry.server ? [`  ${describeServerLink(entry.server)}, ${entry.messagesIn ?? 0} messages in, ${entry.messagesOut ?? 0} out`] : []),
        ...(entry.source ? [`  ${describeThemeSource(entry.source)}`] : []),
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
