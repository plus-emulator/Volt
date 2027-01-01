import { GetLocalizationManager } from '@volt/renderer';

/** New replacements and missing texts wait this long, so many small changes cause one redraw and one report. */
const BATCH_MS = 250;
const LARGEST_BATCH = 2_000;
const LONGEST_SOURCE = 4_000;
const LONGEST_REPLACEMENT = 8_000;
/** A translation is longer than its source, but not without limit: a long text pushes buttons out of view. */
const LONGER_BY = 5;
const LONGER_BY_AT_LEAST = 40;
const HAS_LETTER = /\p{L}/u;
/** Values that the client opens, parses or uses as a command or a key. */
const LOGIC_TEXT = /^[\s\p{C}]*(?:event:|https?:\/\/|[/:])|\$\{|%\{|<!/iu;
/** What a browser can read as an address: a scheme with no space after it, a host name or a network path. */
const ADDRESS_TEXT = /^(?:[a-z][a-z\d+.-]*:\S|www\.|\\\\)/i;
/** Signs at the start that show nothing. */
const UNSEEN_START = /^[\s\p{C}\p{M}]+/u;
/** A browser removes tabs and line breaks from an address, so these schemes are looked for without them. */
const SPLIT_SCHEME = /^(?:javascript|vbscript|data|event|https?|file|blob):/i;
/** The shape of the key of a hotel text: no white space, and a dot inside. */
const KEY_SHAPE = /^[^\s.]+(?:\.[^\s.]+)+$/;
/** A character reference with a number, such as `&#27;` or `&#x1b`. */
const REFERENCE = /&#x?[\da-f]+;?/gi;
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/;
/** The characters that turn the direction of the text around them. */
const DIRECTION = /[\u202a-\u202e\u2066-\u2069]/;
const TAG = /<\/?[a-z][a-z\d]*(?:\s+[a-z][a-z-]*(?:\s*=\s*(?:"[^"<>]*"|'[^'<>]*'|[^\s"'<>=`]+))?)*\s*\/?>/gi;
/** A `<` that starts a tag, or that can start one when Volt puts more text after it. */
const OPEN_TAG = /<(?![\s\d=<-])/;
/** Two links in one text could trade their words, so that a link says something else than it does. */
const LINK_TAG = /^<a[\s>]/i;
/** Two parameters can share a `%`, so each `%` that starts a name counts. */
const PLACEHOLDER = /%(?=([\w.-]+)%)/g;
/** Some windows also read a backslash and a letter, or a character reference, as a line break. */
const LINE_BREAK = /\r\n|[\r\n\v\f\u0085\u2028\u2029]|\\[rn]|&(?:#0*1[03]|#x0*[ad]|newline);?/gi;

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

/** A path, a file name or a code: no white space, and a slash or an underscore. */
const isCode = (text: string) => !/\s/.test(text) && /[/_]/.test(text);

const isLogic = (replacement: string) => {
    const seen = replacement.replace(UNSEEN_START, '');

    return LOGIC_TEXT.test(replacement) || LOGIC_TEXT.test(seen) || ADDRESS_TEXT.test(seen) || SPLIT_SCHEME.test(seen.replace(/[\t\r\n]/g, ''));
};

const splitTags = (text: string) => ({ tags: text.match(TAG) ?? [], words: text.split(TAG) });

/** False for a text that is logic and not words to read, and for a text whose tags are not safe to tell from its words. */
const canReplace = (text: string) => {
    if (text.length > LONGEST_SOURCE || !HAS_LETTER.test(text) || LOGIC_TEXT.test(text)) return false;

    const { tags, words } = splitTags(text);

    if (isCode(words.join('').trim())) return false;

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

const readReferences = (text: string) => (text.match(REFERENCE) ?? []).map((reference) => reference.toLowerCase());

/** Every value of the part is in the whole, at most as often as there. */
const isPartOf = (part: string[], whole: string[]) => {
    const left = [...whole];

    return part.every((value) => {
        const index = left.indexOf(value);

        if (index < 0) return false;

        left.splice(index, 1);

        return true;
    });
};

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

const readPlaceholders = (text: string) => Array.from(text.matchAll(PLACEHOLDER), ([, name]) => name).sort();

const isUsable = (source: string, replacement: unknown): replacement is string =>
    typeof replacement === 'string' &&
    !!replacement.trim() &&
    replacement !== source &&
    replacement.length <= Math.min(LONGEST_REPLACEMENT, source.length * LONGER_BY + LONGER_BY_AT_LEAST) &&
    canReplace(source) &&
    !isLogic(replacement) &&
    countPart(replacement, '{') <= countPart(source, '{') &&
    countPart(replacement, '&#') <= countPart(source, '&#') &&
    isPartOf(readReferences(replacement), readReferences(source)) &&
    countPart(replacement, DIRECTION) <= countPart(source, DIRECTION) &&
    !CONTROL.test(replacement) &&
    !(KEY_SHAPE.test(replacement) && GetLocalizationManager().hasValue(replacement)) &&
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
    const own = replacementsByPlugin.get(pluginId);
    // Volt never drew with these replacements, so it does not draw their texts again either.
    const undrawn = [...(own?.keys() ?? [])].filter((text) => !replacements.has(text));

    if (replacementsByPlugin.delete(pluginId)) textsChanged();

    for (const listener of missingListeners) {
        if (listener.pluginId !== pluginId) continue;

        listener.seen = new Set([...listener.queue, ...undrawn]);
        listener.queue = [...listener.seen];

        if (listener.queue.length) startBatch();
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
