import { GetConfiguration } from '@volt/renderer';
import type { PluginManifest, VoltPlugin } from '../../packages/plugin-sdk';
import { createPluginApi } from './createPluginApi';
import { DevTarget, getDevTarget, watchDevBuilds } from './devMode';
import { FreezeCheck, openFreezeCheck } from './freezeCheck';
import {
    addLayeredStyle,
    afterNextFrame,
    clearSafeStartMark,
    fetchJson,
    folderFileUrl,
    ID_RULE,
    isPlainObject,
    isSafeMode,
    isValidId,
    LOAD_TIME_LIMIT_MS,
    styleFileUrls,
    timeLimit,
    versionedUrl,
    withTimeLimit
} from './loading';
import { hotelReady } from './pluginParts';
import { createPluginInstance, PluginInstance, reportToServer, stopPlugin } from './pluginRuntime';
import { addPluginProblem, describeServerLink, ServerLink, ServerLinkStatus, setPluginStatus } from './pluginStatus';
import { publicParts } from './publicParts';
import { getServerList, keepLastMessages, listenForServerPlugins, onServerList, replayLastMessages, signalReady } from './serverLink';
import { themeStarted } from './startTheme';

const API_VERSION = { major: 1, minor: 10 };
const ACTIVATE_TIME_LIMIT_MS = 3_000;
/** Client parts that need a server part stay off when no list of server plugins comes in this time after the hotel is on screen. */
const LIST_TIME_LIMIT_MS = 10_000;
const LONGEST_VERSION = 32;

interface LoadedPlugin {
    manifest: PluginManifest;
    version: string;
    baseUrl: string;
    entryUrl: string;
    styleUrls: string[];
    texts: Record<string, string>;
    messages?: number;
    /** The CSS that sets the standard of each theme value of the plugin. */
    valuesCss: string;
    /** Time for the manifest and the texts. Waiting for the hotel view does not count. */
    loadMs: number;
}

/** A client part that needs its server part. It runs only while the list of server plugins has that plugin with the same `messages` number. */
interface LinkedPart {
    loaded: LoadedPlugin;
    messages: number;
    /** The current start. Null while the list does not allow a start. */
    run: PluginInstance | null;
    /** The start counter of the server plugin that the current start belongs to. */
    start: number;
    /** A suspect of the freeze check starts alone, until one start of it is done. */
    alone: boolean;
}

const readEnabledIds = (): string[] => {
    const value = GetConfiguration().getValue<unknown>('plugins.enabled', []);

    if (!Array.isArray(value)) {
        console.error('[plugins] plugins.enabled must be a list of plugin ids');
        return [];
    }

    return [...new Set(value)]
        .filter((id) => {
            if (isValidId(id)) return true;

            const shownId = typeof id === 'string' ? id : JSON.stringify(id);
            const problem = `"${shownId}" in plugins.enabled is not a valid plugin id: ${ID_RULE}`;

            console.error(`[plugins] ${problem}`);
            setPluginStatus(shownId, { state: 'failed' });
            addPluginProblem(shownId, 'config', new Error(problem));
            return false;
        })
        .sort();
};


const isTextTable = (value: unknown): value is Record<string, string> => isPlainObject(value) && Object.values(value).every((text) => typeof text === 'string');

/** The texts file in the language of the hotel, else in its base language, else in `en`. */
const pickTextsFile = (files: unknown) => {
    if (files === undefined) return undefined;

    if (!isPlainObject(files)) throw new Error('texts must be an object of language codes and text files, for example { "en": "texts/en.json" }');

    const byLanguage = new Map(Object.entries(files).map(([language, file]) => [language.toLowerCase().replace('_', '-'), file]));
    const locale = String(GetConfiguration().getValue<unknown>('base.locale', 'en') || 'en')
        .toLowerCase()
        .replace('_', '-');

    return [locale, locale.split('-')[0], 'en'].map((language) => byLanguage.get(language)).find((file) => file !== undefined);
};

const VALUE_TEXT = /^[^;{}<>\\]{1,200}$/;

/** The theme values that a plugin declares, as CSS on the page root in the plugin layer. A value of the theme on the page root wins over it. */
const pluginValuesCss = (pluginId: string, values: unknown) => {
    if (values === undefined) return '';

    if (!isPlainObject(values)) throw new Error('values must be an object');

    const lines = Object.entries(values).map(([name, value]) => {
        if (!new RegExp(`^--${pluginId}-[a-z0-9-]+$`).test(name)) throw new Error(`the value ${name} must be --${pluginId}- and lower-case letters, digits or hyphens`);

        const standard = isPlainObject(value) ? value.default : undefined;

        if (typeof standard !== 'string' || !VALUE_TEXT.test(standard)) throw new Error(`the value ${name} needs a "default" of 1 to 200 characters without ; { } < > or \\`);

        return `${name}: ${standard};`;
    });

    return lines.length ? `@layer volt-plugins {\n:root {\n${lines.join('\n')}\n}\n}` : '';
};

const loadPlugin = async (id: string, baseUrl: string): Promise<LoadedPlugin> => {
    const startedAt = performance.now();
    const signal = AbortSignal.timeout(LOAD_TIME_LIMIT_MS);
    const manifest: PluginManifest = await fetchJson(new URL('plugin.json', baseUrl).href, signal);

    if (manifest?.id !== id) throw new Error(`plugin.json has the id "${manifest?.id}"`);

    const version = typeof manifest.version === 'string' ? manifest.version : '';

    setPluginStatus(id, { name: typeof manifest.name === 'string' ? manifest.name : undefined, version: version || undefined });

    const entryUrl = folderFileUrl(manifest.entry, baseUrl, 'the entry file');
    const styleUrls = styleFileUrls(manifest.styles, baseUrl).map((url) => versionedUrl(url, version));
    const api = /^(\d+)\.(\d+)$/.exec(String(manifest.api));

    if (!api || Number(api[1]) !== API_VERSION.major || Number(api[2]) > API_VERSION.minor)
        throw new Error(`it needs plugin API ${manifest.api}, and Volt has ${API_VERSION.major}.${API_VERSION.minor}`);

    const { messages } = manifest;

    if (messages !== undefined && !(Number.isInteger(messages) && messages >= 0 && messages <= 0x7fffffff)) throw new Error('messages must be a whole number from 0');

    if (messages !== undefined && Number(api[2]) < 1) throw new Error(`a plugin with messages needs plugin API 1.1 or newer, not ${manifest.api}`);

    if (messages !== undefined && !(version.length >= 1 && version.length <= LONGEST_VERSION))
        throw new Error(`a plugin with messages needs a version of 1 to ${LONGEST_VERSION} characters`);

    const valuesCss = pluginValuesCss(id, manifest.values);

    setPluginStatus(id, {
        values: Object.entries(manifest.values ?? {}).map(([name, value]) => ({ name, default: value.default, description: String(value.description ?? '') }))
    });
    const textsFile = pickTextsFile(manifest.texts);
    const texts = textsFile === undefined ? {} : await fetchJson(versionedUrl(folderFileUrl(textsFile, baseUrl, 'the texts file'), version), signal);

    if (!isTextTable(texts)) throw new Error(`the texts file ${textsFile} must be an object of strings`);

    return { manifest, version, baseUrl, entryUrl, styleUrls, texts, messages, valuesCss, loadMs: performance.now() - startedAt };
};

const preloadModule = (url: string) => {
    const link = document.createElement('link');

    link.rel = 'modulepreload';
    link.href = url;
    document.head.appendChild(link);
};

/** A CSS file that does not load is reported. The plugin still runs. */
const checkStyleFiles = (pluginId: string, urls: string[]) =>
    urls.forEach((url) =>
        fetch(url, { signal: AbortSignal.timeout(LOAD_TIME_LIMIT_MS) })
            .then((response) => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
            })
            .catch((error) => {
                console.error(`[plugins] ${pluginId}: the CSS file ${url} did not load`, error);
                addPluginProblem(pluginId, 'file', new Error(`${url}: ${error?.message ?? error}`), false);
            })
    );

/** Plugin CSS goes into the `volt-plugins` layer, so it wins over Volt CSS and theme CSS wins over it. */
const addPluginStyles = (pluginId: string, urls: string[]) =>
    urls.length ? addLayeredStyle(pluginId, urls.map((url) => `@import ${JSON.stringify(url)} layer(volt-plugins);`).join('\n')) : () => {};

const entrySize = (url: string) => {
    const timing = performance.getEntriesByName(url).at(-1) as PerformanceResourceTiming | undefined;

    return timing?.decodedBodySize || undefined;
};

const createRun = ({ manifest, baseUrl, version, texts, messages }: LoadedPlugin, serverStart?: number) =>
    createPluginInstance(manifest.id, baseUrl, version, texts, messages, serverStart);

const setServerLink = (id: string, link: ServerLink, messages: number, serverMessages?: number) =>
    setPluginStatus(id, { server: { link, messages, serverMessages } });

/** Sends the ready signal once for this start, when `activate` is done. */
const signalWhenActive = (plugin: PluginInstance, activation: Promise<unknown>) =>
    activation.then(
        () => {
            const { id, version, messages, serverStart: start } = plugin;

            if (plugin.stopped || messages === undefined || start === undefined) return;

            plugin.cleanups.push(signalReady({ id, version, messages, start }, () => plugin.stopped || setServerLink(id, 'ready', messages)));
        },
        () => {}
    );

/** The start that holds the freeze mark of each plugin. An older start that ends late must not clear the mark of a newer one. */
const markHolders = new Map<string, PluginInstance>();

const runPlugin = async ({ manifest, version, entryUrl, styleUrls, valuesCss, loadMs }: LoadedPlugin, plugin: PluginInstance, alone: boolean, freezeCheck: FreezeCheck) => {
    const startedAt = performance.now();

    markHolders.set(plugin.id, plugin);
    freezeCheck.setMark(plugin.id, { entry: manifest.entry, alone });

    if (valuesCss) plugin.cleanups.push(addLayeredStyle(plugin.id, valuesCss));

    plugin.cleanups.push(addPluginStyles(plugin.id, styleUrls));
    checkStyleFiles(plugin.id, styleUrls);

    // A start that Volt stopped while it loaded, for example because its server part stopped, does nothing more.
    const fail = (error: unknown) => {
        if (plugin.stopped) return;

        addPluginProblem(plugin.id, 'start', error);
        reportToServer(plugin, 'start', error);
        stopPlugin(plugin, 'it failed to start', error);
    };

    try {
        const module = await withTimeLimit(
            import(/* @vite-ignore */ entryUrl),
            LOAD_TIME_LIMIT_MS,
            `the entry file did not load in ${LOAD_TIME_LIMIT_MS / 1000} seconds`
        );
        const definition: VoltPlugin = module.default;

        if (plugin.stopped) return;

        if (typeof definition?.activate !== 'function') throw new Error('the entry file has no default export with activate()');

        if (typeof definition.deactivate === 'function') plugin.deactivate = () => definition.deactivate();

        const activation = Promise.resolve().then(() => (plugin.stopped ? undefined : definition.activate(createPluginApi(plugin))));

        signalWhenActive(plugin, activation);

        setPluginStatus(plugin.id, { sizeBytes: entrySize(entryUrl) });

        if ((await Promise.race([activation, timeLimit(ACTIVATE_TIME_LIMIT_MS)])) === 'timeout' && !plugin.stopped) {
            console.warn(`[plugins] ${plugin.id}: activate() is not done after ${ACTIVATE_TIME_LIMIT_MS / 1000} seconds`);
            addPluginProblem(plugin.id, 'start', new Error(`activate() is not done after ${ACTIVATE_TIME_LIMIT_MS / 1000} seconds`), false);
            activation.catch(fail);
        }

        if (!plugin.stopped) {
            setPluginStatus(plugin.id, { state: 'running', loadMs: loadMs + performance.now() - startedAt });
            console.info(`[plugins] ${plugin.id} ${version} started`);
        }
    } catch (error) {
        fail(error);
    } finally {
        await afterNextFrame();

        if (markHolders.get(plugin.id) === plugin) {
            markHolders.delete(plugin.id);
            freezeCheck.setMark(plugin.id, null);
        }
    }
};

const linkedParts = new Map<string, LinkedPart>();
/** The current start of each client part without a server part. */
const ownRuns = new Map<string, PluginInstance>();
let isListOverdue = false;

const stopRun = (part: LinkedPart, reason: string) => {
    const { run } = part;

    part.run = null;

    if (run) stopPlugin(run, reason, undefined, 'waiting');
};

/** Starts, stops or starts again a client part, so that it follows the list of server plugins. */
const followServer = (part: LinkedPart, freezeCheck: FreezeCheck) => {
    const { id } = part.loaded.manifest;

    // A start that stopped by itself, after errors or in its start, stays off for this session.
    if (part.run?.stopped) return Promise.resolve();

    const list = getServerList();
    const server = list?.get(id);
    const link: ServerLink = !list ? (isListOverdue ? 'no-list' : 'waiting') : !server ? 'missing' : server.messages !== part.messages ? 'mismatch' : 'starting';
    const status: ServerLinkStatus = { link, messages: part.messages, serverMessages: server?.messages };

    if (link !== 'starting') {
        stopRun(part, describeServerLink(status));
        setPluginStatus(id, { state: 'waiting', server: status });
        return Promise.resolve();
    }

    if (part.run && part.start === server.start) return Promise.resolve();

    stopRun(part, 'the server plugin started again');

    const run = createRun(part.loaded, server.start);

    part.start = server.start;
    part.run = run;
    setPluginStatus(id, { state: 'loading', server: status });

    return runPlugin(part.loaded, run, part.alone, freezeCheck).then(() => {
        if (!run.stopped) part.alone = false;
    });
};

/** Starts the plugin of development mode again with each new build. A client part with a server part gets the last messages again. */
const followDevBuilds = (dev: DevTarget, freezeCheck: FreezeCheck, inRound: (work: () => Promise<void>) => Promise<void>) =>
    watchDevBuilds(dev, () => inRound(async () => {
        const plugin = await loadPlugin(dev.id, dev.baseUrl).catch((error) => {
            console.error(`[plugins] development mode: the new build of ${dev.id} did not load: ${error?.message ?? error}`);
            addPluginProblem(dev.id, 'load', error, false);
            return null;
        });
        const part = linkedParts.get(dev.id);

        if (!plugin) return;

        console.info(`[plugins] development mode: ${dev.id} starts again with ${plugin.manifest.entry}`);

        if (part && plugin.messages === part.messages) {
            part.loaded = plugin;
            stopRun(part, 'a new build in development mode');
            await followServer(part, freezeCheck);

            if (part.run && !part.run.stopped) replayLastMessages(dev.id);

            return;
        }

        if (part) {
            console.warn(`[plugins] development mode: the messages number of ${dev.id} changed. Load the page again.`);
            return;
        }

        const previous = ownRuns.get(dev.id);

        if (previous) stopPlugin(previous, 'a new build in development mode', undefined, 'waiting');

        const run = createRun(plugin);

        ownRuns.set(dev.id, run);
        await runPlugin(plugin, run, false, freezeCheck);
    }));

/** Loads the plugins named in the config. Nothing in the start of Volt waits for this. */
export const startPlugins = async (deployBaseUrl: string) => {
    const enabledIds = readEnabledIds();

    // The forms of plugin Wired boxes need no client part, so Volt takes their list also without plugins.
    listenForServerPlugins();

    if (isSafeMode()) {
        console.info('[plugins] safe mode: Volt starts without plugins');
        enabledIds.forEach((id) => setPluginStatus(id, { state: 'safe' }));
        hotelReady.then(clearSafeStartMark);
        return;
    }

    const devTarget = getDevTarget();
    const dev = devTarget && (await devTarget.then((target) => (target?.kind === 'plugin' ? target : null)));
    const ids = dev && !enabledIds.includes(dev.id) ? [...enabledIds, dev.id].sort() : enabledIds;

    if (dev) keepLastMessages(dev.id);

    if (!ids.length) return;

    ids.forEach((id) => setPluginStatus(id, { state: 'loading' }));

    const freezeCheck = await openFreezeCheck();
    // A plugin starts only after the theme code drew its first frame, so a freeze is never blamed on the wrong one.
    const ready = Promise.all([import('./shareModules').then(({ shareModules }) => shareModules(publicParts)), hotelReady, themeStarted]);
    const suspects: LoadedPlugin[] = [];
    let listKnown: () => void;
    const isListKnown = new Promise<void>((resolve) => (listKnown = resolve));
    /** The other parts start together. Then each suspect starts alone, so the freeze check can blame it. */
    const followAll = async () => {
        const parts = [...linkedParts.values()];

        await Promise.all(parts.filter((part) => !part.alone).map((part) => followServer(part, freezeCheck)));

        for (const part of parts.filter((part) => part.alone)) await followServer(part, freezeCheck);
    };

    // One round at a time: a suspect starts alone, so nothing else may start while it starts.
    let rounds = Promise.resolve();
    const inRound = (work: () => Promise<void>) => (rounds = rounds.then(work).catch((error) => console.error('[plugins] a start round failed', error)));

    onServerList(() => void inRound(() => followAll().finally(listKnown)));

    // The first list can come while the freeze check opens.
    if (getServerList()) listKnown();

    hotelReady.then(() =>
        window.setTimeout(() => {
            if (getServerList()) return;

            if (linkedParts.size) console.warn(`[plugins] no list of server plugins came in ${LIST_TIME_LIMIT_MS / 1000} seconds`);

            isListOverdue = true;
            void inRound(() => followAll().finally(listKnown));
        }, LIST_TIME_LIMIT_MS)
    );

    const startPart = (plugin: LoadedPlugin, alone: boolean) => {
        if (plugin.messages === undefined) {
            const run = createRun(plugin);

            ownRuns.set(plugin.manifest.id, run);

            return runPlugin(plugin, run, alone, freezeCheck);
        }

        const part: LinkedPart = { loaded: plugin, messages: plugin.messages, run: null, start: -1, alone };

        linkedParts.set(plugin.manifest.id, part);

        return followServer(part, freezeCheck);
    };

    await Promise.all(
        ids.map(async (id) => {
            const baseUrl = id === dev?.id ? dev.baseUrl : new URL(`plugins/${id}/`, deployBaseUrl).href;
            const plugin = await loadPlugin(id, baseUrl).catch((error) => {
                console.error(`[plugins] ${id} skipped: ${error?.message ?? error}`);
                addPluginProblem(id, 'load', error);
                setPluginStatus(id, { state: 'failed' });
                return null;
            });

            if (!plugin) return;

            const state = freezeCheck.classify(id, plugin.manifest.entry);

            if (state === 'off') {
                const reason = 'the page froze or crashed twice while it started. A new version of it starts again.';

                console.error(`[plugins] ${id} is off on this device: ${reason}`);
                addPluginProblem(id, 'start', new Error(`Off on this device: ${reason}`));
                setPluginStatus(id, { state: 'off' });
                return;
            }

            preloadModule(plugin.entryUrl);
            await ready;

            if (state === 'suspect') suspects.push(plugin);
            else await startPart(plugin, false);
        })
    );

    if (dev) followDevBuilds(dev, freezeCheck, inRound);

    suspects.sort((a, b) => a.manifest.id.localeCompare(b.manifest.id));

    // A suspect starts alone. One that needs its server part first waits until Volt knows the list.
    for (const plugin of suspects) {
        if (plugin.messages !== undefined) await isListKnown;

        await inRound(() => startPart(plugin, true));
    }
};
