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
import { GetRoomObjectBounds, GetRoomObjectScreenLocation, GetRoomSession, LocalizeText, SendMessageComposer } from '../../../../api';
import { LayoutAvatarImageView, LayoutPetImageView, LayoutRoomObjectImageView } from '../../../../common';
import { useVoltEvent } from '../../../../hooks';

const TRANSITION_MS = 160;
const REVEAL_MS = 30;
const HEIGHT_HISTORY_MS = 3000;
const TOP_RISE_PER_SECOND = 1.5;
const INK = '#24282c';
const PAPER = '#fff8e8';
const SHADOW = 'rgba(0, 0, 0, 0.22)';
const PORTRAIT_SIZE = 56;
const NEXT_HEIGHT = 28;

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

    return { name: data?.name || object.type, kind: 'furni', figure: '' };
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
        text.style.left = `${onRight ? 22 : 88}px`;
        text.style.width = `${Math.max(40, width - 110)}px`;
        text.style.fontSize = `${fontSize}px`;
        text.style.height = 'auto';
        text.textContent = card.operation.text;

        return text.scrollHeight;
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
    card.width = width;
    card.body = body;
    card.height = body + 14;
    card.element.style.width = `${width}px`;
    card.element.style.height = `${card.height}px`;
    card.revealed = -1;
    card.frameKey = null;

    if (card.next) {
        const nextWidth = Math.max(60, card.next.scrollWidth + 12);

        card.next.style.width = `${nextWidth}px`;
        card.next.style.left = `${width - nextWidth - 22}px`;
        card.next.style.top = `${body - 36}px`;
    }

    if (card.portrait) {
        card.portrait.style.left = `${onRight ? width - PORTRAIT_SIZE - 16 : 16}px`;
        card.portrait.style.top = `${34 + Math.max(0, (body - nextHeight - 52 - PORTRAIT_SIZE) / 2)}px`;
    }
};

const draw = (card: SpeechCard, rect: Rect, anchor: { x: number; y: number }) => {
    const { width, height, body } = card;
    const tailX = Math.round(Math.max(24, Math.min(width - 24, anchor.x - Math.round(rect.x))));
    const tailUp = anchor.y < rect.y + height / 2;
    const nameWidth = card.name ? card.name.offsetWidth : 0;
    const tabWidth = Math.min(nameWidth + 22, width - 26);
    const tabX = card.operation.speakerOnRight ? width - tabWidth - 12 : 12;

    if (card.name) card.name.style.left = `${tabX + 10}px`;

    const key = `${width}:${height}:${tailX}:${tailUp}:${tabWidth}`;

    if (card.frameKey === key || !card.canvas) return;

    card.frameKey = key;

    const canvas = card.canvas;

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');

    context.clearRect(0, 0, width, height);
    context.fillStyle = SHADOW;
    steppedRect(context, 3, 25, width - 3, body - 22);
    context.fillStyle = INK;
    steppedRect(context, 0, 22, width - 3, body - 22);
    context.fillStyle = PAPER;
    steppedRect(context, 2, 24, width - 7, body - 26);

    const tailY = tailUp ? 24 : body - 2;

    context.fillStyle = INK;
    steppedTail(context, tailX, tailY, 11, tailUp);
    context.fillStyle = PAPER;
    steppedTail(context, tailX, tailY, 8, tailUp);
    context.fillStyle = INK;
    steppedRect(context, tabX, 0, tabWidth, 28);
};

const render = (card: SpeechCard, rect: Rect, anchor: { x: number; y: number }) => {
    const element = card.element;

    if (!element) return;

    element.style.left = `${Math.round(rect.x)}px`;
    element.style.top = `${Math.round(rect.y + (1 - card.fade) * 5)}px`;
    element.style.opacity = `${card.fade}`;
    element.style.visibility = card.fade > 0 ? 'visible' : 'hidden';
    element.style.pointerEvents = card.fade > 0 ? 'auto' : 'none';
    element.style.cursor = card.nextReady ? 'pointer' : 'default';
    draw(card, rect, anchor);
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
    onRight: boolean;
    hasNext: boolean;
    category: number;
    objectId: number;
}

const toCardData = (card: SpeechCard): SpeechCardData => ({
    key: card.key,
    renderKey: `${card.key}:${card.operation.speechId}`,
    name: card.speaker?.name ?? '',
    kind: card.speaker?.kind,
    figure: card.speaker?.figure ?? '',
    onRight: card.operation.speakerOnRight,
    hasNext: card.operation.nextDelayMs >= 0,
    category: card.category,
    objectId: card.objectId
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
    card.speaker = resolveSpeaker(roomId, card.category, card.objectId);

    if (!card.speaker) {
        completeCard(roomId, card, 2);
        card.complete = true;
    }
};

/** Moves one card a frame on: fade, timing, reveal and place. Returns true when the card needs a new render. */
const updateCard = (roomId: number, card: SpeechCard, deltaTime: number, safe: Rect, placed: Rect[]) => {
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
    const length = operation.text.length;
    const revealTime = operation.reveal ? length * REVEAL_MS : 0;

    if (!card.closing && operation.timeoutMs > 0 && card.time >= TRANSITION_MS + revealTime + operation.timeoutMs) {
        completeCard(roomId, card, 1);
        closeCard(card);
    }

    card.nextReady = !card.closing && operation.nextDelayMs >= 0 && card.time >= TRANSITION_MS + revealTime + operation.nextDelayMs;

    if (card.next) card.next.style.display = card.nextReady ? 'block' : 'none';

    let characters = operation.reveal ? Math.min(length, Math.floor(Math.max(0, card.time - TRANSITION_MS) / REVEAL_MS)) : length;
    const lastCode = operation.text.charCodeAt(characters - 1);

    if (characters > 0 && characters < length && lastCode >= 0xd800 && lastCode <= 0xdbff) characters--;

    if (characters !== card.revealed && card.text) {
        card.revealed = characters;
        card.text.textContent = operation.text.slice(0, characters);
    }

    const location = GetRoomObjectScreenLocation(roomId, card.objectId, card.category);
    const bounds = GetRoomObjectBounds(roomId, card.objectId, card.category);

    if ((!bounds || !location) && card.closing && card.lastRect) {
        render(card, card.lastRect, card.lastAnchor);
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
    render(card, rect, anchor);
    placed.push(rect);

    return false;
};

const SpeechCardView: FC<{
    data: SpeechCardData;
    roomId: number;
    attach: (key: string, part: SpeechPart, element: HTMLElement) => void;
    onNext: (key: string) => void;
}> = ({ data, roomId, attach, onNext }) => {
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
                {data.kind === 'pet' && <LayoutPetImageView figure={data.figure} direction={direction} />}
                {data.kind === 'furni' && <LayoutRoomObjectImageView roomId={roomId} objectId={data.objectId} category={data.category} />}
            </div>
            <div ref={(element) => attach(data.key, 'text', element)} className="volt-cinematic-speech__text" />
            {data.hasNext && (
                <div ref={(element) => attach(data.key, 'next', element)} className="volt-cinematic-speech__next" style={{ display: 'none' }}>
                    {LocalizeText('cinematic.speech.next')}
                </div>
            )}
        </div>
    );
};

/** Cinematic speech cards: one per speaker, placed next to the speaker inside the area between the letterbox bars. */
export const CinematicSpeechView: FC<{ roomId: number; barHeight: number }> = ({ roomId, barHeight }) => {
    const cardsRef = useRef<SpeechCard[]>([]);
    const barHeightRef = useRef(barHeight);
    const [cards, setCards] = useState<SpeechCardData[]>([]);
    const refresh = useCallback(() => setCards(cardsRef.current.map(toCardData)), []);

    useEffect(() => {
        barHeightRef.current = barHeight;
    }, [barHeight]);

    const attach = useCallback((key: string, part: SpeechPart, element: HTMLElement) => {
        const card = cardsRef.current.find((value) => value.key === key);

        if (card) (card as unknown as Record<SpeechPart, HTMLElement>)[part] = element;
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
            let changed = false;

            for (let index = list.length - 1; index >= 0; index--) {
                const card = list[index];

                if (updateCard(roomId, card, deltaTime, safe, placed)) changed = true;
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
        <div className="volt-cinematic-speeches">
            {cards.map((data) => (
                <SpeechCardView key={data.renderKey} data={data} roomId={roomId} attach={attach} onNext={onNext} />
            ))}
        </div>
    );
};
