import { GetConfiguration } from '@volt/renderer';
import { ComponentType } from 'react';
import { version as CONTRACT_VERSION } from '../../packages/plugin-sdk/contract/parts.json';
import type { VoltTheme, VoltThemeApi } from '../../packages/plugin-sdk';
import { isPartId, usePartReplacements } from '../shell/interfaceParts';
import { getDevTarget, watchDevBuilds } from './devMode';
import { openFreezeCheck } from './freezeCheck';
import { afterNextFrame, fetchJson, folderFileUrl, ID_RULE, isSafeMode, isValidId, LOAD_TIME_LIMIT_MS, styleFileUrls, versionedUrl, withTimeLimit } from './loading';
import { hotelReady } from './pluginParts';
import { addThemeProblem, setThemeStatus, usePluginStatus } from './pluginStatus';
import { publicParts } from './publicParts';
import { shareModules } from './shareModules';
import { isThemeImageName, markThemeLook, setThemeImage, THEME_IMAGES, ThemeImageName } from './themeImages';

interface ThemeManifest {
    id: string;
    version?: string;
    contract: string;
    tokens?: Record<string, string>;
    images?: Record<string, unknown>;
    styles?: string[];
    entry?: string;
}

let resolveThemeReady: () => void;

/** Resolves when the theme is applied, or after the time limit. Volt draws the interface after this. */
export const themeReady = new Promise<void>((resolve) => {
    resolveThemeReady = resolve;
});

let resolveThemeStarted: () => void;

/** Resolves when the start mark of the theme code is gone, or with `themeReady` when no theme code runs. Plugins start after this. */
export const themeStarted = new Promise<void>((resolve) => {
    resolveThemeStarted = resolve;
});

/** Theme code may replace parts only until the interface is drawn. A theme load that is still busy then changes nothing more. */
let isSettled = false;

/** True while development mode applies a new build of the theme. It may then replace parts of the drawn interface. */
let isDevReload = false;

const isLate = () => isSettled && !isDevReload;

/** What the theme changed on the page, in order. Volt undoes all of it when the theme fails or is too late. */
const undoSteps: (() => void)[] = [];

/** Set when the theme code gets its start mark. `themeStarted` then resolves when the mark goes. */
let isMarked = false;

const undoTheme = () => undoSteps.splice(0).reverse().forEach((undo) => undo());

const checkContract = (contract: unknown) => {
    const [major, minor] = CONTRACT_VERSION.split('.').map(Number);
    const version = /^(\d+)\.(\d+)$/.exec(String(contract));

    if (!version || Number(version[1]) !== major || Number(version[2]) > minor)
        throw new Error(`it is made for contract ${contract}, and Volt has contract ${CONTRACT_VERSION}`);
};

const isPlainObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** Sets a CSS variable on the page root, where a theme value wins over the standard value of Volt. */
const setRootValue = (name: string, value: string) => {
    const { style } = document.documentElement;
    const before = style.getPropertyValue(name);
    const priority = style.getPropertyPriority(name);

    style.setProperty(name, value);
    undoSteps.push(() => (before ? style.setProperty(name, before, priority) : style.removeProperty(name)));
};

const applyTokens = (tokens: unknown) => {
    if (tokens === undefined) return;

    if (!isPlainObject(tokens)) throw new Error('tokens must be an object');

    for (const [name, value] of Object.entries(tokens)) {
        if (!name.startsWith('--') || typeof value !== 'string') {
            console.warn(`[theme] the token "${name}" is skipped: a token is a CSS variable name with a text value`);
            continue;
        }

        setRootValue(name, value);
    }
};

const readSlice = (name: string, slice: unknown) => {
    if (slice === undefined) return undefined;

    if (!('slice' in THEME_IMAGES[name as ThemeImageName]))
        throw new Error(`the image ${name} has no border sizes, so it takes the size of the standard image`);

    if (!Array.isArray(slice) || slice.length !== 4 || !slice.every((size) => Number.isInteger(size) && size >= 0))
        throw new Error(`the border sizes of ${name} must be four whole numbers: top, right, bottom, left`);

    return slice as [number, number, number, number];
};

/** Checks that an image file loads, so a wrong path in theme.json is reported. The image still shows where it loads. */
const checkImageFile = (themeId: string, name: string, url: string) => {
    const image = new Image();

    image.onerror = () => addThemeProblem(themeId, 'file', new Error(`the image ${name} (${url}) did not load`), false);
    image.src = url;
};

const applyImages = (themeId: string, images: unknown, baseUrl: string, version: string) => {
    if (images === undefined) return;

    if (!isPlainObject(images)) throw new Error('images must be an object');

    const names: string[] = [];

    for (const [name, value] of Object.entries(images)) {
        if (!isThemeImageName(name)) {
            console.warn(`[theme] the image "${name}" is skipped: it is not a name of the image list of the contract`);
            continue;
        }

        let url: string;
        let slice: ReturnType<typeof readSlice>;

        try {
            slice = readSlice(name, isPlainObject(value) ? value.slice : undefined);
            url = versionedUrl(folderFileUrl(isPlainObject(value) ? value.file : value, baseUrl, `the file of the image ${name}`), version);
        } catch (error) {
            console.warn(`[theme] the image "${name}" is skipped: ${error.message}`);
            addThemeProblem(themeId, 'image', error, false);
            continue;
        }

        const { variable } = THEME_IMAGES[name];

        setRootValue(variable, `url("${url}")`);

        if (slice) {
            setRootValue(`${variable}-slice`, slice.join(' '));
            setRootValue(`${variable}-width`, slice.map((size) => `${size}px`).join(' '));
        }

        undoSteps.push(setThemeImage(name, { url, slice }));
        checkImageFile(themeId, name, url);
        names.push(name);
    }

    // Some parts draw an image only when the theme gives one, such as the header of a window without the Habbo frame.
    if (names.length) {
        const root = document.documentElement;

        root.dataset.voltImages = names.join(' ');
        undoSteps.push(() => delete root.dataset.voltImages);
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
                    undoSteps.push(() => link.remove());
                })
        )
    );

const createThemeApi = (themeId: string, baseUrl: string, version: string): VoltThemeApi => ({
    id: themeId,
    parts: {
        replace: (id, component) => {
            if (!isPartId(id)) throw new Error(`"${id}" is not the id of a part`);

            if (typeof component !== 'function' && (typeof component !== 'object' || component === null))
                throw new TypeError(`parts.replace("${id}") needs a component`);

            if (isLate()) {
                console.error(`[theme] ${themeId}: ${id} is replaced after the interface was drawn, so Volt keeps its own part`);
                return;
            }

            usePartReplacements.setState((state) => ({ parts: { ...state.parts, [id]: component as ComponentType<any> } }));
            undoSteps.push(() => usePartReplacements.setState((state) => ({ parts: Object.fromEntries(Object.entries(state.parts).filter(([partId]) => partId !== id)) })));
        }
    },
    asset: (path) => versionedUrl(folderFileUrl(path, baseUrl, 'theme.asset()'), version)
});

const runThemeCode = async (themeId: string, baseUrl: string, version: string, entry: string) => {
    const freezeKey = `theme:${themeId}`;
    const freezeCheck = await openFreezeCheck();

    if (isLate()) return;

    const state = freezeCheck.classify(freezeKey, entry);

    if (state === 'off') {
        const reason = 'the page froze or crashed twice while it started. A new version of it starts again.';

        console.error(`[theme] the code of ${themeId} is off on this device: ${reason}`);
        addThemeProblem(themeId, 'start', new Error(`The theme code is off on this device: ${reason}`));
        setThemeStatus(themeId, { state: 'off' });
        return;
    }

    const clearMark = () => {
        freezeCheck.setMark(freezeKey, null);
        resolveThemeStarted();
    };

    freezeCheck.setMark(freezeKey, { entry, alone: state === 'suspect' });
    isMarked = true;
    // A freeze can also happen while the replaced parts draw for the first time, so the mark stays until then. When the theme fails, it goes at once.
    undoSteps.push(clearMark);
    hotelReady.then(afterNextFrame).then(clearMark);

    await shareModules(publicParts);

    if (isLate()) return;

    const module = await import(/* @vite-ignore */ folderFileUrl(entry, baseUrl, 'the entry file'));
    const definition: VoltTheme = module.default;

    if (isLate()) return;

    if (typeof definition?.activate !== 'function') throw new Error('the entry file has no default export with activate()');

    await definition.activate(createThemeApi(themeId, baseUrl, version));
};

const loadTheme = async (themeId: string, baseUrl: string) => {
    const startedAt = performance.now();
    const manifest: ThemeManifest = await fetchJson(new URL('theme.json', baseUrl).href, AbortSignal.timeout(LOAD_TIME_LIMIT_MS));

    if (isLate()) return;

    if (manifest?.id !== themeId) throw new Error(`theme.json has the id "${manifest?.id}"`);

    const version = typeof manifest.version === 'string' ? manifest.version : '';

    setThemeStatus(themeId, { version: version || undefined });
    checkContract(manifest.contract);
    // Text rasters are drawn on the standard colour behind them. A theme can change that colour.
    if (manifest.tokens !== undefined || manifest.images !== undefined || manifest.styles !== undefined) undoSteps.push(markThemeLook());

    applyTokens(manifest.tokens);
    applyImages(themeId, manifest.images, baseUrl, version);

    const styles = addStyles(
        themeId,
        styleFileUrls(manifest.styles, baseUrl).map((url) => versionedUrl(url, version))
    );

    if (manifest.entry !== undefined) await runThemeCode(themeId, baseUrl, version, manifest.entry);

    await styles;

    if (isLate()) return;

    if (usePluginStatus.getState().theme?.state === 'loading') setThemeStatus(themeId, { state: 'running', loadMs: performance.now() - startedAt });

    console.info(`[theme] ${themeId} ${version} applied`);
};

const readThemeId = () => {
    const value = GetConfiguration().getValue<unknown>('theme.active', '');

    if (value === '' || value === null) return null;

    if (!isValidId(value)) {
        const shownId = typeof value === 'string' ? value : JSON.stringify(value);
        const problem = `"${shownId}" in theme.active is not a valid theme id: ${ID_RULE}`;

        console.error(`[theme] ${problem}`);
        setThemeStatus(shownId, { state: 'failed' });
        addThemeProblem(shownId, 'config', new Error(problem));
        return null;
    }

    return value;
};

/** Takes back the theme and applies the new build of development mode, with the theme code. */
const reloadDevTheme = async (themeId: string, baseUrl: string) => {
    isDevReload = true;
    undoTheme();
    setThemeStatus(themeId, { state: 'loading', failedParts: [] });

    try {
        await withTimeLimit(loadTheme(themeId, baseUrl), LOAD_TIME_LIMIT_MS, `it was not ready after ${LOAD_TIME_LIMIT_MS / 1000} seconds`);
        console.info(`[theme] development mode: ${themeId} applied again`);
    } catch (error) {
        console.error(`[theme] development mode: the new build of ${themeId} failed, so Volt draws its own interface`, error);
        addThemeProblem(themeId, 'load', error);
        setThemeStatus(themeId, { state: 'failed' });
        undoTheme();
    } finally {
        isDevReload = false;
    }
};

/** Applies the theme named in the config, or the theme of development mode. Errors and a slow theme never stop Volt: it then draws its own interface. */
export const startTheme = async (deployBaseUrl: string) => {
    try {
        const configuredId = readThemeId();
        const devTarget = getDevTarget();
        const dev = devTarget && (await devTarget.then((target) => (target?.kind === 'theme' ? target : null)));
        const themeId = dev?.id ?? configuredId;

        if (!themeId) return;

        if (isSafeMode()) {
            console.info('[theme] safe mode: Volt starts with the standard look');
            setThemeStatus(themeId, { state: 'safe' });
            return;
        }

        setThemeStatus(themeId, { state: 'loading' });

        const baseUrl = dev?.baseUrl ?? new URL(`themes/${themeId}/`, deployBaseUrl).href;

        await withTimeLimit(loadTheme(themeId, baseUrl), LOAD_TIME_LIMIT_MS, `it was not ready after ${LOAD_TIME_LIMIT_MS / 1000} seconds`).catch((error) => {
            console.error(`[theme] ${themeId}: Volt draws its own interface, because ${error?.message ?? error}`, error);
            addThemeProblem(themeId, 'load', error);
            setThemeStatus(themeId, { state: 'failed' });
            isSettled = true;
            undoTheme();
        });

        if (dev) watchDevBuilds(dev, () => reloadDevTheme(themeId, baseUrl));
    } finally {
        isSettled = true;
        resolveThemeReady();

        if (!isMarked) resolveThemeStarted();
    }
};
