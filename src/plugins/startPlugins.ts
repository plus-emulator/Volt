import { GetConfiguration } from '@volt/renderer';
import type { VoltPlugin } from '../../packages/plugin-sdk';
import { GetLocalStorage, SetLocalStorage } from '../api';
import { createPluginApi, PluginInstance } from './createPluginApi';
import { publicParts } from './PluginViews';
import { hotelReady } from './pluginParts';
import { shareModules } from './shareModules';

const API_VERSION = { major: 1, minor: 0 };
const ID_PATTERN = /^[a-z][a-z0-9]{2,23}$/;
const RESERVED_IDS = ['core', 'volt'];
const ENTRY_TIME_LIMIT_MS = 10_000;
const ACTIVATE_TIME_LIMIT_MS = 3_000;
const STARTING_KEY = 'volt.plugins.starting';
const SWITCHED_OFF_KEY = 'volt.plugins.switchedOff';

interface PluginManifest {
    id: string;
    version?: string;
    api: string;
    entry: string;
    texts?: Record<string, string>;
}

interface LoadedPlugin {
    manifest: PluginManifest;
    baseUrl: string;
    entryUrl: string;
    texts: Record<string, string>;
}

/** Set while a plugin starts. A mark that the last page load left behind means that page froze or crashed during the start. */
interface StartMark {
    entry: string;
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
            const isValid = typeof id === 'string' && ID_PATTERN.test(id) && !RESERVED_IDS.includes(id);

            if (!isValid) console.error(`[plugins] "${id}" is not a valid plugin id`);

            return isValid;
        })
        .sort();
};

const fetchJson = async (url: string) => {
    const response = await fetch(url, { cache: 'no-cache' });

    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);

    return response.json();
};

const loadPlugin = async (id: string, deployBaseUrl: string): Promise<LoadedPlugin> => {
    const baseUrl = new URL(`plugins/${id}/`, deployBaseUrl).href;
    const manifest: PluginManifest = await fetchJson(new URL('plugin.json', baseUrl).href);

    if (manifest?.id !== id) throw new Error(`plugin.json has the id "${manifest?.id}"`);
    if (typeof manifest.entry !== 'string' || !manifest.entry) throw new Error('plugin.json has no entry file');

    const [major, minor] = String(manifest.api).split('.').map(Number);

    if (major !== API_VERSION.major || !(minor <= API_VERSION.minor))
        throw new Error(`it needs plugin API ${manifest.api}, and Volt has ${API_VERSION.major}.${API_VERSION.minor}`);

    const textsFile = manifest.texts?.en;
    const texts = textsFile ? await fetchJson(new URL(textsFile, baseUrl).href) : {};

    return { manifest, baseUrl, entryUrl: new URL(manifest.entry, baseUrl).href, texts };
};

const preloadModule = (url: string) => {
    const link = document.createElement('link');

    link.rel = 'modulepreload';
    link.href = url;
    document.head.appendChild(link);
};

const readMarks = () => GetLocalStorage<Record<string, StartMark>>(STARTING_KEY) ?? {};

const setMark = (id: string, mark: StartMark | null) => {
    const { [id]: previous, ...marks } = readMarks();

    SetLocalStorage(STARTING_KEY, mark ? { ...marks, [id]: mark } : marks);
};

/**
 * A plugin marked by the last load is a suspect and starts alone, after the others. A plugin
 * that was marked while it started alone is switched off on this device until its entry file changes.
 */
const sortBySuspicion = (plugins: LoadedPlugin[]) => {
    const marks = readMarks();
    const switchedOff = GetLocalStorage<Record<string, string>>(SWITCHED_OFF_KEY) ?? {};
    const stillOff: Record<string, string> = {};
    const trusted: LoadedPlugin[] = [];
    const suspects: LoadedPlugin[] = [];

    for (const plugin of plugins) {
        const { id, entry } = plugin.manifest;
        const mark = marks[id]?.entry === entry ? marks[id] : null;

        if (switchedOff[id] === entry || mark?.alone) {
            stillOff[id] = entry;
            console.error(`[plugins] ${id} is off on this device: the page froze or crashed twice while it started. A new version of it starts again.`);
        } else (mark ? suspects : trusted).push(plugin);
    }

    SetLocalStorage(SWITCHED_OFF_KEY, stillOff);
    SetLocalStorage(STARTING_KEY, {});

    return { trusted, suspects };
};

const timeLimit = (ms: number) => new Promise<'timeout'>((resolve) => setTimeout(() => resolve('timeout'), ms));

const afterNextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

const runPlugin = async ({ manifest, baseUrl, entryUrl, texts }: LoadedPlugin, alone: boolean) => {
    const plugin: PluginInstance = { id: manifest.id, baseUrl, texts, cleanups: [], stopped: false };
    let definition: VoltPlugin | undefined;

    const stop = (reason: string, error: unknown) => {
        if (plugin.stopped) return;

        console.error(`[plugins] ${plugin.id} stopped: ${reason}`, error);
        plugin.stopped = true;

        try {
            definition?.deactivate?.();
        } catch (deactivateError) {
            console.error(`[plugins] ${plugin.id}: deactivate() failed`, deactivateError);
        }

        plugin.cleanups
            .splice(0)
            .reverse()
            .forEach((cleanup) => cleanup());
    };

    setMark(plugin.id, { entry: manifest.entry, alone });

    try {
        const module = await Promise.race([import(/* @vite-ignore */ entryUrl), timeLimit(ENTRY_TIME_LIMIT_MS)]);

        if (module === 'timeout') throw new Error(`the entry file did not load in ${ENTRY_TIME_LIMIT_MS / 1000} seconds`);

        definition = module.default;

        if (typeof definition?.activate !== 'function') throw new Error('the entry file has no default export with activate()');

        const activation = Promise.resolve().then(() => definition.activate(createPluginApi(plugin)));

        if ((await Promise.race([activation, timeLimit(ACTIVATE_TIME_LIMIT_MS)])) === 'timeout') {
            console.warn(`[plugins] ${plugin.id}: activate() is not done after ${ACTIVATE_TIME_LIMIT_MS / 1000} seconds`);
            activation.catch((error) => stop('activate() failed', error));
        } else if (!plugin.stopped) {
            console.info(`[plugins] ${plugin.id} ${manifest.version ?? ''} started`);
        }
    } catch (error) {
        stop('it failed to start', error);
    }

    await afterNextFrame();
    setMark(plugin.id, null);
};

/** Loads the plugins named in the config. Nothing in the start of Volt waits for this. */
export const startPlugins = async (deployBaseUrl: string) => {
    if (new URLSearchParams(window.location.search).get('safe') === '1') {
        console.info('[plugins] safe mode: Volt starts without plugins');
        return;
    }

    const ids = readEnabledIds();

    if (!ids.length) return;

    const shared = shareModules(publicParts);
    const loaded = await Promise.all(
        ids.map((id) =>
            loadPlugin(id, deployBaseUrl).catch((error) => {
                console.error(`[plugins] ${id} skipped: ${error?.message ?? error}`);
                return null;
            })
        )
    );
    const plugins = loaded.filter((plugin) => plugin !== null);

    plugins.forEach((plugin) => preloadModule(plugin.entryUrl));
    await Promise.all([shared, hotelReady]);

    const { trusted, suspects } = sortBySuspicion(plugins);

    window.addEventListener('pagehide', () => SetLocalStorage(STARTING_KEY, {}));

    await Promise.all(trusted.map((plugin) => runPlugin(plugin, false)));

    for (const plugin of suspects) await runPlugin(plugin, true);
};
