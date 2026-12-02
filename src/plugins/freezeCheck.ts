const PAGE_MARKS_PREFIX = 'volt.plugins.starting.';
const PAGE_LOCK_PREFIX = 'volt.plugins.page.';
const SWITCHED_OFF_KEY = 'volt.plugins.switchedOff';

/** Set while a plugin starts. A mark that a dead page left behind means that page froze or crashed during the start. */
export interface StartMark {
    entry: string;
    alone: boolean;
}

/**
 * suspect: a page died while the plugin started, so it starts alone, after the others.
 * off: a page died while it started alone. It stays off on this device until its entry file changes.
 */
export type PluginStartState = 'trusted' | 'suspect' | 'off';

export interface FreezeCheck {
    classify(id: string, entry: string): PluginStartState;
    setMark(id: string, mark: StartMark | null): void;
}

const CHECK_OFF: FreezeCheck = { classify: () => 'trusted', setMark: () => {} };

const readJson = <T>(key: string): T | null => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? null;
    } catch {
        return null;
    }
};

const writeJson = (key: string, value: unknown) => {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        return false;
    }
};

const removeKey = (key: string) => {
    try {
        localStorage.removeItem(key);
    } catch {}
};

/** Holds a lock for the life of the page, so other tabs can tell that this page still runs. */
const holdPageLock = (name: string) =>
    new Promise<boolean>((resolve) => {
        navigator.locks
            .request(name, () => {
                resolve(true);
                return new Promise(() => {});
            })
            .catch(() => resolve(false));
    });

/** Reads the marks of pages that died during a plugin start. Marks of pages that still run are not crashes. */
const readCrashMarks = async (ownKey: string) => {
    // Keys before locks: a page writes its marks only after it holds its lock.
    const keys = Object.keys(localStorage).filter((key) => key.startsWith(PAGE_MARKS_PREFIX) && key !== ownKey);
    const { held = [] } = await navigator.locks.query();
    const livePages = new Set(held.map((lock) => lock.name));
    const deadKeys = keys.filter((key) => !livePages.has(PAGE_LOCK_PREFIX + key.slice(PAGE_MARKS_PREFIX.length)));
    const crashes = deadKeys.flatMap((key) => Object.entries(readJson<Record<string, StartMark>>(key) ?? {}).map(([id, mark]) => ({ id, ...mark })));

    return { crashes, deadKeys };
};

/** The check is off when the browser blocks local storage or Web Locks. Plugins then start without it. */
const open = async (): Promise<FreezeCheck> => {
    const pageId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
    const marksKey = PAGE_MARKS_PREFIX + pageId;
    const marks: Record<string, StartMark> = {};
    let found: Awaited<ReturnType<typeof readCrashMarks>> | undefined;

    try {
        if (navigator.locks && (await holdPageLock(PAGE_LOCK_PREFIX + pageId)) && writeJson(marksKey, marks)) found = await readCrashMarks(marksKey);
    } catch {}

    if (!found) {
        console.warn('[plugins] the freeze check is off: this browser blocks local storage or Web Locks');
        return CHECK_OFF;
    }

    const { crashes, deadKeys } = found;

    window.addEventListener('pagehide', () => removeKey(marksKey));

    return {
        classify: (id, entry) => {
            const switchedOff = readJson<Record<string, string>>(SWITCHED_OFF_KEY) ?? {};
            const pluginCrashes = crashes.filter((mark) => mark.id === id && mark.entry === entry);

            if (switchedOff[id] === entry) return 'off';

            if (pluginCrashes.some((mark) => mark.alone)) {
                writeJson(SWITCHED_OFF_KEY, { ...switchedOff, [id]: entry });
                return 'off';
            }

            if (Object.hasOwn(switchedOff, id)) {
                const { [id]: oldEntry, ...others } = switchedOff;

                writeJson(SWITCHED_OFF_KEY, others);
            }

            return pluginCrashes.length ? 'suspect' : 'trusted';
        },
        setMark: (id, mark) => {
            // The crash marks stay until this page starts a plugin, so a page that never gets that far does not lose them.
            deadKeys.splice(0).forEach(removeKey);

            if (mark) marks[id] = mark;
            else delete marks[id];

            writeJson(marksKey, marks);
        }
    };
};

let opened: Promise<FreezeCheck> | undefined;

/** One check per page: the plugins and the theme code share it. */
export const openFreezeCheck = () => (opened ??= open());
