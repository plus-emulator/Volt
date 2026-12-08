import { CreateLinkEvent, GetConfiguration } from '@volt/renderer';
import { ComponentType } from 'react';
import { localizeWithFallback } from '../api';
import { version as CONTRACT_VERSION } from '../../packages/plugin-sdk/contract/parts.json';
import type { VoltTheme, VoltThemeApi } from '../../packages/plugin-sdk';
import { isPartId, usePartReplacements } from '../shell/interfaceParts';
import { gameDataApi, readOnlyState } from './createExtensionApi';
import { getDevTarget, watchDevBuilds } from './devMode';
import { openFreezeCheck } from './freezeCheck';
import { afterNextFrame, fetchJson, folderFileUrl, isComponent, isPlainObject, isSafeMode, isValidThemeId, LOAD_TIME_LIMIT_MS, styleFileUrls, THEME_ID_RULE, versionedUrl, withTimeLimit } from './loading';
import { hotelReady } from './pluginParts';
import { addThemeProblem, clearThemeStatus, setThemeStatus, usePluginStatus } from './pluginStatus';
import { publicParts } from './publicParts';
import { offeredLooks, offerThemes, pickDarkMode, pickTheme, readDarkModeChoice, readGlassChoice, readStandardOffered, readThemeChoices, setThemeHasDarkMode, setThemeHasGlassClarity, setThemeSwitcher, STANDARD_THEME, storeThemeChoice, takeStoredChoice, useThemeChoice } from './themeChoice';
import { isThemeImageName, markThemeLook, setThemeImage, THEME_IMAGES, ThemeImageName } from './themeImages';

interface ThemeManifest {
    id: string;
    version?: string;
    contract: string;
    values?: Record<string, string>;
    /** The old name of `values`. */
    tokens?: Record<string, string>;
    images?: Record<string, unknown>;
    styles?: string[];
    entry?: string;
    darkMode?: boolean;
    glassClarity?: boolean;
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

/** True while Volt applies a theme to the drawn interface: a pick of the player, or a new build in development mode. It may then replace parts. */
let isRunTimeLoad = false;

/** Each load gets a number. A load that failed, timed out or has a newer load after it changes nothing more, also when it goes on. */
let currentLoad = 0;

/** Starts a new load. The function it gives is true once the load may change nothing more. */
const startLoad = () => {
    const load = ++currentLoad;

    return () => load !== currentLoad || (isSettled && !isRunTimeLoad);
};

/** What the theme changed on the page, in order. Volt undoes all of it when the theme fails or is too late. */
const undoSteps: (() => void)[] = [];

/** Set when the theme code gets its start mark. `themeStarted` then resolves when the mark goes. */
let isMarked = false;

const undoTheme = () => undoSteps.splice(0).reverse().forEach((undo) => undo());

/** Ends the current load, so the rest of it changes nothing. */
const dropLoad = () => {
    currentLoad++;
    undoTheme();
};

const checkContract = (contract: unknown) => {
    const [major, minor] = CONTRACT_VERSION.split('.').map(Number);
    const version = /^(\d+)\.(\d+)$/.exec(String(contract));

    if (!version || Number(version[1]) !== major || Number(version[2]) > minor)
        throw new Error(`it is made for contract ${contract}, and Volt has contract ${CONTRACT_VERSION}`);
};


/** Sets a CSS variable on the page root, where a theme value wins over the standard value of Volt. */
const setRootValue = (name: string, value: string) => {
    const { style } = document.documentElement;
    const before = style.getPropertyValue(name);
    const priority = style.getPropertyPriority(name);

    style.setProperty(name, value);
    undoSteps.push(() => (before ? style.setProperty(name, before, priority) : style.removeProperty(name)));
};

/** The values of the theme: the names of the contract and the values that plugins declare, such as `--battlepass-gold`. */
const readValues = (themeId: string, manifest: ThemeManifest) => {
    if (manifest.values !== undefined && manifest.tokens !== undefined) throw new Error('theme.json has "values" and "tokens". Keep only "values".');

    if (manifest.tokens !== undefined) console.warn(`[theme] ${themeId}: "tokens" in theme.json is deprecated. Rename it to "values".`);

    return manifest.values ?? manifest.tokens;
};

const applyValues = (values: unknown) => {
    if (values === undefined) return;

    if (!isPlainObject(values)) throw new Error('values must be an object');

    for (const [name, value] of Object.entries(values)) {
        if (!name.startsWith('--') || typeof value !== 'string') {
            console.warn(`[theme] the value "${name}" is skipped: a value is a CSS variable name with a text`);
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
    // A theme that Volt took back reports nothing more.
    undoSteps.push(() => {
        image.onerror = null;
    });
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

const createThemeApi = (themeId: string, baseUrl: string, version: string, isLate: () => boolean): VoltThemeApi => ({
    id: themeId,
    parts: {
        replace: (id, component) => {
            if (!isPartId(id)) throw new Error(`"${id}" is not the id of a part`);

            if (!isComponent(component))
                throw new TypeError(`parts.replace("${id}") needs a component`);

            if (isLate()) {
                console.error(`[theme] ${themeId}: ${id} is replaced after the interface was drawn, so Volt keeps its own part`);
                addThemeProblem(themeId, 'replace', new Error(`${id} is replaced after the interface was drawn, so Volt keeps its own part`), false);
                return;
            }

            usePartReplacements.setState((state) => ({ parts: { ...state.parts, [id]: component as ComponentType<any> } }));
            undoSteps.push(() => usePartReplacements.setState((state) => ({ parts: Object.fromEntries(Object.entries(state.parts).filter(([partId]) => partId !== id)) })));
        }
    },
    asset: (path) => versionedUrl(folderFileUrl(path, baseUrl, 'theme.asset()'), version),
    choices: { use: () => useThemeChoice(), pick: pickTheme, pickDarkMode },
    state: readOnlyState,
    gameData: gameDataApi,
    links: {
        open: (link) => {
            if (typeof link !== 'string') throw new TypeError('links.open() needs a text');

            CreateLinkEvent(link);
        }
    }
});

const runThemeCode = async (themeId: string, baseUrl: string, version: string, entry: string, isLate: () => boolean) => {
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
    // When the theme fails, the mark goes at once.
    undoSteps.push(clearMark);

    await import('./shareModules').then(({ shareModules }) => shareModules(publicParts));

    if (isLate()) return;

    const module = await import(/* @vite-ignore */ folderFileUrl(entry, baseUrl, 'the entry file'));
    const definition: VoltTheme = module.default;

    if (isLate()) return;

    if (typeof definition?.activate !== 'function') throw new Error('the entry file has no default export with activate()');

    await definition.activate(createThemeApi(themeId, baseUrl, version, isLate));

    // A freeze can also happen while the replaced parts draw for the first time, so the mark stays until then.
    if (!isLate()) hotelReady.then(afterNextFrame).then(clearMark);
};

const loadTheme = async (themeId: string, baseUrl: string, isLate: () => boolean) => {
    const startedAt = performance.now();
    const manifest: ThemeManifest = await fetchJson(new URL('theme.json', baseUrl).href, AbortSignal.timeout(LOAD_TIME_LIMIT_MS));

    if (isLate()) return;

    if (manifest?.id !== themeId) throw new Error(`theme.json has the id "${manifest?.id}"`);

    const version = typeof manifest.version === 'string' ? manifest.version : '';

    setThemeStatus(themeId, { version: version || undefined });
    checkContract(manifest.contract);

    if (manifest.darkMode === true) {
        setThemeHasDarkMode(true);
        undoSteps.push(() => setThemeHasDarkMode(false));
    }

    if (manifest.glassClarity === true) {
        setThemeHasGlassClarity(true);
        undoSteps.push(() => setThemeHasGlassClarity(false));
    }

    // Text rasters are drawn on the standard colour behind them. A theme can change that colour.
    const hasEntries = (value: unknown) => (Array.isArray(value) ? value.length > 0 : isPlainObject(value) && Object.keys(value).length > 0);

    const values = readValues(themeId, manifest);

    if (hasEntries(values) || hasEntries(manifest.images) || hasEntries(manifest.styles) || manifest.entry !== undefined) undoSteps.push(markThemeLook());

    applyValues(values);
    applyImages(themeId, manifest.images, baseUrl, version);

    const styles = addStyles(
        themeId,
        styleFileUrls(manifest.styles, baseUrl).map((url) => versionedUrl(url, version))
    );

    if (manifest.entry !== undefined) await runThemeCode(themeId, baseUrl, version, manifest.entry, isLate);

    await styles;

    if (isLate()) return;

    if (usePluginStatus.getState().theme?.state === 'loading') setThemeStatus(themeId, { state: 'running', loadMs: performance.now() - startedAt });

    console.info(`[theme] ${themeId} ${version} applied`);
};

const readThemeId = () => {
    const value = GetConfiguration().getValue<unknown>('theme.active', '');

    if (value === '' || value === null) return null;

    if (!isValidThemeId(value)) {
        const shownId = typeof value === 'string' ? value : JSON.stringify(value);
        const problem = `"${shownId}" in theme.active is not a valid theme id: ${THEME_ID_RULE}`;

        console.error(`[theme] ${problem}`);
        setThemeStatus(shownId, { state: 'failed' });
        addThemeProblem(shownId, 'config', new Error(problem));
        return null;
    }

    return value;
};

/** Where the running theme comes from. The status window shows it. */
type ThemeSource = 'development' | 'player' | 'hotel';

/** Loads run one after the other, so two quick picks never mix their parts. */
let runTimeLoads = Promise.resolve();

/**
 * Takes back the running theme and applies another one while the interface is on screen, with its code.
 * Null applies the standard look. Gives the error when the theme failed; Volt then shows the standard look.
 */
const applyAtRunTime = (themeId: string | null, baseUrl: string, source: ThemeSource) =>
    (runTimeLoads = runTimeLoads.then(async () => {
        isRunTimeLoad = true;
        dropLoad();

        try {
            if (!themeId) {
                clearThemeStatus();
                return null;
            }

            setThemeStatus(themeId, { state: 'loading', failedParts: [], source });
            await withTimeLimit(loadTheme(themeId, baseUrl, startLoad()), LOAD_TIME_LIMIT_MS, `it was not ready after ${LOAD_TIME_LIMIT_MS / 1000} seconds`);
            console.info(`[theme] ${themeId} applied while the client runs`);
            return null;
        } catch (error) {
            console.error(`[theme] ${themeId}: Volt draws its own interface, because ${error?.message ?? error}`, error);
            addThemeProblem(themeId, 'load', error);
            setThemeStatus(themeId, { state: 'failed' });
            dropLoad();
            return error;
        } finally {
            isRunTimeLoad = false;
        }
    }));

const themeFolder = (themeId: string, deployBaseUrl: string) => new URL(`themes/${themeId}/`, deployBaseUrl).href;

/** A pick in the settings. It applies at once. In safe mode it is only kept, for the next start. */
const switchTheme = async (choice: string, deployBaseUrl: string) => {
    storeThemeChoice(choice);
    useThemeChoice.setState({ current: choice, notice: null });

    if (isSafeMode()) {
        useThemeChoice.setState({ notice: localizeWithFallback('volt.theme.safe', 'Volt runs without plugins and themes now. The theme shows at the next normal start.') });
        return;
    }

    const themeId = choice === STANDARD_THEME ? null : choice;
    const error = await applyAtRunTime(themeId, themeId ? themeFolder(themeId, deployBaseUrl) : '', 'player');

    if (error && useThemeChoice.getState().current === choice)
        useThemeChoice.setState({ notice: localizeWithFallback('volt.theme.failed', 'This theme did not work, so you see the standard look. You can pick another theme.') });
};

/**
 * Applies the theme of this player: the theme of development mode, else the pick of the player when the hotel offers it, else `theme.active`,
 * else the first of `theme.choices` when the hotel does not offer the standard look.
 * Errors and a slow theme never stop Volt: it then draws its own interface.
 */
export const startTheme = async (deployBaseUrl: string) => {
    try {
        readDarkModeChoice();
        readGlassChoice();

        const configuredId = readThemeId();
        const choices = readThemeChoices();
        const standardOffered = readStandardOffered();
        const offered = offeredLooks(choices, configuredId, standardOffered);
        const stored = takeStoredChoice(offered);
        const hotelId = configuredId ?? (standardOffered ? null : (choices[0] ?? null));
        const devTarget = getDevTarget();
        const dev = devTarget && (await devTarget.then((target) => (target?.kind === 'theme' ? target : null)));
        const themeId = dev?.id ?? (stored ? (stored === STANDARD_THEME ? null : stored) : hotelId);
        const source: ThemeSource = dev ? 'development' : stored ? 'player' : 'hotel';

        offerThemes(offered, stored ?? hotelId ?? STANDARD_THEME, deployBaseUrl);
        setThemeSwitcher((choice) => void switchTheme(choice, deployBaseUrl));

        if (!themeId) return;

        if (isSafeMode()) {
            console.info('[theme] safe mode: Volt starts with the standard look');
            setThemeStatus(themeId, { state: 'safe', source });
            return;
        }

        setThemeStatus(themeId, { state: 'loading', source });

        const baseUrl = dev?.baseUrl ?? themeFolder(themeId, deployBaseUrl);

        await withTimeLimit(loadTheme(themeId, baseUrl, startLoad()), LOAD_TIME_LIMIT_MS, `it was not ready after ${LOAD_TIME_LIMIT_MS / 1000} seconds`).catch((error) => {
            console.error(`[theme] ${themeId}: Volt draws its own interface, because ${error?.message ?? error}`, error);
            addThemeProblem(themeId, 'load', error);
            setThemeStatus(themeId, { state: 'failed' });
            isSettled = true;
            dropLoad();

            if (source === 'player') useThemeChoice.setState({ notice: localizeWithFallback('volt.theme.failed', 'This theme did not work, so you see the standard look. You can pick another theme.') });
        });

        if (dev) watchDevBuilds(dev, () => applyAtRunTime(themeId, baseUrl, 'development').then(() => {}));
    } finally {
        isSettled = true;
        resolveThemeReady();

        if (!isMarked) resolveThemeStarted();
    }
};
