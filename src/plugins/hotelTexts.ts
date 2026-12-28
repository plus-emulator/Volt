import { GetLocalizationManager } from '@volt/renderer';

/** New replacements and missing texts wait this long, so many small changes cause one redraw and one report. */
const BATCH_MS = 250;
const LARGEST_BATCH = 2_000;
const LONGEST_SOURCE = 4_000;
const LONGEST_REPLACEMENT = 8_000;
const HAS_LETTER = /\p{L}/u;
const TAG = /<[^>]*>/g;
const QUOTED_VALUE = /"[^"]*"|'[^']*'/g;
/** A `<` that can become a tag when Volt puts more text after it. */
const OPEN_TAG = /<(?![\s\d=-])/;

interface MissingListener {
    handler: (texts: string[]) => void;
    queue: string[];
}

const replacementsByPlugin = new Map<string, Map<string, string>>();
/** The replacements of all plugins. The first plugin in the order of the ids wins. */
let replacements: ReadonlyMap<string, string> = new Map();
let shownTexts: ReadonlySet<string> = new Set();
const reportedTexts = new Set<string>();
const missingListeners: MissingListener[] = [];
const revisionListeners = new Set<() => void>();
let revision = 0;
let timer = 0;
let areTextsChanged = false;
let isSearching = false;

/** The text to show for a text of the hotel. Never give it a text that a player wrote. */
export const hotelText = (text: string) => {
    if (!text || shownTexts.has(text)) return text;

    const replacement = replacements.get(text);

    if (replacement !== undefined) return replacement;

    if (missingListeners.length && !isSearching && !reportedTexts.has(text) && text.length <= LONGEST_SOURCE && HAS_LETTER.test(text)) {
        reportedTexts.add(text);
        for (const { queue } of missingListeners) queue.push(text);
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

const applyChanges = () => {
    const inPluginOrder = [...replacementsByPlugin].sort(([a], [b]) => a.localeCompare(b));

    areTextsChanged = false;
    replacements = new Map(inPluginOrder.reverse().flatMap(([, own]) => [...own]));
    shownTexts = new Set(replacements.values());
    GetLocalizationManager().setTextFilter(replacements.size || missingListeners.length ? hotelText : null);
    revision++;
    for (const listener of [...revisionListeners]) listener();
};

const runBatch = () => {
    timer = 0;

    if (areTextsChanged) applyChanges();

    for (const { handler, queue } of [...missingListeners]) {
        const texts = queue.splice(0, LARGEST_BATCH).filter((text) => !replacements.has(text) && !shownTexts.has(text));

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

/** The tags of a text in a fixed order, and the text after the last tag. Outside the tags, a `<` can only be in that text. */
const readMarkup = (text: string) => {
    const end = text.lastIndexOf('>') + 1;

    return { tags: (text.slice(0, end).match(TAG) ?? []).sort(), rest: text.slice(end) };
};

/** Hotel texts are drawn as HTML with links that run client actions, so a replacement never adds or changes a tag. */
const hasSameMarkup = (source: string, replacement: string) => {
    const from = readMarkup(source);
    const to = readMarkup(replacement);

    // A `>` inside a quoted value ends the tag too early here, so the rest of that value would count as text.
    if (from.tags.some((tag) => /["']/.test(tag.replace(QUOTED_VALUE, '')))) return false;

    if (from.tags.length !== to.tags.length || from.tags.some((tag, index) => tag !== to.tags[index])) return false;

    return !to.rest.includes('<') || (from.rest.includes('<') && !OPEN_TAG.test(to.rest));
};

const isUsable = (source: string, replacement: unknown): replacement is string =>
    typeof replacement === 'string' &&
    !!source.trim() &&
    !!replacement.trim() &&
    replacement !== source &&
    source.length <= LONGEST_SOURCE &&
    replacement.length <= LONGEST_REPLACEMENT &&
    hasSameMarkup(source, replacement);

/** Gives how many replacements Volt took. */
export const replaceHotelTexts = (pluginId: string, entries: Record<string, unknown>) => {
    const usable = Object.entries(entries).filter((entry): entry is [string, string] => isUsable(...entry));

    if (usable.length) {
        replacementsByPlugin.set(pluginId, new Map([...(replacementsByPlugin.get(pluginId) ?? []), ...usable]));
        textsChanged();
    }

    return usable.length;
};

export const removeHotelTexts = (pluginId: string) => {
    replacementsByPlugin.delete(pluginId);
    textsChanged();
};

/** From now on Volt reports each missing text again. */
export const forgetReportedTexts = () => {
    reportedTexts.clear();
    for (const listener of missingListeners) listener.queue.length = 0;
};

/** A new handler also gets the texts that Volt already reported to others. Gives the step that removes the handler. */
export const addMissingTextsHandler = (handler: (texts: string[]) => void) => {
    const listener: MissingListener = { handler, queue: [...reportedTexts] };

    missingListeners.push(listener);
    textsChanged();

    return () => {
        missingListeners.splice(missingListeners.indexOf(listener), 1);

        if (!missingListeners.length) reportedTexts.clear();

        textsChanged();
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
