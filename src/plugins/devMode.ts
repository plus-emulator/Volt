import { GetConfiguration } from '@volt/renderer';
import { fetchJson, isSafeMode, isValidId, isValidThemeId } from './loading';

/** The plugin or theme that an author serves from the own computer with `volt-plugin dev`. */
export interface DevTarget {
    kind: 'plugin' | 'theme';
    id: string;
    /** The address of the development server, ending with a slash. */
    baseUrl: string;
    build: number;
}

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];
const FIRST_ANSWER_MS = 2_000;
const POLL_MS = 1_000;

/** `plugins.dev` in ui-config.json. Only an address on the computer of the player counts, so a hotel cannot load code from elsewhere this way. */
const readDevUrl = () => {
    const value = GetConfiguration().getValue<unknown>('plugins.dev', '');

    if (value === '' || value === null || value === undefined) return null;

    let url: URL | null = null;

    try {
        url = new URL(String(value));
    } catch {}

    if (!url || !/^https?:$/.test(url.protocol) || !LOCAL_HOSTS.includes(url.hostname)) {
        console.error(`[plugins] plugins.dev must be an address on this computer, such as http://127.0.0.1:5590/, not "${String(value)}"`);
        return null;
    }

    return url.href.endsWith('/') ? url.href : `${url.href}/`;
};

const readStatus = async (baseUrl: string, ms: number) => {
    const status = await fetchJson(new URL('volt-dev.json', baseUrl).href, AbortSignal.timeout(ms));

    const isValidKindId = status?.kind === 'theme' ? isValidThemeId(status.id) : status?.kind === 'plugin' && isValidId(status.id);

    if (!isValidKindId || !Number.isInteger(status.build))
        throw new Error('volt-dev.json has no valid kind, id and build');

    return status as Omit<DevTarget, 'baseUrl'>;
};

const loadDevTarget = async (baseUrl: string): Promise<DevTarget | null> => {
    try {
        const status = await readStatus(baseUrl, FIRST_ANSWER_MS);

        console.warn(`[plugins] development mode: the ${status.kind} ${status.id} comes from ${baseUrl}`);

        return { ...status, baseUrl };
    } catch (error) {
        console.error(`[plugins] development mode: ${baseUrl} did not answer, so Volt starts without it`, error);
        return null;
    }
};

let target: Promise<DevTarget | null> | null | undefined;

/**
 * The plugin or theme of development mode. Null, at once, when `plugins.dev` is not set, which is the standard, and in safe mode.
 * The promise gives null when the development server does not answer.
 */
export const getDevTarget = () => {
    if (target !== undefined) return target;

    const baseUrl = readDevUrl();

    target = baseUrl && !isSafeMode() ? loadDevTarget(baseUrl) : null;

    return target;
};

/** Calls `onBuild` after each new build that the development server reports. */
export const watchDevBuilds = (dev: DevTarget, onBuild: () => Promise<void>) => {
    let build = dev.build;
    let isBusy = false;

    window.setInterval(async () => {
        if (isBusy) return;

        isBusy = true;

        try {
            const status = await readStatus(dev.baseUrl, POLL_MS * 3);

            if (status.kind !== dev.kind || status.id !== dev.id)
                console.warn(`[plugins] development mode: ${dev.baseUrl} now serves the ${status.kind} ${status.id}. Load the page again to use it.`);
            else if (status.build !== build) {
                build = status.build;
                await onBuild();
            }
        } catch {
            // The development server is stopped or builds. Volt keeps the last build.
        } finally {
            isBusy = false;
        }
    }, POLL_MS);
};
