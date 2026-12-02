import { GetConfiguration } from '@volt/renderer';
import { ComponentType } from 'react';
import { version as CONTRACT_VERSION } from '../../packages/plugin-sdk/contract/parts.json';
import type { PartId, VoltTheme, VoltThemeApi } from '../../packages/plugin-sdk';
import { isPartId, usePartReplacements } from '../shell/interfaceParts';
import { openFreezeCheck } from './freezeCheck';
import { afterNextFrame, fetchJson, folderFileUrl, ID_PATTERN, isSafeMode, LOAD_TIME_LIMIT_MS, RESERVED_IDS, styleFileUrls, versionedUrl, withTimeLimit } from './loading';
import { hotelReady } from './pluginParts';
import { addThemeProblem, setThemeStatus, usePluginStatus } from './pluginStatus';
import { publicParts } from './publicParts';
import { shareModules } from './shareModules';

interface ThemeManifest {
    id: string;
    version?: string;
    contract: string;
    tokens?: Record<string, string>;
    styles?: string[];
    entry?: string;
}

let resolveThemeReady: () => void;

/** Resolves when the theme is applied, or after the time limit. Volt draws the interface after this. */
export const themeReady = new Promise<void>((resolve) => {
    resolveThemeReady = resolve;
});

/** Theme code may replace parts only until the interface is drawn. */
let isSettled = false;

const checkContract = (contract: unknown) => {
    const [major, minor] = CONTRACT_VERSION.split('.').map(Number);
    const version = /^(\d+)\.(\d+)$/.exec(String(contract));

    if (!version || Number(version[1]) !== major || Number(version[2]) > minor)
        throw new Error(`it is made for contract ${contract}, and Volt has contract ${CONTRACT_VERSION}`);
};

const applyTokens = (tokens: unknown) => {
    if (tokens === undefined) return;

    if (typeof tokens !== 'object' || tokens === null || Array.isArray(tokens)) throw new Error('tokens must be an object');

    for (const [name, value] of Object.entries(tokens)) {
        if (!name.startsWith('--') || typeof value !== 'string') {
            console.warn(`[theme] the token "${name}" is skipped: a token is a CSS variable name with a text value`);
            continue;
        }

        document.documentElement.style.setProperty(name, value);
    }
};

/** Theme CSS loads outside every layer, so it wins over Volt CSS and plugin CSS. */
const addStyles = (themeId: string, urls: string[]) =>
    Promise.all(
        urls.map(
            (url) =>
                new Promise<void>((resolve) => {
                    const link = document.createElement('link');

                    link.rel = 'stylesheet';
                    link.href = url;
                    link.dataset.voltTheme = themeId;
                    link.onload = () => resolve();
                    link.onerror = () => {
                        console.error(`[theme] ${themeId}: the CSS file ${url} did not load`);
                        addThemeProblem(themeId, 'file', new Error(`the CSS file ${url} did not load`), false);
                        resolve();
                    };
                    document.head.appendChild(link);
                })
        )
    );

const createThemeApi = (themeId: string, baseUrl: string, replaced: PartId[]): VoltThemeApi => ({
    id: themeId,
    parts: {
        replace: (id, component) => {
            if (!isPartId(id)) throw new Error(`"${id}" is not the id of a part`);

            if (typeof component !== 'function' && (typeof component !== 'object' || component === null))
                throw new TypeError(`parts.replace("${id}") needs a component`);

            if (isSettled) {
                console.error(`[theme] ${themeId}: ${id} is replaced after the interface was drawn, so Volt keeps its own part`);
                return;
            }

            replaced.push(id);
            usePartReplacements.setState((state) => ({ parts: { ...state.parts, [id]: component as ComponentType<any> } }));
        }
    },
    asset: (path) => folderFileUrl(path, baseUrl, 'theme.asset()')
});

const runThemeCode = async (themeId: string, baseUrl: string, entry: string) => {
    const freezeKey = `theme:${themeId}`;
    const freezeCheck = await openFreezeCheck();
    const state = freezeCheck.classify(freezeKey, entry);

    if (state === 'off') {
        const reason = 'the page froze or crashed twice while it started. A new version of it starts again.';

        console.error(`[theme] the code of ${themeId} is off on this device: ${reason}`);
        addThemeProblem(themeId, 'start', new Error(`The theme code is off on this device: ${reason}`));
        setThemeStatus(themeId, { state: 'off' });
        return;
    }

    const replaced: PartId[] = [];

    freezeCheck.setMark(freezeKey, { entry, alone: state === 'suspect' });
    // A freeze can also happen while the replaced parts draw for the first time, so the mark stays until then.
    hotelReady.then(afterNextFrame).then(() => freezeCheck.setMark(freezeKey, null));

    try {
        await shareModules(publicParts);

        const module = await import(/* @vite-ignore */ folderFileUrl(entry, baseUrl, 'the entry file'));
        const definition: VoltTheme = module.default;

        if (typeof definition?.activate !== 'function') throw new Error('the entry file has no default export with activate()');

        await definition.activate(createThemeApi(themeId, baseUrl, replaced));
    } catch (error) {
        usePartReplacements.setState((current) => ({
            parts: Object.fromEntries(Object.entries(current.parts).filter(([id]) => !replaced.includes(id as PartId)))
        }));
        throw error;
    }
};

const loadTheme = async (themeId: string, deployBaseUrl: string) => {
    const startedAt = performance.now();
    const baseUrl = new URL(`themes/${themeId}/`, deployBaseUrl).href;
    const manifest: ThemeManifest = await fetchJson(new URL('theme.json', baseUrl).href, AbortSignal.timeout(LOAD_TIME_LIMIT_MS));

    if (manifest?.id !== themeId) throw new Error(`theme.json has the id "${manifest?.id}"`);

    const version = typeof manifest.version === 'string' ? manifest.version : '';

    setThemeStatus(themeId, { version: version || undefined });
    checkContract(manifest.contract);
    applyTokens(manifest.tokens);

    const styles = addStyles(
        themeId,
        styleFileUrls(manifest.styles, baseUrl).map((url) => versionedUrl(url, version))
    );

    if (manifest.entry !== undefined) await runThemeCode(themeId, baseUrl, manifest.entry);

    await styles;

    if (usePluginStatus.getState().theme?.state === 'loading') setThemeStatus(themeId, { state: 'running', loadMs: performance.now() - startedAt });

    console.info(`[theme] ${themeId} ${version} applied`);
};

const readThemeId = () => {
    const value = GetConfiguration().getValue<unknown>('theme.active', '');

    if (value === '' || value === null) return null;

    if (typeof value !== 'string' || !ID_PATTERN.test(value) || RESERVED_IDS.includes(value)) {
        console.error(`[theme] "${value}" is not a valid theme id`);
        return null;
    }

    return value;
};

/** Applies the theme named in the config. Errors and a slow theme never stop Volt: it then draws its own interface. */
export const startTheme = async (deployBaseUrl: string) => {
    try {
        const themeId = readThemeId();

        if (!themeId) return;

        if (isSafeMode()) {
            console.info('[theme] safe mode: Volt starts with the standard look');
            setThemeStatus(themeId, { state: 'safe' });
            return;
        }

        setThemeStatus(themeId, { state: 'loading' });

        await withTimeLimit(loadTheme(themeId, deployBaseUrl), LOAD_TIME_LIMIT_MS, `it was not ready after ${LOAD_TIME_LIMIT_MS / 1000} seconds`).catch((error) => {
            console.error(`[theme] ${themeId}: Volt draws its own interface, because ${error?.message ?? error}`, error);
            addThemeProblem(themeId, 'load', error);
            setThemeStatus(themeId, { state: 'failed' });
        });
    } finally {
        isSettled = true;
        resolveThemeReady();
    }
};
