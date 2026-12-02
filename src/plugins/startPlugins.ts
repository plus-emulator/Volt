import { GetConfiguration } from '@volt/renderer';
import type { VoltPlugin } from '../../packages/plugin-sdk';
import { createPluginApi, PluginInstance } from './createPluginApi';
import { FreezeCheck, openFreezeCheck } from './freezeCheck';
import {
    afterNextFrame,
    fetchJson,
    folderFileUrl,
    ID_PATTERN,
    isSafeMode,
    LOAD_TIME_LIMIT_MS,
    RESERVED_IDS,
    styleFileUrls,
    timeLimit,
    withTimeLimit
} from './loading';
import { publicParts } from './PluginViews';
import { hotelReady } from './pluginParts';
import { shareModules } from './shareModules';

const API_VERSION = { major: 1, minor: 0 };
const ACTIVATE_TIME_LIMIT_MS = 3_000;
/** A background tab draws no frames, so a start mark also goes after this time. */
const FRAME_TIME_LIMIT_MS = 1_000;

interface PluginManifest {
    id: string;
    version?: string;
    api: string;
    entry: string;
    styles?: string[];
    texts?: Record<string, string>;
}

interface LoadedPlugin {
    manifest: PluginManifest;
    baseUrl: string;
    entryUrl: string;
    styleUrls: string[];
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

const isTextTable = (value: unknown): value is Record<string, string> =>
    typeof value === 'object' && value !== null && !Array.isArray(value) && Object.values(value).every((text) => typeof text === 'string');

const loadPlugin = async (id: string, deployBaseUrl: string): Promise<LoadedPlugin> => {
    const baseUrl = new URL(`plugins/${id}/`, deployBaseUrl).href;
    const signal = AbortSignal.timeout(LOAD_TIME_LIMIT_MS);
    const manifest: PluginManifest = await fetchJson(new URL('plugin.json', baseUrl).href, signal);

    if (manifest?.id !== id) throw new Error(`plugin.json has the id "${manifest?.id}"`);

    const entryUrl = folderFileUrl(manifest.entry, baseUrl, 'the entry file');
    const styleUrls = styleFileUrls(manifest.styles, baseUrl);
    const version = /^(\d+)\.(\d+)$/.exec(String(manifest.api));

    if (!version || Number(version[1]) !== API_VERSION.major || Number(version[2]) > API_VERSION.minor)
        throw new Error(`it needs plugin API ${manifest.api}, and Volt has ${API_VERSION.major}.${API_VERSION.minor}`);

    const textsFile = manifest.texts?.en;
    const texts = textsFile === undefined ? {} : await fetchJson(folderFileUrl(textsFile, baseUrl, 'the texts file'), signal);

    if (!isTextTable(texts)) throw new Error(`the texts file ${textsFile} must be an object of strings`);

    return { manifest, baseUrl, entryUrl, styleUrls, texts };
};

const preloadModule = (url: string) => {
    const link = document.createElement('link');

    link.rel = 'modulepreload';
    link.href = url;
    document.head.appendChild(link);
};

/** Plugin CSS goes into the `volt-plugins` layer, so it wins over Volt CSS and theme CSS wins over it. */
const addPluginStyles = (pluginId: string, urls: string[]) => {
    if (!urls.length) return () => {};

    const style = document.createElement('style');

    style.dataset.voltPlugin = pluginId;
    style.textContent = urls.map((url) => `@import ${JSON.stringify(url)} layer(volt-plugins);`).join('\n');
    document.head.appendChild(style);

    return () => style.remove();
};

const runPlugin = async ({ manifest, baseUrl, entryUrl, styleUrls, texts }: LoadedPlugin, alone: boolean, freezeCheck: FreezeCheck) => {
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
    plugin.cleanups.push(addPluginStyles(plugin.id, styleUrls));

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
    if (isSafeMode()) {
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
