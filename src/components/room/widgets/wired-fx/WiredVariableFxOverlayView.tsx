import { GetRoomEngine, GetTicker, IRoomObjectVariableFxPile, RoomEngineObjectEvent, RoomObjectCategory } from '@volt/renderer';
import { FC, useEffect, useMemo, useRef, useState } from 'react';
import { wiredVariableFxVisibleUntil } from '../../../../api';
import { useRoom, useVoltEvent, useWiredVariableFxEvents, useWiredVariableFxStore } from '../../../../hooks';
import { IWiredFxPileLayer, WiredFxPileCanvas } from './WiredFxPileCanvas';
import { IWiredFxStackItem, layoutWiredFxStack, WIRED_FX_FADE_OUT_MS, WiredFxStackEntry } from './WiredFxStackMotion';
import {
    groupWiredVariableFxStatuses,
    IWiredVariableFxDrawn,
    IWiredVariableFxPresence,
    pairWiredVariableFxStatuses,
    reconcileWiredVariableFxPresence,
    wiredVariableFxEntityKey
} from './WiredVariableFxOverlay.helpers';
import { WiredVariableFxStatusView } from './WiredVariableFxStatusView';

interface WiredVariableFxEntityViewProps {
    roomId: number;
    userEntity: boolean;
    entityId: number;
    items: IWiredVariableFxPresence[];
}

/** One pile of fx, fading and sliding like Habbo's, drawn by the room renderer just in front of its avatar or floor furni. */
const WiredVariableFxEntityView: FC<WiredVariableFxEntityViewProps> = (props) => {
    const { roomId, userEntity, entityId, items } = props;
    const elementRef = useRef<HTMLDivElement>(null);
    const motions = useRef(new Map<string, WiredFxStackEntry>());

    useEffect(() => {
        const category = userEntity ? RoomObjectCategory.UNIT : RoomObjectCategory.FLOOR;
        const pileCanvas = new WiredFxPileCanvas();
        let sent: IRoomObjectVariableFxPile | null | undefined;
        let sentTo: unknown = null;

        // Sends again when the room object is created again, and keeps trying until it exists.
        const send = (pile: IRoomObjectVariableFxPile | null) => {
            const engine = GetRoomEngine();
            const visualization = engine.getRoomObject(roomId, entityId, category)?.visualization ?? null;

            if (pile === sent && visualization === sentTo) return;

            sentTo = visualization;
            sent = engine.setRoomObjectVariableFxPile(roomId, entityId, category, pile) ? pile : undefined;
        };

        const update = () => {
            const element = elementRef.current;

            if (!element) return;

            const now = performance.now();
            const children = Array.from(element.children) as HTMLElement[];
            const sources = children.map((child) => child.querySelector('canvas'));
            const stack: IWiredFxStackItem[] = children.map((child, index) => {
                const key = child.dataset.fxKey ?? '';
                const shown = child.dataset.fxShown === '1';
                let entry = motions.current.get(key);

                if (!entry) {
                    entry = new WiredFxStackEntry();
                    motions.current.set(key, entry);
                }

                entry.fadeTo(shown, Number(child.dataset.fxSince) || now);

                return { entry, shown, width: sources[index]?.width ?? 0, height: sources[index]?.height ?? 0 };
            });
            const layers: IWiredFxPileLayer[] = [];

            layoutWiredFxStack(stack, now).forEach((placement, index) => {
                if (placement && sources[index]) layers.push({ source: sources[index], left: placement.left, top: placement.top, alpha: placement.alpha });
            });

            for (const key of motions.current.keys()) {
                if (!children.some((child) => child.dataset.fxKey === key)) motions.current.delete(key);
            }

            send(pileCanvas.compose(layers));
        };

        update();
        GetTicker().add(update);

        return () => {
            GetTicker().remove(update);
            GetRoomEngine().setRoomObjectVariableFxPile(roomId, entityId, category, null);
        };
    }, [roomId, userEntity, entityId]);

    return (
        <div ref={elementRef} data-testid="fx-entity">
            {items.map((item) => (
                <div key={item.entry.key} data-fx-key={item.entry.key} data-fx-shown={item.shown ? '1' : '0'} data-fx-since={item.since}>
                    <WiredVariableFxStatusView config={item.config} entry={item.entry} />
                </div>
            ))}
        </div>
    );
};

/** The avatars and furni the mouse is over; more than one when sprites overlap, as every object under the pointer counts. */
const useWiredVariableFxHover = (roomId: number | undefined): ReadonlySet<string> => {
    const [hovered, setHovered] = useState<ReadonlySet<string>>(() => new Set());

    useVoltEvent<RoomEngineObjectEvent>([RoomEngineObjectEvent.MOUSE_ENTER, RoomEngineObjectEvent.MOUSE_LEAVE], (event) => {
        if (event.roomId !== roomId) return;
        if (event.category !== RoomObjectCategory.UNIT && event.category !== RoomObjectCategory.FLOOR) return;

        const key = wiredVariableFxEntityKey(event.category === RoomObjectCategory.UNIT, event.objectId);
        const enter = event.type === RoomEngineObjectEvent.MOUSE_ENTER;

        setHovered((current) => {
            if (current.has(key) === enter) return current;

            const next = new Set(current);

            if (enter) next.add(key);
            else next.delete(key);

            return next;
        });
    });

    useEffect(() => setHovered(new Set()), [roomId]);

    return hovered;
};

/**
 * Draws the room's wired variable fx (health points, progress, levels, status and boss bars,
 * numbers) as piles above the avatars and furni holding the variables. The fx canvases stay off
 * screen; the room renderer draws each composed pile. What to draw comes from
 * the four fx packets through the store.
 */
export const WiredVariableFxOverlayView: FC<{}> = () => {
    useWiredVariableFxEvents();

    const { roomSession = null } = useRoom();
    const roomId = roomSession?.roomId;
    const configs = useWiredVariableFxStore((state) => state.configs);
    const statuses = useWiredVariableFxStore((state) => state.statuses);
    const hovered = useWiredVariableFxHover(roomId);
    const [tick, setTick] = useState(0);
    const [presence, setPresence] = useState(() => ({ roomId, items: new Map<string, IWiredVariableFxPresence>() }));

    useEffect(() => {
        const wallNow = Date.now();
        const now = performance.now();
        const drawn = pairWiredVariableFxStatuses(configs, statuses);
        const isShown = ({ config, entry }: IWiredVariableFxDrawn) =>
            wiredVariableFxVisibleUntil(config, entry.visibleUntil ?? 0, wallNow, hovered.has(wiredVariableFxEntityKey(entry.status.userEntity, entry.status.entityId))).visible;

        // Leaving the room drops every pile at once, without a fade.
        setPresence((previous) => ({ roomId, items: reconcileWiredVariableFxPresence(previous.roomId === roomId ? previous.items : new Map(), drawn, isShown, now) }));
    }, [configs, statuses, hovered, roomId, tick]);

    // Check again when a "show when changing" window ends or a fade out finishes.
    useEffect(() => {
        const wallNow = Date.now();
        const now = performance.now();
        let delay = Infinity;

        for (const item of presence.items.values()) {
            if (item.shown) {
                const until = wiredVariableFxVisibleUntil(item.config, item.entry.visibleUntil ?? 0, wallNow).until;

                if (until !== null && until > wallNow) delay = Math.min(delay, until - wallNow);
            } else if (item.drawn) {
                delay = Math.min(delay, item.since + WIRED_FX_FADE_OUT_MS - now);
            }
        }

        if (!Number.isFinite(delay)) return;

        const timer = window.setTimeout(() => setTick((value) => value + 1), Math.max(0, delay) + 1);

        return () => window.clearTimeout(timer);
    }, [presence]);

    const groups = useMemo(() => groupWiredVariableFxStatuses([...presence.items.values()].filter((item) => item.drawn)), [presence]);

    if (!roomSession || !groups.length) return null;

    return (
        <div className="volt-wired-fx-overlay" data-testid="fx-overlay" hidden>
            {groups.map((group) => (
                <WiredVariableFxEntityView key={group.entityKey} roomId={roomSession.roomId} userEntity={group.userEntity} entityId={group.entityId} items={group.drawn} />
            ))}
        </div>
    );
};
