import { GetConfiguration } from '@volt/renderer';
import type { VoltPlugin } from '../../packages/plugin-sdk';
import { createPluginApi, PluginInstance, pluginFileUrl } from './createPluginApi';
import { FreezeCheck, openFreezeCheck } from './freezeCheck';
import { publicParts } from './PluginViews';
import { hotelReady } from './pluginParts';
import { shareModules } from './shareModules';

const API_VERSION = { major: 1, minor: 0 };
const ID_PATTERN = /^[a-z][a-z0-9]{2,23}$/;
const RESERVED_IDS = ['core', 'volt'];
const LOAD_TIME_LIMIT_MS = 10_000;
const ACTIVATE_TIME_LIMIT_MS = 3_000;
/** A background tab draws no frames, so a start mark also goes after this time. */
const FRAME_TIME_LIMIT_MS = 1_000;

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

const fetchJson = async (url: string, signal: AbortSignal) => {
    try {
        const response = await fetch(url, { cache: 'no-cache', signal });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        return await response.json();
    } catch (error) {
        throw new Error(`${url}: ${error?.name === 'TimeoutError' ? `no answer in ${LOAD_TIME_LIMIT_MS / 1000} seconds` : error?.message}`);
    }
};

const isTextTable = (value: unknown): value is Record<string, string> =>
    typeof value === 'object' && value !== null && !Array.isArray(value) && Object.values(value).every((text) => typeof text === 'string');

const loadPlugin = async (id: string, deployBaseUrl: string): Promise<LoadedPlugin> => {
    const baseUrl = new URL(`plugins/${id}/`, deployBaseUrl).href;
    const signal = AbortSignal.timeout(LOAD_TIME_LIMIT_MS);
    const manifest: PluginManifest = await fetchJson(new URL('plugin.json', baseUrl).href, signal);

    if (manifest?.id !== id) throw new Error(`plugin.json has the id "${manifest?.id}"`);

    const entryUrl = pluginFileUrl(manifest.entry, baseUrl, 'the entry file');
    const version = /^(\d+)\.(\d+)$/.exec(String(manifest.api));

    if (!version || Number(version[1]) !== API_VERSION.major || Number(version[2]) > API_VERSION.minor)
        throw new Error(`it needs plugin API ${manifest.api}, and Volt has ${API_VERSION.major}.${API_VERSION.minor}`);

    const textsFile = manifest.texts?.en;
    const texts = textsFile === undefined ? {} : await fetchJson(pluginFileUrl(textsFile, baseUrl, 'the texts file'), signal);

    if (!isTextTable(texts)) throw new Error(`the texts file ${textsFile} must be an object of strings`);

    return { manifest, baseUrl, entryUrl, texts };
};

const preloadModule = (url: string) => {
    const link = document.createElement('link');

    link.rel = 'modulepreload';
    link.href = url;
    document.head.appendChild(link);
};

const timeLimit = (ms: number) => new Promise<'timeout'>((resolve) => setTimeout(() => resolve('timeout'), ms));

const afterNextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/** Fails after `ms`. A late result or error of `promise` is then ignored. */
const withTimeLimit = <T>(promise: Promise<T>, ms: number, message: string) =>
    new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(message)), ms);

        promise.then(resolve, reject).finally(() => clearTimeout(timer));
    });

const runPlugin = async ({ manifest, baseUrl, entryUrl, texts }: LoadedPlugin, alone: boolean, freezeCheck: FreezeCheck) => {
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

    freezeCheck.setMark(plugin.id, { entry: manifest.entry, alone });

    try {
        const module = await withTimeLimit(
            import(/* @vite-ignore */ entryUrl),
            LOAD_TIME_LIMIT_MS,
            `the entry file did not load in ${LOAD_TIME_LIMIT_MS / 1000} seconds`
        );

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

    await Promise.race([afterNextFrame(), timeLimit(FRAME_TIME_LIMIT_MS)]);
    freezeCheck.setMark(plugin.id, null);
};

/** Loads the plugins named in the config. Nothing in the start of Volt waits for this. */
export const startPlugins = async (deployBaseUrl: string) => {
    if (new URLSearchParams(window.location.search).get('safe') === '1') {
        console.info('[plugins] safe mode: Volt starts without plugins');
        return;
    }

    const ids = readEnabledIds();

    if (!ids.length) return;

    const freezeCheck = await openFreezeCheck();
    const ready = Promise.all([shareModules(publicParts), hotelReady]);
    const suspects: LoadedPlugin[] = [];

    await Promise.all(
        ids.map(async (id) => {
            const plugin = await loadPlugin(id, deployBaseUrl).catch((error) => {
                console.error(`[plugins] ${id} skipped: ${error?.message ?? error}`);
                return null;
            });

            if (!plugin) return;

            const state = freezeCheck.classify(id, plugin.manifest.entry);

            if (state === 'off') {
                console.error(`[plugins] ${id} is off on this device: the page froze or crashed twice while it started. A new version of it starts again.`);
                return;
            }

            preloadModule(plugin.entryUrl);
            await ready;

            if (state === 'suspect') suspects.push(plugin);
            else await runPlugin(plugin, false, freezeCheck);
        })
    );

    suspects.sort((a, b) => a.manifest.id.localeCompare(b.manifest.id));

    for (const plugin of suspects) await runPlugin(plugin, true, freezeCheck);
};
