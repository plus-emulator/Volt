/** The rule for plugin and theme ids: the folder name, also on the server. */
export const ID_PATTERN = /^[a-z][a-z0-9]{2,23}$/;
export const RESERVED_IDS = ['core', 'volt'];
export const LOAD_TIME_LIMIT_MS = 10_000;

/** `?safe=1` starts Volt without plugins and with the standard look. */
export const isSafeMode = () => new URLSearchParams(window.location.search).get('safe') === '1';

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

export const afterNextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/** Fails after `ms`. A late result or error of `promise` is then ignored. */
export const withTimeLimit = <T>(promise: Promise<T>, ms: number, message: string) =>
    new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(message)), ms);

        promise.then(resolve, reject).finally(() => clearTimeout(timer));
    });
