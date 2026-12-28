/** As many lines as the room keeps bubbles for. */
const LINES_MAX = 250;

interface ChatLine {
    /** The newest text of a plugin, kept for a bubble that does not exist yet. */
    text: string | null;
    showText: ((text: string) => void) | null;
}

const lineIds = new WeakMap<object, number>();
const lines = new Map<number, ChatLine>();
let lastLineId = 0;

/** The id of the chat line of an event. The first listener of the event that asks makes the line. */
export const getChatLineId = (event: object) => {
    const known = lineIds.get(event);

    if (known !== undefined) return known;

    const id = ++lastLineId;

    lineIds.set(event, id);
    lines.set(id, { text: null, showText: null });

    if (lines.size > LINES_MAX) lines.delete(lines.keys().next().value);

    return id;
};

/** Gives the line of an event the step that shows a new text. A text that a plugin already gave is shown at once. */
export const connectChatLine = (event: object, showText: (text: string) => void) => {
    const line = lines.get(getChatLineId(event));

    if (!line) return;

    line.showText = showText;

    if (line.text !== null) showText(line.text);
};

/** False when the line is unknown. */
export const setChatLineText = (id: number, text: string) => {
    const line = lines.get(id);

    if (!line) return false;

    line.text = text;
    line.showText?.(text);

    return true;
};

export const forgetChatLines = () => lines.clear();
