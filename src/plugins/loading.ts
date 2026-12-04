/** The rule for plugin and theme ids: the folder name, also on the server. */
export const ID_PATTERN = /^[a-z][a-z0-9]{2,23}$/;
/** The same list as the server plugins, so one id works for both parts of a plugin. */
const RESERVED_IDS = ['plus', 'admin', 'core', 'volt', 'system'];

export const isValidId = (value: unknown): value is string => typeof value === 'string' && ID_PATTERN.test(value) && !RESERVED_IDS.includes(value);

export const ID_RULE = 'an id has 3 to 24 lower-case letters and digits, starts with a letter, and is not plus, admin, core, volt or system';

/** A theme runs only in Volt, so its id may also join words with a hyphen, such as liquid-glass. */
export const THEME_ID_PATTERN = /^(?=.{3,24}$)[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

export const isValidThemeId = (value: unknown): value is string => typeof value === 'string' && THEME_ID_PATTERN.test(value) && !RESERVED_IDS.includes(value);

export const THEME_ID_RULE =
    'a theme id has 3 to 24 lower-case letters, digits and single hyphens between words, starts with a letter, and is not plus, admin, core, volt or system';

export const LOAD_TIME_LIMIT_MS = 10_000;
/** A background tab draws no frames, so a start mark also goes after this time. */
const FRAME_TIME_LIMIT_MS = 1_000;

const SAFE_START_KEY = 'volt.plugins.safeStart';
/** A start without plugins that the player asked for counts for this long, so it survives the way back through the hotel website. */
const SAFE_START_MS = 30 * 60 * 1000;

const readSafeMode = () => {
    if (new URLSearchParams(window.location.search).get('safe') === '1') return true;

    try {
        const requestedAt = Number(localStorage.getItem(SAFE_START_KEY));

        return Number.isFinite(requestedAt) && Date.now() - requestedAt < SAFE_START_MS;
    } catch {
        return false;
    }
};

let safeMode: boolean | undefined;

/** `?safe=1`, or the button "start without plugins", starts Volt without plugins and with the standard look. */
export const isSafeMode = () => (safeMode ??= readSafeMode());

/** Loads the page again without plugins and theme. The mark stays until a start without plugins reaches the hotel. */
export const startWithoutPlugins = () => {
    try {
        localStorage.setItem(SAFE_START_KEY, String(Date.now()));
    } catch {}

    const url = new URL(window.location.href);

    url.searchParams.set('safe', '1');
    window.location.assign(url.href);
};

export const clearSafeStartMark = () => {
    try {
        localStorage.removeItem(SAFE_START_KEY);
    } catch {}
};

export const fetchJson = async (url: string, signal: AbortSignal) => {
    try {
        const response = await fetch(url, { cache: 'no-cache', signal });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        return await response.json();
    } catch (error) {
        throw new Error(`${url}: ${error?.name === 'TimeoutError' ? `no answer in ${LOAD_TIME_LIMIT_MS / 1000} seconds` : error?.message}`);
    }
};

/** An address from a manifest or from `asset()`. It must stay inside the folder of the plugin or theme, on the same origin. */
export const folderFileUrl = (path: unknown, baseUrl: string, name: string) => {
    if (typeof path !== 'string' || !path) throw new Error(`${name} is missing`);

    let url = '';

    try {
        url = new URL(path, baseUrl).href;
    } catch {}

    if (!url.startsWith(baseUrl)) throw new Error(`${name} "${path}" is outside the folder ${baseUrl}`);

    return url;
};

/** The addresses of the `styles` of a manifest. */
export const styleFileUrls = (styles: unknown, baseUrl: string) => {
    if (styles === undefined) return [];

    if (!Array.isArray(styles)) throw new Error('styles must be a list of CSS files');

    return styles.map((path) => folderFileUrl(path, baseUrl, 'the CSS file'));
};

export const timeLimit = (ms: number) => new Promise<'timeout'>((resolve) => setTimeout(() => resolve('timeout'), ms));

/** Resolves after the next drawn frame, or after the frame time limit in a tab that draws no frames. */
export const afterNextFrame = () =>
    Promise.race([new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))), timeLimit(FRAME_TIME_LIMIT_MS)]);

/** Fails after `ms`. A late result or error of `promise` is then ignored. */
export const withTimeLimit = <T>(promise: Promise<T>, ms: number, message: string) =>
    new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(message)), ms);

        promise.then(resolve, reject).finally(() => clearTimeout(timer));
    });

/** Adds the version of the manifest to a file address, so a web server that keeps files too long still sends a new version. */
export const versionedUrl = (url: string, version: string) => {
    if (!version) return url;

    const versioned = new URL(url);

    versioned.searchParams.set('v', version);

    return versioned.href;
};

/** Adds a style element for a plugin and returns the function that removes it. */
export const isPlainObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

/** A component is a function, or an object of React such as `memo(...)` or `lazy(...)`. */
export const isComponent = (value: unknown) => typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value);

export const addLayeredStyle = (pluginId: string, css: string) => {
    const style = document.createElement('style');

    style.dataset.voltPlugin = pluginId;
    style.textContent = css;
    document.head.appendChild(style);

    return () => style.remove();
};
