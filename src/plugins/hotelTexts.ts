import { GetLocalizationManager } from '@volt/renderer';

/** New replacements and missing texts wait this long, so many small changes cause one redraw and one report. */
const BATCH_MS = 250;
const LARGEST_BATCH = 2_000;
const LONGEST_SOURCE = 4_000;
const LONGEST_REPLACEMENT = 8_000;
const HAS_LETTER = /\p{L}/u;
/** Values that the client opens, parses or uses as a command or a key. */
const LOGIC_TEXT = /^[\s\p{C}]*(?:event:|https?:\/\/|[/:])|\$\{|%\{|<!/iu;
/** A path, a file name or a code: no white space, and a slash or an underscore. */
const CODE_TEXT = /^\S*[/_]\S*$/;
const TAG = /<\/?[a-z][a-z\d]*(?:\s+[a-z][a-z-]*(?:\s*=\s*(?:"[^"<>]*"|'[^'<>]*'|[^\s"'<>=`]+))?)*\s*\/?>/gi;
/** A `<` that starts a tag, or that can start one when Volt puts more text after it. */
const OPEN_TAG = /<(?![\s\d=<-])/;
/** Two links in one text could trade their words, so that a link says something else than it does. */
const LINK_TAG = /^<a[\s>]/i;
const PLACEHOLDER = /%[\w.-]+%/g;
/** Some windows also read a backslash and a letter as a line break. */
const LINE_BREAK = /\r\n|\r|\n|\\[rn]/g;

interface MissingListener {
    pluginId: string;
    handler: (texts: string[]) => void;
    /** The texts that this handler does not need again. */
    seen: Set<string>;
    queue: string[];
}

const replacementsByPlugin = new Map<string, Map<string, string>>();
/** The replacements of all plugins. The first plugin in the order of the ids wins. */
let replacements: ReadonlyMap<string, string> = new Map();
const missingListeners: MissingListener[] = [];
const revisionListeners = new Set<() => void>();
let revision = 0;
let timer = 0;
let areTextsChanged = false;
let isSearching = false;

const splitTags = (text: string) => ({ tags: text.match(TAG) ?? [], words: text.split(TAG) });

/** False for a text that is logic and not words to read, and for a text whose tags are not safe to tell from its words. */
const canReplace = (text: string) => {
    if (text.length > LONGEST_SOURCE || !HAS_LETTER.test(text) || LOGIC_TEXT.test(text) || CODE_TEXT.test(text.trim())) return false;

    const { tags, words } = splitTags(text);

    return tags.filter((tag) => LINK_TAG.test(tag)).length < 2 && !words.some((part) => OPEN_TAG.test(part));
};

/** The text to show for a text of the hotel. Never give it a text that a player wrote, or a text that it already gave. */
export const hotelText = (text: string) => {
    if (!text) return text;

    const replacement = replacements.get(text);

    if (replacement !== undefined || isSearching) return replacement ?? text;

    for (const { seen, queue } of missingListeners) {
        if (seen.has(text)) continue;

        seen.add(text);

        if (!canReplace(text)) continue;

        queue.push(text);
        startBatch();
    }

    return text;
};

/** Runs a search over many hotel texts. A search shows none of them, so it reports none as missing. */
export const searchHotelTexts = <T>(search: () => T): T => {
    isSearching = true;

    try {
        return search();
    } finally {
        isSearching = false;
    }
};

const updateFilter = () => GetLocalizationManager().setTextFilter?.(replacements.size || missingListeners.length ? hotelText : null);

const applyChanges = () => {
    const inPluginOrder = [...replacementsByPlugin].sort(([a], [b]) => a.localeCompare(b));
    const merged = new Map(inPluginOrder.reverse().flatMap(([, own]) => [...own]));

    areTextsChanged = false;

    if (merged.size === replacements.size && [...merged].every(([source, replacement]) => replacements.get(source) === replacement)) return;

    replacements = merged;
    updateFilter();
    revision++;
    for (const listener of [...revisionListeners]) listener();
};

const runBatch = () => {
    timer = 0;

    if (areTextsChanged) applyChanges();

    for (const { handler, queue } of [...missingListeners]) {
        const texts = queue.splice(0, LARGEST_BATCH).filter((text) => !replacements.has(text));

        if (texts.length) handler(texts);
        if (queue.length) startBatch();
    }
};

const startBatch = () => {
    timer ||= window.setTimeout(runBatch, BATCH_MS);
};

const textsChanged = () => {
    areTextsChanged = true;
    startBatch();
};

const countPart = (text: string, part: string | RegExp) => text.split(part).length - 1;

const isSameList = (a: string[], b: string[]) => a.length === b.length && a.every((value, index) => value === b[index]);

/** Hotel texts are drawn as HTML with links that run client actions, so a replacement never adds, changes or moves a tag. */
const hasSameMarkup = (source: string, replacement: string) => {
    const from = splitTags(source);
    const to = splitTags(replacement);

    return (
        isSameList(from.tags, to.tags) &&
        !to.words.some((words) => OPEN_TAG.test(words)) &&
        countPart(replacement, '<') <= countPart(source, '<') &&
        countPart(replacement, LINE_BREAK) <= countPart(source, LINE_BREAK)
    );
};

const readPlaceholders = (text: string) => (text.match(PLACEHOLDER) ?? []).sort();

const isUsable = (source: string, replacement: unknown): replacement is string =>
    typeof replacement === 'string' &&
    !!replacement.trim() &&
    replacement !== source &&
    replacement.length <= LONGEST_REPLACEMENT &&
    canReplace(source) &&
    !LOGIC_TEXT.test(replacement) &&
    isSameList(readPlaceholders(source), readPlaceholders(replacement)) &&
    hasSameMarkup(source, replacement);

/** Gives how many replacements Volt took. */
export const replaceHotelTexts = (pluginId: string, entries: Record<string, unknown>) => {
    const usable = Object.entries(entries).filter((entry): entry is [string, string] => isUsable(...entry));

    if (!usable.length) return 0;

    const own = replacementsByPlugin.get(pluginId) ?? new Map<string, string>();

    for (const [source, replacement] of usable) own.set(source, replacement);

    replacementsByPlugin.set(pluginId, own);
    textsChanged();

    return usable.length;
};

/** Removes the replacements of a plugin. From now on Volt reports each missing text to this plugin again. */
export const clearHotelTexts = (pluginId: string) => {
    if (replacementsByPlugin.delete(pluginId)) textsChanged();

    for (const listener of missingListeners) {
        if (listener.pluginId !== pluginId) continue;

        listener.seen.clear();
        listener.queue.length = 0;
    }
};

/** The handler gets the missing texts that Volt looks up from now on. Gives the step that removes the handler. */
export const addMissingTextsHandler = (pluginId: string, handler: (texts: string[]) => void) => {
    const listener: MissingListener = { pluginId, handler, seen: new Set(), queue: [] };

    missingListeners.push(listener);
    updateFilter();

    return () => {
        missingListeners.splice(missingListeners.indexOf(listener), 1);
        updateFilter();
    };
};

/** A number that changes when Volt has to draw the hotel texts again. */
export const getHotelTextsRevision = () => revision;

export const subscribeHotelTexts = (listener: () => void) => {
    revisionListeners.add(listener);

    return () => {
        revisionListeners.delete(listener);
    };
};
