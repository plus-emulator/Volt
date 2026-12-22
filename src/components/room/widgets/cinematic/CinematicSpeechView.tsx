import {
    CompleteCinematicSpeechComposer,
    GetRoomEngine,
    GetSessionDataManager,
    RoomEngineCinematicEvent,
    RoomEngineObjectEvent,
    RoomObjectCategory,
    RoomObjectType,
    RoomObjectVariable
} from '@volt/renderer';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { GetRoomSession, LocalizeText, ProductTypeEnum, SendMessageComposer } from '../../../../api';
import { LayoutAvatarImageView, LayoutFurniIconImageView, LayoutPetImageView } from '../../../../common';
import { useVoltEvent } from '../../../../hooks';

const TRANSITION_MS = 160;
const REVEAL_MS = 30;
const HEIGHT_HISTORY_MS = 3000;
const TOP_RISE_PER_SECOND = 1.5;
const PORTRAIT_SIZE = 56;
const NEXT_HEIGHT = 28;
const TABLE_TAB = '<tab>';
const MARKUP_COLOURS = new Map([
    ['red', '#8b1919'],
    ['orange', '#9c3b00'],
    ['yellow', '#6f5b00'],
    ['green', '#008000'],
    ['cyan', '#007f7f'],
    ['blue', '#004c99'],
    ['purple', '#4c004c'],
    ['pink', '#9c145b']
]);

interface SpeechOperation {
    category: number;
    objectId: number;
    timeoutMs: number;
    reveal: boolean;
    nextDelayMs: number;
    speechId: number;
    speakerOnRight: boolean;
    text: string;
}

interface Speaker {
    name: string;
    kind: 'avatar' | 'pet' | 'furni';
    figure: string;
    typeId?: number;
    extras?: string;
}

interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

/** One speaker's card. Frame values live here and go straight to the DOM; React only renders the structure. */
interface SpeechCard {
    key: string;
    category: number;
    objectId: number;
    operation: SpeechOperation;
    pending: SpeechOperation;
    speaker: Speaker;
    html: string;
    plain: string;
    textNodes: { node: Text; text: string }[];
    nameWidth: number;
    closing: boolean;
    complete: boolean;
    completed: boolean;
    time: number;
    fade: number;
    nextReady: boolean;
    revealed: number;
    measuredFor: string;
    width: number;
    height: number;
    body: number;
    lastRect: Rect;
    lastAnchor: { x: number; y: number };
    frameKey: string;
    topSamples: { at: number; top: number }[];
    heldTop: number;
    element: HTMLDivElement;
    canvas: HTMLCanvasElement;
    text: HTMLDivElement;
    name: HTMLSpanElement;
    next: HTMLDivElement;
    portrait: HTMLDivElement;
}

const readOperation = (params: number[], text: string): SpeechOperation => ({
    category: params[0] ?? 0,
    objectId: params[1] ?? -1,
    timeoutMs: params[2] ?? 0,
    reveal: (params[3] ?? 0) !== 0,
    nextDelayMs: params[4] ?? -1,
    speechId: params[5] ?? 0,
    speakerOnRight: (params[6] ?? 0) !== 0,
    text: text ?? ''
});

const sendCompletion = (roomId: number, speechId: number, reason: number) => SendMessageComposer(new CompleteCinematicSpeechComposer(roomId, speechId, reason));

const resolveSpeaker = (roomId: number, category: number, objectId: number): Speaker => {
    if (category === RoomObjectCategory.UNIT) {
        const user = GetRoomSession()?.userDataManager?.getUserDataByIndex(objectId);

        if (!user) return null;

        return { name: user.name, kind: user.type === RoomObjectType.PET ? 'pet' : 'avatar', figure: user.figure };
    }

    const object = GetRoomEngine().getRoomObject(roomId, objectId, category);

    if (!object) return null;

    const typeId = object.model.getValue<number>(RoomObjectVariable.FURNITURE_TYPE_ID);
    const data = category === RoomObjectCategory.FLOOR ? GetSessionDataManager().getFloorItemData(typeId) : GetSessionDataManager().getWallItemData(typeId);

    return {
        name: data ? data.name : object.type,
        kind: 'furni',
        figure: '',
        typeId,
        extras: object.model.getValue<string>(RoomObjectVariable.FURNITURE_EXTRAS)
    };
};

const isMarkupToken = (token: string) => token[0] === '[' && token.endsWith(']') && (token[1] === '/' || (token.length > 2 && token.length <= 10));

const colourTag = (name: string) => `<span class="volt-cinematic-speech__colour" style="--speech-colour:${MARKUP_COLOURS.get(name)}">`;

/** The text as the card's HTML: escaped first, then the [b]/[i]/[u]/[colour] pairs, the [a] table tabs and an @colour@ prefix, all in the dark-on-light chat colours. */
const speechHtml = (text: string) => {
    const tokens =
        text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .match(/\[[^[\]]*\]?|[^[]+/g) ?? [];
    const table = tokens.some((token) => isMarkupToken(token) && token.slice(1, -1).toLowerCase() === 'a');
    const open: { tag: string; index: number }[] = [];

    tokens.forEach((token, index) => {
        if (!isMarkupToken(token)) return;

        const tag = token.slice(1, -1).toLowerCase();

        if (table && tag === 'a') {
            if (index > 0) tokens[index - 1] = tokens[index - 1].replace(/[ \t]+$/, '');
            if (index + 1 < tokens.length) tokens[index + 1] = tokens[index + 1].replace(/^[ \t]+/, '');

            tokens[index] = TABLE_TAB;
        } else if (tag[0] === '/') {
            const name = tag.slice(1);

            if (open[open.length - 1]?.tag !== name) return;

            const opener = open.pop();
            const style = name === 'b' || name === 'i' || name === 'u';

            tokens[opener.index] = style ? `<${name}>` : colourTag(name);
            tokens[index] = style ? `</${name}>` : '</span>';
        } else if (tag === 'b' || tag === 'i' || tag === 'u' || MARKUP_COLOURS.has(tag)) {
            open.push({ tag, index });
        }
    });

    let html = tokens.join('');
    const prefix = /^@([a-z]+)@ ?/.exec(html);

    if (prefix && MARKUP_COLOURS.has(prefix[1])) html = `${colourTag(prefix[1])}${html.slice(prefix[0].length)}</span>`;

    if (!table) return html;

    // A row whose last cell is empty loses its last tab.
    return html
        .replace(/\t/g, '    ')
        .replace(/\r\n?/g, '\n')
        .split('\n')
        .map((line) => {
            const cells = line.split(TABLE_TAB);
            const terminal = cells.length > 1 && !/[^ \t]/.test(cells[cells.length - 1].replace(/<[^>]*>/g, ''));

            return cells
                .map((cell, column) =>
                    column
                        ? `<span class="volt-cinematic-speech__tab" data-column="${column - 1}">${terminal && column === cells.length - 1 ? '' : '\t'}</span>${cell}`
                        : cell
                )
                .join('');
        })
        .join('\n');
};

/** Each table column is as wide as its widest cell plus a gap, so every tab ends on the same stop in all rows. */
const layoutTableTabs = (text: HTMLDivElement, fontSize: number) => {
    const tabs = [...text.querySelectorAll<HTMLElement>('[data-column]')];

    if (!tabs.length) return;

    for (const tab of tabs) tab.style.width = '0';

    const cells = tabs.map((tab, index) => tab.offsetLeft - (tab.dataset.column === '0' ? 2 : tabs[index - 1].offsetLeft));
    const columns: number[] = [];
    const gap = Math.max(1, Math.round((8 * fontSize) / 20));

    tabs.forEach((tab, index) => {
        const column = Number(tab.dataset.column);

        columns[column] = Math.max(columns[column] ?? 0, cells[index]);
    });

    tabs.forEach((tab, index) => {
        if (tab.textContent) tab.style.width = `${Math.ceil(columns[Number(tab.dataset.column)]) + gap - cells[index]}px`;
    });
};

const LEADING = 3;

/** A Flash text line: Ubuntu's ascent and descent, each cut to whole twips, plus the leading. */
const lineHeight = (fontSize: number) => (Math.floor((19087 * fontSize) / 1024) + Math.floor((3891 * fontSize) / 1024)) / 20 + LEADING;

/** Flash's default tab stops when tabStops is empty: every 2.7 font sizes, cut to whole twips. */
const tabSize = (fontSize: number) => Math.floor(fontSize * 54) / 20;

/** The paint of the card frame, from the CSS of the page, so a theme can change it. Without a radius the corners are Habbo's pixel steps. */
interface CardPaint {
    edge: string;
    paper: string;
    tab: string;
    shadow: string;
    radius: string;
}

const readPaint = (element: HTMLElement): CardPaint => {
    const style = getComputedStyle(element);
    const read = (name: string) => style.getPropertyValue(`--speech-${name}`).trim();

    return { edge: read('edge'), paper: read('paper'), tab: read('tab'), shadow: read('shadow'), radius: read('radius') };
};

const steppedRect = (context: CanvasRenderingContext2D, x: number, y: number, width: number, height: number) => {
    context.beginPath();
    context.moveTo(x + 4, y);
    context.lineTo(x + width - 4, y);
    context.lineTo(x + width - 4, y + 2);
    context.lineTo(x + width - 2, y + 2);
    context.lineTo(x + width - 2, y + 4);
    context.lineTo(x + width, y + 4);
    context.lineTo(x + width, y + height - 4);
    context.lineTo(x + width - 2, y + height - 4);
    context.lineTo(x + width - 2, y + height - 2);
    context.lineTo(x + width - 4, y + height - 2);
    context.lineTo(x + width - 4, y + height);
    context.lineTo(x + 4, y + height);
    context.lineTo(x + 4, y + height - 2);
    context.lineTo(x + 2, y + height - 2);
    context.lineTo(x + 2, y + height - 4);
    context.lineTo(x, y + height - 4);
    context.lineTo(x, y + 4);
    context.lineTo(x + 2, y + 4);
    context.lineTo(x + 2, y + 2);
    context.lineTo(x + 4, y + 2);
    context.closePath();
    context.fill();
};

const steppedTail = (context: CanvasRenderingContext2D, x: number, y: number, size: number, up: boolean) => {
    for (let step = 0; step < size; step++) context.fillRect(x - size + step, y + (up ? -step - 1 : step), (size - step) * 2, 1);
};

const intersectionArea = (a: Rect, b: Rect) => {
    const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
    const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);

    return width > 0 && height > 0 ? width * height : 0;
};

/** An avatar speaker is only its visible figure, not its whole sprite rectangle; other speakers use their bounds. */
const getSpeakerBounds = (roomId: number, card: SpeechCard, location: { x: number; y: number }): Rect => {
    const engine = GetRoomEngine();
    const visualization = engine.getRoomObject(roomId, card.objectId, card.category)?.visualization;

    if (!visualization || !location) return null;

    const bounds = (visualization as { figureBounds?: Rect }).figureBounds ?? visualization.getBoundingRectangle();
    const zoom = engine.getRoomInstanceRenderingCanvasScale(roomId, 1);
    const flipped = engine.getRoomInstanceRenderingCanvasIsFlipped(roomId, 1);
    const x = flipped ? -(bounds.x + bounds.width) : bounds.x;
    const y = flipped ? -(bounds.y + bounds.height) : bounds.y;

    return { x: location.x + x * zoom, y: location.y + y * zoom, width: bounds.width * zoom, height: bounds.height * zoom };
};

/** Above, below, left, then right of the speaker; the first spot that overlaps nothing wins, else the one that overlaps least. */
const place = (anchor: { x: number; y: number }, speaker: Rect, safe: Rect, others: Rect[], width: number, height: number): Rect => {
    const spots: Rect[] = [
        { x: anchor.x - width / 2, y: anchor.y - height - 10, width, height },
        { x: anchor.x - width / 2, y: speaker.y + speaker.height + 10, width, height },
        { x: speaker.x - width - 10, y: anchor.y - height - 10, width, height },
        { x: speaker.x + speaker.width + 10, y: anchor.y - height - 10, width, height }
    ];
    let best: Rect = null;
    let bestOverlap = Number.MAX_VALUE;

    for (const spot of spots) {
        spot.x = Math.max(safe.x, Math.min(safe.x + safe.width - width, spot.x));
        spot.y = Math.max(safe.y, Math.min(safe.y + safe.height - height, spot.y));

        let overlap = intersectionArea(spot, speaker);

        for (const other of others) overlap += intersectionArea(spot, other);

        if (overlap < bestOverlap) {
            best = spot;
            bestOverlap = overlap;
        }

        if (overlap === 0) break;
    }

    return best;
};

/** The speaker's lowest top over the last 3 seconds, rising slowly, so the card does not jump with every step. */
const holdTop = (card: SpeechCard, top: number, deltaTime: number) => {
    const now = performance.now();

    while (card.topSamples.length && now - card.topSamples[0].at >= HEIGHT_HISTORY_MS) card.topSamples.shift();
    while (card.topSamples.length && card.topSamples[card.topSamples.length - 1].top >= top) card.topSamples.pop();

    card.topSamples.push({ at: now, top });

    const lowest = card.topSamples[0].top;
    const rise = (TOP_RISE_PER_SECOND * Math.min(deltaTime, 50)) / 1000;

    card.heldTop = Number.isNaN(card.heldTop) ? lowest : Math.min(lowest, card.heldTop + rise);

    return card.heldTop;
};

const measure = (card: SpeechCard, safe: Rect) => {
    const key = `${safe.width}:${safe.height}:${card.operation.speechId}:${card.operation.text}`;

    if (card.measuredFor === key || !card.text || !card.element) return;

    card.measuredFor = key;

    const hasNext = card.operation.nextDelayMs >= 0;
    const nextHeight = hasNext ? NEXT_HEIGHT : 0;
    const onRight = card.operation.speakerOnRight;
    const text = card.text;
    let width = Math.min(420, safe.width);
    let fontSize = 20;

    const layout = () => {
        const height = lineHeight(fontSize);

        text.style.left = `${onRight ? 22 : 88}px`;
        text.style.width = `${Math.max(40, width - 110)}px`;
        text.style.fontSize = `${fontSize}px`;
        text.style.lineHeight = `${height}px`;
        text.style.tabSize = `${tabSize(fontSize)}px`;
        text.style.height = 'auto';
        text.innerHTML = card.html;
        layoutTableTabs(text, fontSize);

        // Flash's textHeight leaves out the leading under the last line.
        return Math.max(0, Math.round((text.offsetHeight - 0.5) / height) * height - LEADING);
    };

    let textHeight = layout();

    if (textHeight + 76 + nextHeight > safe.height && width < safe.width) {
        width = Math.min(560, safe.width);
        textHeight = layout();
    }

    while (textHeight + 76 + nextHeight > safe.height && fontSize > 14) {
        fontSize--;
        textHeight = layout();
    }

    const textBoxHeight = Math.ceil(textHeight) + 6;
    const body = Math.max(100, 38 + textBoxHeight + 18) + nextHeight;

    text.style.height = `${textBoxHeight}px`;
    card.textNodes = [];

    const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);

    while (walker.nextNode()) card.textNodes.push({ node: walker.currentNode as Text, text: (walker.currentNode as Text).data });

    card.plain = card.textNodes.map((value) => value.text).join('');
    card.width = width;
    card.body = body;
    card.height = body + 14;
    card.element.style.width = `${width}px`;
    card.element.style.height = `${card.height}px`;
    card.revealed = -1;
    card.frameKey = null;

    if (card.name) {
        card.name.style.width = '';
        card.nameWidth = card.name.offsetWidth - 4;
    }

    if (card.next) {
        card.next.style.width = '';

        const nextWidth = Math.max(60, card.next.offsetWidth - 4 + 12);

        card.next.style.width = `${nextWidth}px`;
        card.next.style.left = `${width - nextWidth - 22}px`;
        card.next.style.top = `${body - 36 + 2}px`;
    }

    if (card.portrait) {
        card.portrait.style.left = `${onRight ? width - PORTRAIT_SIZE - 16 : 16}px`;
        card.portrait.style.top = `${34 + Math.max(0, (body - nextHeight - 52 - PORTRAIT_SIZE) / 2)}px`;
    }
};

const draw = (card: SpeechCard, rect: Rect, anchor: { x: number; y: number }, paint: CardPaint) => {
    const { width, height, body } = card;
    const tailX = Math.round(Math.max(24, Math.min(width - 24, anchor.x - Math.round(rect.x))));
    const tailUp = anchor.y < rect.y + height / 2;
    const tabWidth = Math.min(card.nameWidth + 22, width - 26);
    const tabX = card.operation.speakerOnRight ? width - tabWidth - 12 : 12;

    if (card.name) {
        card.name.style.width = `${Math.min(tabWidth, width - 44)}px`;
        card.name.style.left = `${tabX + 10}px`;
    }

    const key = [width, height, tailX, tailUp, tabWidth, ...Object.values(paint)].join(':');

    if (card.frameKey === key || !card.canvas) return;

    card.frameKey = key;

    const canvas = card.canvas;

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    const box = (colour: string, x: number, y: number, w: number, h: number) => {
        context.fillStyle = colour;

        if (!paint.radius) return steppedRect(context, x, y, w, h);

        context.beginPath();
        context.roundRect(x, y, w, h, parseFloat(paint.radius));
        context.fill();
    };

    context.clearRect(0, 0, width, height);
    box(paint.shadow, 3, 25, width - 3, body - 22);
    box(paint.edge, 0, 22, width - 3, body - 22);
    box(paint.paper, 2, 24, width - 7, body - 26);

    const tailY = tailUp ? 24 : body - 2;

    context.fillStyle = paint.edge;
    steppedTail(context, tailX, tailY, 11, tailUp);
    context.fillStyle = paint.paper;
    steppedTail(context, tailX, tailY, 8, tailUp);
    box(paint.tab, tabX, 0, tabWidth, 28);
};

const render = (card: SpeechCard, rect: Rect, anchor: { x: number; y: number }, paint: CardPaint) => {
    const element = card.element;

    if (!element) return;

    element.style.left = `${Math.round(rect.x)}px`;
    element.style.top = `${Math.round(rect.y + (1 - card.fade) * 5)}px`;
    element.style.opacity = `${card.fade}`;
    element.style.visibility = card.fade > 0 ? 'visible' : 'hidden';
    element.style.pointerEvents = card.fade > 0 ? 'auto' : 'none';
    element.style.cursor = card.nextReady ? 'pointer' : 'default';
    draw(card, rect, anchor, paint);
};

const hide = (card: SpeechCard) => {
    if (!card.element) return;

    card.element.style.visibility = 'hidden';
    card.element.style.pointerEvents = 'none';
};

type SpeechPart = 'element' | 'canvas' | 'name' | 'portrait' | 'text' | 'next';

interface SpeechCardData {
    key: string;
    renderKey: string;
    name: string;
    kind: Speaker['kind'];
    figure: string;
    typeId: number;
    extras: string;
    onRight: boolean;
    hasNext: boolean;
    category: number;
}

const toCardData = (card: SpeechCard): SpeechCardData => ({
    key: card.key,
    renderKey: `${card.key}:${card.operation.speechId}`,
    name: card.speaker?.name ?? '',
    kind: card.speaker?.kind,
    figure: card.speaker?.figure ?? '',
    typeId: card.speaker?.typeId ?? -1,
    extras: card.speaker?.extras ?? '',
    onRight: card.operation.speakerOnRight,
    hasNext: card.operation.nextDelayMs >= 0,
    category: card.category
});

const completeCard = (roomId: number, card: SpeechCard, reason: number) => {
    if (card.completed) return;

    card.completed = true;
    sendCompletion(roomId, card.operation.speechId, reason);
};

const closeCard = (card: SpeechCard) => {
    card.pending = null;
    card.closing = true;
    card.nextReady = false;
};

const beginCard = (roomId: number, card: SpeechCard, operation: SpeechOperation) => {
    card.operation = operation;
    card.pending = null;
    card.time = 0;
    card.fade = 0;
    card.closing = false;
    card.complete = false;
    card.completed = false;
    card.nextReady = false;
    card.measuredFor = null;
    card.html = speechHtml(operation.text);
    card.plain = '';
    card.textNodes = [];
    card.speaker = resolveSpeaker(roomId, card.category, card.objectId);

    if (!card.speaker) {
        completeCard(roomId, card, 2);
        card.complete = true;
    }
};

/** Moves one card a frame on: fade, timing, reveal and place. Returns true when the card needs a new render. */
const updateCard = (roomId: number, card: SpeechCard, deltaTime: number, safe: Rect, placed: Rect[], paint: CardPaint) => {
    if (card.closing) {
        card.fade = Math.max(0, card.fade - deltaTime / TRANSITION_MS);

        if (card.fade === 0) {
            if (!card.pending) {
                card.complete = true;
                return true;
            }

            beginCard(roomId, card, card.pending);
            return true;
        }
    } else {
        card.fade = Math.min(1, card.fade + deltaTime / TRANSITION_MS);
        card.time += deltaTime;
    }

    if (!card.element) return false;

    measure(card, safe);

    const operation = card.operation;
    const length = card.plain.length;
    const revealTime = operation.reveal ? length * REVEAL_MS : 0;

    if (!card.closing && operation.timeoutMs > 0 && card.time >= TRANSITION_MS + revealTime + operation.timeoutMs) {
        completeCard(roomId, card, 1);
        closeCard(card);
    }

    card.nextReady = !card.closing && operation.nextDelayMs >= 0 && card.time >= TRANSITION_MS + revealTime + operation.nextDelayMs;

    if (card.next) card.next.style.visibility = card.nextReady ? 'inherit' : 'hidden';

    let characters = operation.reveal ? Math.min(length, Math.floor(Math.max(0, card.time - TRANSITION_MS) / REVEAL_MS)) : length;
    const lastCode = card.plain.charCodeAt(characters - 1);

    if (characters > 0 && characters < length && lastCode >= 0xd800 && lastCode <= 0xdbff) characters--;

    if (characters !== card.revealed) {
        let left = characters;

        card.revealed = characters;

        for (const { node, text } of card.textNodes) {
            node.data = text.slice(0, Math.max(0, left));
            left -= text.length;
        }
    }

    const location = GetRoomEngine().getRoomObjectScreenLocation(roomId, card.objectId, card.category, 1);
    const bounds = getSpeakerBounds(roomId, card, location);

    if ((!bounds || !location) && card.closing && card.lastRect) {
        render(card, card.lastRect, card.lastAnchor, paint);
        placed.push(card.lastRect);
        return false;
    }

    const speaker: Rect = bounds ? { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height } : null;

    if (!speaker || !location || !speaker.width || !speaker.height || !intersectionArea(speaker, safe)) {
        hide(card);
        return false;
    }

    const geometry = GetRoomEngine().getRoomInstanceGeometry(roomId, 1);
    const scale = GetRoomEngine().getRoomInstanceRenderingCanvasScale(roomId, 1) * (geometry?.scale ?? 64);
    const top = holdTop(card, (speaker.y - location.y) / scale, deltaTime);
    const anchor = { x: location.x, y: Math.max(safe.y, location.y + top * scale) };
    const rect = place(anchor, speaker, safe, placed, card.width, card.height);

    card.lastRect = rect;
    card.lastAnchor = anchor;
    render(card, rect, anchor, paint);
    placed.push(rect);

    return false;
};

const SpeechCardView: FC<{
    data: SpeechCardData;
    attach: (key: string, part: SpeechPart, element: HTMLElement) => void;
    onNext: (key: string) => void;
}> = ({ data, attach, onNext }) => {
    const direction = data.onRight ? 4 : 2;

    return (
        <div
            ref={(element) => attach(data.key, 'element', element)}
            className="volt-cinematic-speech"
            style={{ visibility: 'hidden' }}
            onClick={() => onNext(data.key)}
        >
            <canvas ref={(element) => attach(data.key, 'canvas', element)} className="volt-cinematic-speech__frame" />
            <span ref={(element) => attach(data.key, 'name', element)} className="volt-cinematic-speech__name">
                {data.name}
            </span>
            <div ref={(element) => attach(data.key, 'portrait', element)} className="volt-cinematic-speech__portrait">
                {data.kind === 'avatar' && <LayoutAvatarImageView headOnly nativeCroppedHead direction={direction} figure={data.figure} />}
                {data.kind === 'pet' && <LayoutPetImageView figure={data.figure} direction={2} size={32} shrinkAbove={56} />}
                {data.kind === 'furni' && (
                    <LayoutFurniIconImageView
                        productType={data.category === RoomObjectCategory.FLOOR ? ProductTypeEnum.FLOOR : ProductTypeEnum.WALL}
                        productClassId={data.typeId}
                        extraData={data.extras}
                    />
                )}
            </div>
            <div ref={(element) => attach(data.key, 'text', element)} className="volt-cinematic-speech__text" />
            {data.hasNext && (
                <div ref={(element) => attach(data.key, 'next', element)} className="volt-cinematic-speech__next" style={{ visibility: 'hidden' }}>
                    {LocalizeText('cinematic.speech.next')}
                </div>
            )}
        </div>
    );
};

/** Cinematic speech cards: one per speaker, placed next to the speaker inside the area between the letterbox bars. */
export const CinematicSpeechView: FC<{ roomId: number; barHeight: number }> = ({ roomId, barHeight }) => {
    const cardsRef = useRef<SpeechCard[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const barHeightRef = useRef(barHeight);
    const [cards, setCards] = useState<SpeechCardData[]>([]);
    const refresh = useCallback(() => setCards(cardsRef.current.map(toCardData)), []);

    useEffect(() => {
        barHeightRef.current = barHeight;
    }, [barHeight]);

    const attach = useCallback((key: string, part: SpeechPart, element: HTMLElement) => {
        const card = cardsRef.current.find((value) => value.key === key);

        if (!card) return;

        (card as unknown as Record<SpeechPart, HTMLElement>)[part] = element;

        if (part === 'element') card.measuredFor = null;
    }, []);

    const onNext = useCallback(
        (key: string) => {
            const card = cardsRef.current.find((value) => value.key === key);

            if (!card || card.closing || !card.nextReady) return;

            completeCard(roomId, card, 0);
            closeCard(card);
        },
        [roomId]
    );

    useVoltEvent<RoomEngineCinematicEvent>([RoomEngineCinematicEvent.SPEECH, RoomEngineCinematicEvent.SPEECH_CLOSE_ALL], (event) => {
        if (event.roomId !== roomId) return;

        const list = cardsRef.current;

        if (event.type === RoomEngineCinematicEvent.SPEECH_CLOSE_ALL) {
            for (const card of list) closeCard(card);

            return;
        }

        const isClose = event.code === 86;
        const category = event.params[0] ?? 0;
        const objectId = event.params[1] ?? -1;
        const existing = list.find((card) => card.category === category && card.objectId === objectId);

        if (existing) {
            if (isClose) {
                closeCard(existing);
            } else {
                existing.pending = readOperation(event.params, event.text);
                existing.closing = true;
                existing.nextReady = false;
            }

            return;
        }

        if (isClose) return;

        const card = {
            key: `${category}:${objectId}:${performance.now()}`,
            category,
            objectId,
            lastRect: null,
            lastAnchor: null,
            topSamples: [],
            heldTop: Number.NaN
        } as SpeechCard;

        beginCard(roomId, card, readOperation(event.params, event.text));

        if (card.complete) return;

        list.push(card);
        refresh();
    });

    useVoltEvent<RoomEngineObjectEvent>(RoomEngineObjectEvent.REMOVED, (event) => {
        if (event.roomId !== roomId) return;

        for (const card of cardsRef.current) {
            if (card.category !== event.category || card.objectId !== event.objectId) continue;

            completeCard(roomId, card, 2);

            if (card.pending) sendCompletion(roomId, card.pending.speechId, 2);

            closeCard(card);
        }
    });

    useEffect(() => {
        let frame = 0;
        let previous = performance.now();

        const update = () => {
            const now = performance.now();
            const deltaTime = Math.min(1000, now - previous);

            previous = now;

            const list = cardsRef.current;
            const bar = barHeightRef.current;
            const safe: Rect = {
                x: 12,
                y: bar + 12,
                width: Math.max(1, globalThis.innerWidth - 24),
                height: Math.max(1, globalThis.innerHeight - bar * 2 - 24)
            };
            const placed: Rect[] = [];
            const paint = containerRef.current && readPaint(containerRef.current);
            let changed = false;

            for (let index = list.length - 1; index >= 0; index--) {
                const card = list[index];

                if (updateCard(roomId, card, deltaTime, safe, placed, paint)) changed = true;
                if (card.complete) list.splice(index, 1);
            }

            if (changed) refresh();

            frame = globalThis.requestAnimationFrame(update);
        };

        frame = globalThis.requestAnimationFrame(update);

        return () => globalThis.cancelAnimationFrame(frame);
    }, [roomId, refresh]);

    if (!cards.length) return null;

    return (
        <div ref={containerRef} className="volt-cinematic-speeches">
            {cards.map((data) => (
                <SpeechCardView key={data.renderKey} data={data} attach={attach} onNext={onNext} />
            ))}
        </div>
    );
};
