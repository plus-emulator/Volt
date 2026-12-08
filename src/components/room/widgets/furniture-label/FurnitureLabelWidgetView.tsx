import { GetRoomEngine, IWiredLabelData, RoomObjectCategory, WiredLabelSaveTextComposer } from '@volt/renderer';
import { FC, MutableRefObject, PointerEvent as ReactPointerEvent, WheelEvent as ReactWheelEvent, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
    AddAnimationTickerCallback,
    DispatchWheelEvent,
    GetRoomObjectBounds,
    GetRoomObjectScreenLocation,
    SendMessageComposer,
    localizeWithFallback
} from '../../../../api';
import { canViewWiredLabel } from '../../../../api/wired/WiredLabel';
import ubuntuAtlas from '../../../../assets/images/habbo-skin/2796_habbo_skin_ubuntu_png$3e7b6c31bebfcaeb507157a302e0b5be1308799348.png';
import pointerXml from '../../../../assets/images/wired/label/bubble-pointer-down.xml?raw';
import bubbleXml from '../../../../assets/images/wired/label/bubble.xml?raw';
import scrollbarAtlas from '../../../../assets/images/wired/label/illumina-light-scrollbar-vertical.png';
import scrollbarXml from '../../../../assets/images/wired/label/illumina-light-scrollbar.xml?raw';
import { loadNativeFont } from '../../../../common/native-text/NativeFont';
import { NativeText } from '../../../../common/native-text/NativeText';
import { NativeFont } from '../../../../common/native-text/NativeTextTypes';
import { useObjectRollOutEvent, useObjectRollOverEvent, useObjectSelectedEvent, useRoom, useWiredToolsState } from '../../../../hooks';
import { useWiredLabelsEvents, useWiredLabelsStore } from '../../../../hooks/rooms/widgets/useWiredLabelsState';
import { parseNativeSkin } from '../../../mod-tools/native/NativeSkin';
import { NativeSkinView } from '../../../mod-tools/native/NativeSkinView';
import {
    LABEL_ANCHOR_GAP,
    LABEL_HOVER_BLEND,
    LABEL_INPUT_MAX_WIDTH,
    LABEL_INPUT_X,
    LABEL_INPUT_Y,
    LABEL_MAX_CHARS,
    LABEL_PLACEHOLDER_HEIGHT,
    LABEL_PLACEHOLDER_OPACITY,
    LABEL_PLACEHOLDER_WIDTH,
    LABEL_POINTER_HEIGHT,
    LABEL_POINTER_WIDTH,
    LABEL_SCROLLBAR_MIN_THUMB_HEIGHT,
    LABEL_SCROLLBAR_WIDTH,
    LABEL_SKIN_INSET,
    LABEL_TEXT_STYLE,
    getFurnitureLabelFillColor,
    measureFurnitureLabelLayout
} from './furnitureLabelLayout';

const bubbleSkin = parseNativeSkin(bubbleXml);
const pointerSkin = parseNativeSkin(pointerXml);
const scrollbarSkin = parseNativeSkin(scrollbarXml);

const LABEL_TEXT_OVERRIDES = { size: 11, color: 0xffffff } as const;
const SCROLL_WHEEL_STEP = 15;

interface FurnitureLabelScrollbarProps {
    left: number;
    top: number;
    height: number;
    visibleHeight: number;
    contentHeight: number;
    scrollTop: number;
    interactive: boolean;
    scaleRef: MutableRefObject<number>;
    onScrollTo: (nextScrollTop: number) => void;
    onWheel?: (event: ReactWheelEvent<HTMLDivElement>) => void;
}

const FurnitureLabelScrollbar: FC<FurnitureLabelScrollbarProps> = (props) =>
{
    const { left, top, height, visibleHeight, contentHeight, scrollTop, interactive, scaleRef, onScrollTo, onWheel } = props;
    const dragRef = useRef<{ pointerId: number; startY: number; startThumbTop: number } | null>(null);

    const maxScroll = Math.max(0, contentHeight - visibleHeight);
    const ratio = contentHeight > 0 ? Math.min(1, visibleHeight / contentHeight) : 1;
    const thumbHeight = Math.max(LABEL_SCROLLBAR_MIN_THUMB_HEIGHT, Math.min(height, Math.trunc(ratio * height)));
    const travel = Math.max(0, height - thumbHeight);
    const thumbTop = maxScroll > 0 && travel > 0 ? Math.round((scrollTop / maxScroll) * travel) : 0;

    const onTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) =>
    {
        if (!interactive || event.button !== 0 || maxScroll <= 0) return;

        event.preventDefault();
        event.stopPropagation();

        const rect = event.currentTarget.getBoundingClientRect();
        const scale = scaleRef.current || 1;
        const localY = (event.clientY - rect.top) / scale;
        const pageStep = Math.max(SCROLL_WHEEL_STEP, visibleHeight - SCROLL_WHEEL_STEP);

        if (localY < thumbTop) onScrollTo(Math.max(0, scrollTop - pageStep));
        else if (localY > thumbTop + thumbHeight) onScrollTo(Math.min(maxScroll, scrollTop + pageStep));
    };

    const onThumbPointerDown = (event: ReactPointerEvent<HTMLDivElement>) =>
    {
        if (!interactive || event.button !== 0 || travel <= 0 || maxScroll <= 0) return;

        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { pointerId: event.pointerId, startY: event.clientY, startThumbTop: thumbTop };
    };

    const onThumbPointerMove = (event: ReactPointerEvent<HTMLDivElement>) =>
    {
        const drag = dragRef.current;

        if (!drag || drag.pointerId !== event.pointerId || travel <= 0 || maxScroll <= 0) return;

        const scale = scaleRef.current || 1;
        const nextThumbTop = Math.max(0, Math.min(travel, drag.startThumbTop + (event.clientY - drag.startY) / scale));

        onScrollTo((nextThumbTop / travel) * maxScroll);
    };

    const onThumbPointerUp = (event: ReactPointerEvent<HTMLDivElement>) =>
    {
        const drag = dragRef.current;

        if (!drag || drag.pointerId !== event.pointerId) return;

        dragRef.current = null;
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    };

    return (
        <div
            className="volt-furni-label__scrollbar"
            style={{
                left,
                top,
                width: LABEL_SCROLLBAR_WIDTH,
                height,
                pointerEvents: interactive ? 'auto' : 'none'
            }}
            onPointerDown={onTrackPointerDown}
            onWheel={onWheel}
        >
            <NativeSkinView
                skin={scrollbarSkin}
                layout="illumina_light_scrollbar_track_vertical"
                atlas={scrollbarAtlas}
                width={LABEL_SCROLLBAR_WIDTH}
                height={height}
                className="volt-furni-label__scrollbar-track"
            />
            <div
                className="volt-furni-label__scrollbar-thumb"
                style={{ top: thumbTop, width: LABEL_SCROLLBAR_WIDTH, height: thumbHeight }}
                onPointerDown={onThumbPointerDown}
                onPointerMove={onThumbPointerMove}
                onPointerUp={onThumbPointerUp}
                onPointerCancel={onThumbPointerUp}
            >
                <NativeSkinView
                    skin={scrollbarSkin}
                    layout="illumina_light_scrollbar_lift_vertical"
                    atlas={scrollbarAtlas}
                    width={LABEL_SCROLLBAR_WIDTH}
                    height={thumbHeight}
                />
            </div>
        </div>
    );
};

export interface FurnitureLabelBubbleViewProps {
    roomId: number;
    label: IWiredLabelData;
    open: boolean;
    hovered: boolean;
    canModify: boolean;
    font: NativeFont | null;
    zIndex: number;
    onActivate: () => void;
}

export const FurnitureLabelBubbleView: FC<FurnitureLabelBubbleViewProps> = (props) =>
{
    const { roomId, label, open, hovered, canModify, font, zIndex, onActivate } = props;
    const { furnitureId, alwaysOpen } = label;

    const anchorRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [draft, setDraft] = useState<string | null>(null);
    const [focused, setFocused] = useState(false);
    const [scrollTop, setScrollTop] = useState(0);
    const [textareaScrollHeight, setTextareaScrollHeight] = useState<number | null>(null);

    const draftRef = useRef<string | null>(null);
    const submittedRef = useRef<string | null>(null);
    const confirmedRef = useRef(label.text);
    const focusedRef = useRef(false);
    const canModifyRef = useRef(canModify);
    const scaleRef = useRef(1);

    const shownText = draft !== null ? draft : label.text;
    const shown = open || alwaysOpen;
    const interactive = open || (alwaysOpen && canModify);
    const editable = interactive && canModify;
    const wantVisible = shown || hovered;
    const showPlaceholder = shown && canModify && shownText.length === 0;
    const fillColor = getFurnitureLabelFillColor(label.bubbleColor);

    const layout = useMemo(() => measureFurnitureLabelLayout(shownText, font), [shownText, font]);
    const layoutRef = useRef(layout);

    useLayoutEffect(() =>
    {
        layoutRef.current = layout;
        canModifyRef.current = canModify;
    });

    useEffect(() =>
    {
        const prevConfirmed = confirmedRef.current;
        const keepDraft =
            focusedRef.current &&
            canModify &&
            draftRef.current !== null &&
            draftRef.current !== prevConfirmed &&
            draftRef.current !== submittedRef.current;

        confirmedRef.current = label.text;
        submittedRef.current = null;

        if (!keepDraft)
        {
            draftRef.current = null;
            setDraft(null);
        }
    }, [label.text, canModify]);

    const saveIfChanged = useCallback(() =>
    {
        if (!canModifyRef.current)
        {
            draftRef.current = null;
            setDraft(null);

            return;
        }

        const current = draftRef.current;

        if (current === null || current === confirmedRef.current || current === submittedRef.current) return;

        SendMessageComposer(new WiredLabelSaveTextComposer(furnitureId, current));
        submittedRef.current = current;
    }, [furnitureId]);

    useEffect(() =>
    {
        if (!open)
        {
            saveIfChanged();
            if (focusedRef.current) textareaRef.current?.blur();
        }
        else if (textareaRef.current)
        {
            textareaRef.current.blur();
            textareaRef.current.setSelectionRange(0, 0);
        }
    }, [open, saveIfChanged]);

    useEffect(() => () => saveIfChanged(), [saveIfChanged]);

    const effectiveContentHeight = focused && textareaScrollHeight !== null ? Math.max(layout.contentHeight, textareaScrollHeight) : layout.contentHeight;
    const maxScroll = Math.max(0, effectiveContentHeight - layout.inputHeight);
    const effectiveScrollTop = layout.needsScroll ? Math.min(scrollTop, maxScroll) : 0;

    useLayoutEffect(() =>
    {
        const textarea = textareaRef.current;

        if (!textarea) return;

        if (!layout.needsScroll)
        {
            if (textarea.scrollTop !== 0) textarea.scrollTop = 0;

            return;
        }

        if (focused && Math.abs(textarea.scrollTop - effectiveScrollTop) > 1) textarea.scrollTop = effectiveScrollTop;
    }, [focused, layout.needsScroll, effectiveScrollTop, shownText, layout.inputWidth, layout.inputHeight]);

    const updatePosition = useCallback(() =>
    {
        const anchor = anchorRef.current;
        const bounds = GetRoomObjectBounds(roomId, furnitureId, RoomObjectCategory.FLOOR, 1);
        const point = GetRoomObjectScreenLocation(roomId, furnitureId, RoomObjectCategory.FLOOR, 1);
        const geometry = GetRoomEngine().getRoomInstanceGeometry(roomId, 1);
        const canvasScale = GetRoomEngine().getRoomInstanceRenderingCanvasScale(roomId, 1);

        if (!anchor || !bounds || !point || !geometry)
        {
            if (anchor) anchor.style.visibility = 'hidden';

            return;
        }

        const scale = (geometry.scale / 64) * Math.abs(canvasScale || 1);

        scaleRef.current = scale;

        const { bubbleWidth, bubbleHeight } = layoutRef.current;
        const scaledWidth = Math.ceil(bubbleWidth * scale);
        const scaledHeight = Math.ceil(bubbleHeight * scale);

        anchor.style.visibility = 'visible';
        anchor.style.left = `${Math.round(point.x - scaledWidth / 2)}px`;
        anchor.style.top = `${Math.round(bounds.top - scaledHeight - LABEL_ANCHOR_GAP * scale)}px`;
        anchor.style.transform = scale === 1 ? '' : `scale(${scale})`;
        anchor.style.imageRendering = Number.isInteger(scale) && scale >= 1 ? 'pixelated' : 'auto';
    }, [roomId, furnitureId]);

    useEffect(() =>
    {
        if (!wantVisible) return;

        updatePosition();

        return AddAnimationTickerCallback(updatePosition);
    }, [wantVisible, updatePosition]);

    useLayoutEffect(() =>
    {
        if (wantVisible) updatePosition();
    }, [wantVisible, layout.bubbleWidth, layout.bubbleHeight, updatePosition]);

    const scrollTo = useCallback(
        (nextScrollTop: number) =>
        {
            const clamped = Math.max(0, Math.min(maxScroll, nextScrollTop));

            setScrollTop(clamped);
            if (textareaRef.current) textareaRef.current.scrollTop = clamped;
        },
        [maxScroll]
    );

    const onBubbleWheel = useCallback(
        (event: ReactWheelEvent<HTMLDivElement>) =>
        {
            if (event.ctrlKey)
            {
                DispatchWheelEvent(event.nativeEvent, roomId);

                return;
            }

            if (!layout.needsScroll || maxScroll <= 0) return;

            event.preventDefault();
            event.stopPropagation();

            const delta = event.deltaMode === 1 ? event.deltaY * SCROLL_WHEEL_STEP : event.deltaY * 0.45;

            scrollTo(effectiveScrollTop + delta);
        },
        [roomId, layout.needsScroll, maxScroll, effectiveScrollTop, scrollTo]
    );

    const onChange = (value: string) =>
    {
        const limited = value.length > LABEL_MAX_CHARS ? value.slice(0, LABEL_MAX_CHARS) : value;

        draftRef.current = limited;
        setDraft(limited);
        if (textareaRef.current) setTextareaScrollHeight(textareaRef.current.scrollHeight);
    };

    const onFocus = () =>
    {
        focusedRef.current = true;
        setFocused(true);
        onActivate();
        if (textareaRef.current)
        {
            textareaRef.current.scrollTop = effectiveScrollTop;
            setTextareaScrollHeight(textareaRef.current.scrollHeight);
        }
    };

    const onBlur = () =>
    {
        focusedRef.current = false;
        setFocused(false);
        setTextareaScrollHeight(null);
        saveIfChanged();
    };

    const onTextareaScroll = () =>
    {
        if (!textareaRef.current) return;

        setScrollTop(textareaRef.current.scrollTop);
        setTextareaScrollHeight(textareaRef.current.scrollHeight);
    };

    if (!wantVisible) return null;

    const placeholderText = localizeWithFallback('widget.furniture_label.placeholder', 'Write something here...');

    return (
        <div
            ref={anchorRef}
            className="volt-furni-label"
            style={{
                visibility: 'hidden',
                width: layout.bubbleWidth,
                height: layout.bubbleHeight,
                opacity: shown ? 1 : LABEL_HOVER_BLEND,
                zIndex
            }}
            onPointerDown={interactive ? onActivate : undefined}
        >
            <NativeSkinView
                skin={bubbleSkin}
                layout="bubble"
                atlas={ubuntuAtlas}
                width={layout.bubbleWidth}
                height={layout.bubbleHeight}
                color={label.bubbleColor}
                className="volt-furni-label__skin"
            />
            <NativeSkinView
                skin={pointerSkin}
                layout="pointer_down"
                atlas={ubuntuAtlas}
                width={LABEL_POINTER_WIDTH}
                height={LABEL_POINTER_HEIGHT}
                color={label.bubbleColor}
                className="volt-furni-label__pointer"
                style={{ left: layout.pointerLeft, top: layout.pointerTop }}
            />
            {interactive && (
                <div
                    className="volt-furni-label__hit"
                    style={{
                        left: LABEL_SKIN_INSET,
                        top: LABEL_SKIN_INSET,
                        width: layout.bubbleWidth - LABEL_SKIN_INSET * 2,
                        height: layout.bubbleHeight - LABEL_SKIN_INSET * 2
                    }}
                    onWheel={onBubbleWheel}
                />
            )}
            <div
                className="volt-furni-label__input-wrap"
                style={{
                    left: LABEL_INPUT_X,
                    top: LABEL_INPUT_Y,
                    width: layout.inputWidth,
                    height: layout.inputHeight,
                    pointerEvents: interactive ? 'auto' : 'none'
                }}
                onWheel={interactive ? onBubbleWheel : undefined}
            >
                {!focused && shownText.length > 0 && (
                    <div
                        className="volt-furni-label__display"
                        style={{ transform: effectiveScrollTop ? `translateY(${-Math.round(effectiveScrollTop)}px)` : undefined }}
                        aria-hidden="true"
                    >
                        {layout.usesNativeText ? (
                            <NativeText
                                text={shownText}
                                textStyle="u_regular"
                                background={fillColor}
                                overrides={LABEL_TEXT_OVERRIDES}
                                maxWidth={layout.wordWrap ? LABEL_INPUT_MAX_WIDTH : undefined}
                                width={layout.inputWidth}
                                nativeResolution
                            />
                        ) : (
                            <div
                                className="volt-furni-label__fallback-text"
                                style={{ whiteSpace: layout.wordWrap ? 'pre-wrap' : 'pre' }}
                            >
                                {shownText}
                            </div>
                        )}
                    </div>
                )}
                {interactive && (
                    <textarea
                        ref={textareaRef}
                        className={`volt-furni-label__textarea${focused ? ' is-focused' : ''}`}
                        value={shownText}
                        readOnly={!editable}
                        maxLength={LABEL_MAX_CHARS}
                        spellCheck={false}
                        wrap={layout.wordWrap ? 'soft' : 'off'}
                        onChange={(event) => onChange(event.target.value)}
                        onFocus={onFocus}
                        onBlur={onBlur}
                        onScroll={onTextareaScroll}
                    />
                )}
            </div>
            {showPlaceholder && (
                <div
                    className="volt-furni-label__placeholder"
                    style={{
                        left: LABEL_INPUT_X,
                        top: LABEL_INPUT_Y,
                        width: LABEL_PLACEHOLDER_WIDTH,
                        height: Math.min(LABEL_PLACEHOLDER_HEIGHT, layout.bubbleHeight - LABEL_INPUT_Y - LABEL_SKIN_INSET - 2),
                        opacity: LABEL_PLACEHOLDER_OPACITY
                    }}
                    aria-hidden="true"
                >
                    <NativeText
                        text={placeholderText}
                        textStyle="u_regular"
                        background={fillColor}
                        overrides={LABEL_TEXT_OVERRIDES}
                        maxWidth={LABEL_PLACEHOLDER_WIDTH}
                        width={LABEL_PLACEHOLDER_WIDTH}
                        nativeResolution
                    />
                </div>
            )}
            {layout.needsScroll && (
                <FurnitureLabelScrollbar
                    left={layout.scrollbarLeft}
                    top={layout.scrollbarTop}
                    height={layout.scrollbarHeight}
                    visibleHeight={layout.inputHeight}
                    contentHeight={effectiveContentHeight}
                    scrollTop={effectiveScrollTop}
                    interactive={interactive}
                    scaleRef={scaleRef}
                    onScrollTo={scrollTo}
                    onWheel={interactive ? onBubbleWheel : undefined}
                />
            )}
        </div>
    );
};

const FurnitureLabelLayerView: FC<{ roomId: number }> = (props) =>
{
    const { roomId } = props;
    const labels = useWiredLabelsStore((state) => state.labels);
    const { roomSettings } = useWiredToolsState();
    const [hoveredFurniId, setHoveredFurniId] = useState(0);
    const [openFurniIds, setOpenFurniIds] = useState<Record<number, boolean>>({});
    const [zOrders, setZOrders] = useState<Record<number, number>>({});
    const [font, setFont] = useState<NativeFont | null>(null);
    const nextZRef = useRef(1);

    useEffect(() =>
    {
        let disposed = false;

        loadNativeFont(LABEL_TEXT_STYLE)
            .then((loaded) =>
            {
                if (!disposed) setFont(loaded.font);
            })
            .catch(() =>
            {});

        return () =>
        {
            disposed = true;
        };
    }, []);

    const activateLabel = useCallback((furniId: number) =>
    {
        const nextZ = nextZRef.current++;

        setZOrders((current) => (current[furniId] === nextZ ? current : { ...current, [furniId]: nextZ }));
    }, []);

    const isLabelObject = (eventRoomId: number, category: number) => eventRoomId === roomId && category === RoomObjectCategory.FLOOR;

    useObjectRollOverEvent((event) =>
    {
        if (isLabelObject(event.roomId, event.category) && labels[event.id]) setHoveredFurniId(event.id);
    });

    useObjectRollOutEvent((event) =>
    {
        if (isLabelObject(event.roomId, event.category)) setHoveredFurniId((current) => (current === event.id ? 0 : current));
    });

    useObjectSelectedEvent((event) =>
    {
        const label = labels[event.id];

        if (!isLabelObject(event.roomId, event.category) || !label || !canViewWiredLabel(label, roomSettings.canInspect)) return;

        setOpenFurniIds((current) =>
        {
            const nextOpen = !current[event.id];

            if (nextOpen) activateLabel(event.id);

            return { ...current, [event.id]: nextOpen };
        });
    });

    const visibleLabels = Object.values(labels).filter((label) => canViewWiredLabel(label, roomSettings.canInspect));

    return (
        <div className="volt-furni-label-layer" data-testid="furni-label-layer">
            {visibleLabels.map((label) => (
                <FurnitureLabelBubbleView
                    key={label.furnitureId}
                    roomId={roomId}
                    label={label}
                    open={!!openFurniIds[label.furnitureId]}
                    hovered={hoveredFurniId === label.furnitureId}
                    canModify={roomSettings.canModify}
                    font={font}
                    zIndex={zOrders[label.furnitureId] ?? 0}
                    onActivate={() => activateLabel(label.furnitureId)}
                />
            ))}
        </div>
    );
};

export const FurnitureLabelWidgetView: FC = () =>
{
    useWiredLabelsEvents();

    const { roomSession = null } = useRoom();

    if (!roomSession) return null;

    return <FurnitureLabelLayerView key={roomSession.roomId} roomId={roomSession.roomId} />;
};
