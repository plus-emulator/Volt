import {
    CSSProperties,
    FC,
    Key,
    MouseEvent as ReactMouseEvent,
    ReactNode,
    TouchEvent as ReactTouchEvent,
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState
} from 'react';
import { createPortal } from 'react-dom';
import { GetLocalStorage, SetLocalStorage, WindowSaveOptions } from '../../api';
import { DraggableWindowPosition } from './DraggableWindowPosition';
import { TouchPresentation, useTouchWindow } from './useTouchWindow';

const CURRENT_WINDOWS: HTMLElement[] = [];
const POS_MEMORY: Map<Key, { x: number; y: number }> = new Map();
// The window that was opened or pressed last, null after a press outside the windows.
let activeWindow: HTMLElement | null = null;
const DEACTIVATE_LISTENERS: Map<HTMLElement, () => void> = new Map();

const setActiveWindow = (element: HTMLElement | null) => {
    if (element === activeWindow) return;

    const previous = activeWindow;

    activeWindow = element;
    DEACTIVATE_LISTENERS.get(previous)?.();
};

const BOUNDS_THRESHOLD_TOP: number = 0;
const BOUNDS_THRESHOLD_LEFT: number = 0;
const DRAG_OUTSIDE_PERCENT: number = 0.8;
const DRAG_START_THRESHOLD_PX: number = 3;

export interface DraggableWindowProps {
    uniqueKey?: Key;
    handleSelector?: string;
    windowPosition?: string;
    disableDrag?: boolean;
    dragStyle?: CSSProperties;
    offsetLeft?: number;
    offsetTop?: number;
    initialPosition?: { x: number; y: number };
    constrainToViewport?: boolean;
    unconstrainedPosition?: boolean;
    onPositionChange?: (position: { x: number; y: number }) => void;
    /** How the window shows on phones and tablets. */
    touchPresentation?: TouchPresentation;
    /** Keeps the window above the other windows, also after a click on one of them. For a dialog that waits for an answer. */
    stayOnTop?: boolean;
    /** A new value brings the open window to the front. */
    activation?: unknown;
    /** Called when the window stops being the active one: another window comes to the front, or the user presses outside the windows. */
    onDeactivate?: () => void;
    /** The public name in `data-volt-window`, for theme CSS. Without it the name is `uniqueKey` without `volt-` at the start. */
    windowName?: string;
    /** The window part inside carries `data-volt-window`, not the outer box. */
    namesItsChild?: boolean;
    children?: ReactNode;
}

/** The name that theme CSS selects with `[data-volt-window="<name>"]`. */
export const publicWindowName = (windowName: string | undefined, uniqueKey: Key | null | undefined) =>
    windowName ?? (typeof uniqueKey === 'string' && uniqueKey ? uniqueKey.replace(/^volt-/, '') : undefined);

export const DraggableWindow: FC<DraggableWindowProps> = (props) => {
    const {
        uniqueKey = null,
        handleSelector = '.drag-handler',
        windowPosition = DraggableWindowPosition.CENTER,
        disableDrag = false,
        dragStyle = {},
        children = null,
        offsetLeft = 0,
        offsetTop = 0,
        initialPosition,
        constrainToViewport = false,
        unconstrainedPosition = false,
        onPositionChange,
        touchPresentation = 'auto',
        stayOnTop = false,
        activation,
        onDeactivate,
        windowName,
        namesItsChild = false
    } = props;
    const [delta, setDelta] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [isPositioned, setIsPositioned] = useState(false);
    const [dragHandler, setDragHandler] = useState<HTMLElement>(null);
    const elementRef = useRef<HTMLDivElement>(null);
    const offsetRef = useRef({ x: 0, y: 0 });
    const deltaRef = useRef({ x: 0, y: 0 });
    const dragRef = useRef<{ pointerId: number; startX: number; startY: number; active: boolean } | null>(null);
    const { layout, state: touch, onFloatDragMove, onFloatDragEnd } = useTouchWindow({ elementRef, dragHandler, presentation: touchPresentation });
    const isFloating = touch.mode === 'float';
    const isTablet = layout === 'tablet-landscape' || layout === 'tablet-portrait';
    const bringToTop = useCallback(() => {
        let zIndex = 400;
        // The windows that stay on top get their numbers last.
        for (const staysOnTop of [false, true]) {
            for (const existingWindow of CURRENT_WINDOWS) {
                if (existingWindow.hasAttribute('data-stay-on-top') !== staysOnTop) continue;
                zIndex += 1;
                existingWindow.style.zIndex = zIndex.toString();
            }
        }
    }, []);

    const moveCurrentWindow = useCallback(() => {
        setActiveWindow(elementRef.current);

        const index = CURRENT_WINDOWS.indexOf(elementRef.current);
        if (index === -1) {
            CURRENT_WINDOWS.push(elementRef.current);
        } else if (index === CURRENT_WINDOWS.length - 1) return;
        else if (index >= 0) {
            CURRENT_WINDOWS.splice(index, 1);
            CURRENT_WINDOWS.push(elementRef.current);
        }
        bringToTop();
    }, [bringToTop]);

    const onMouseDown = useCallback(
        (event: ReactMouseEvent<HTMLDivElement>) => {
            moveCurrentWindow();
        },
        [moveCurrentWindow]
    );

    const onTouchStart = useCallback(
        (event: ReactTouchEvent<HTMLDivElement>) => {
            moveCurrentWindow();
        },
        [moveCurrentWindow]
    );

    useEffect(() => {
        if (activation) moveCurrentWindow();
    }, [activation, moveCurrentWindow]);

    const onDeactivateRef = useRef(onDeactivate);

    useLayoutEffect(() => {
        onDeactivateRef.current = onDeactivate;
    });

    const listensToDeactivate = !!onDeactivate;

    useEffect(() => {
        if (!listensToDeactivate) return;

        const element = elementRef.current;
        const onPointerDown = (event: PointerEvent) => {
            if (!(event.target as Element).closest?.('.draggable-window')) setActiveWindow(null);
        };

        DEACTIVATE_LISTENERS.set(element, () => onDeactivateRef.current?.());
        document.addEventListener('pointerdown', onPointerDown, true);

        return () => {
            DEACTIVATE_LISTENERS.delete(element);
            document.removeEventListener('pointerdown', onPointerDown, true);
        };
    }, [listensToDeactivate]);

    const clampPosition = useCallback((newX: number, newY: number) => {
        if (unconstrainedPosition) return { x: newX, y: newY };
        if (!elementRef.current) return { x: newX, y: newY };

        const windowWidth = elementRef.current.offsetWidth;
        const windowHeight = elementRef.current.offsetHeight;
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        if (constrainToViewport) {
            return {
                x: Math.min(viewportWidth - windowWidth, Math.max(0, newX)),
                y: Math.min(viewportHeight - windowHeight, Math.max(0, newY))
            };
        }
        const maxOutX = windowWidth * DRAG_OUTSIDE_PERCENT;
        const maxOutY = windowHeight * DRAG_OUTSIDE_PERCENT;
        const clampedX = Math.max(-maxOutX, Math.min(newX, viewportWidth - windowWidth + maxOutX));
        const clampedY = Math.max(BOUNDS_THRESHOLD_TOP, Math.min(newY, viewportHeight - windowHeight + maxOutY));

        return { x: clampedX, y: clampedY };
    }, [constrainToViewport, unconstrainedPosition]);

    const initialX = initialPosition?.x;
    const initialY = initialPosition?.y;
    const hasInitialPosition = initialPosition !== undefined;

    useLayoutEffect(() => {
        const element = elementRef.current as HTMLElement;
        if (!element) return;

        CURRENT_WINDOWS.push(element);
        setActiveWindow(element);
        bringToTop();

        return () => {
            const index = CURRENT_WINDOWS.indexOf(element);
            if (index >= 0) CURRENT_WINDOWS.splice(index, 1);
            if (activeWindow === element) activeWindow = null;
        };
    }, [handleSelector, windowPosition, uniqueKey, disableDrag, offsetLeft, offsetTop, bringToTop]);

    useLayoutEffect(() => {
        const element = elementRef.current as HTMLElement;
        if (!element) return;

        if (!disableDrag) {
            const handle = element.querySelector(handleSelector);
            if (handle) setDragHandler(handle as HTMLElement);
        }

        const windowWidth = element.offsetWidth || 340;
        const windowHeight = element.offsetHeight || 462;
        let offsetX = 0;
        let offsetY = 0;

        switch (windowPosition) {
            case DraggableWindowPosition.TOP_CENTER:
                offsetY = 50 + offsetTop;
                offsetX = (window.innerWidth - windowWidth) / 2 + offsetLeft;
                break;
            case DraggableWindowPosition.CENTER:
                offsetY = (window.innerHeight - windowHeight) / 2 + offsetTop;
                offsetX = (window.innerWidth - windowWidth) / 2 + offsetLeft;
                break;
            case DraggableWindowPosition.TOP_LEFT:
                offsetY = 50 + offsetTop;
                offsetX = 50 + offsetLeft;
                break;
        }

        const clampedPos = clampPosition(initialX ?? offsetX, initialY ?? offsetY);
        offsetRef.current = { x: clampedPos.x, y: clampedPos.y };
        deltaRef.current = { x: 0, y: 0 };
        setOffset({ x: clampedPos.x, y: clampedPos.y });
        setDelta({ x: 0, y: 0 });
        setIsPositioned(true);
        if (hasInitialPosition && (clampedPos.x !== initialX || clampedPos.y !== initialY)) onPositionChange?.(clampedPos);

    }, [handleSelector, windowPosition, uniqueKey, disableDrag, offsetLeft, offsetTop, clampPosition, initialX, initialY, hasInitialPosition, onPositionChange]);

    useLayoutEffect(() => {
        if (!constrainToViewport || !elementRef.current) return;

        const updateBounds = () => {
            if (dragRef.current?.active) return;

            const position = clampPosition(offsetRef.current.x, offsetRef.current.y);
            if (position.x === offsetRef.current.x && position.y === offsetRef.current.y) return;

            offsetRef.current = position;
            setOffset(position);
            onPositionChange?.(position);
        };
        const observer = new ResizeObserver(updateBounds);
        observer.observe(elementRef.current);
        window.addEventListener('resize', updateBounds);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', updateBounds);
        };
    }, [constrainToViewport, clampPosition, onPositionChange]);


    useEffect(() => {
        if (!dragHandler || !isFloating) return;

        const onPointerDown = (event: PointerEvent) => {
            if ((event.target as HTMLElement)?.closest?.('button, input, select, textarea, a, [role="button"], .volt-card-close-button, .volt-card-header-report-camera, .volt-card-header-info-habbopages, .header-trash, .stickie-color, .header-close')) return;
            if (event.pointerType === 'mouse' && event.button !== 0) return;

            dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, active: false };
            deltaRef.current = { x: 0, y: 0 };
            try {
                dragHandler.setPointerCapture(event.pointerId);
            } catch {}
        };

        const onPointerMove = (event: PointerEvent) => {
            const drag = dragRef.current;
            if (!drag || event.pointerId !== drag.pointerId) return;

            if (!drag.active) {
                if (Math.abs(event.clientX - drag.startX) + Math.abs(event.clientY - drag.startY) < DRAG_START_THRESHOLD_PX) return;

                drag.active = true;

                setIsDragging(true);
            }

            if (isTablet) onFloatDragMove(event.clientX, event.clientY);

            const clampedPos = clampPosition(offsetRef.current.x + (event.clientX - drag.startX), offsetRef.current.y + (event.clientY - drag.startY));
            const nextDelta = { x: clampedPos.x - offsetRef.current.x, y: clampedPos.y - offsetRef.current.y };

            deltaRef.current = nextDelta;
            setDelta(nextDelta);
        };

        const onPointerEnd = (event: PointerEvent) => {
            const drag = dragRef.current;
            if (!drag || event.pointerId !== drag.pointerId) return;

            dragRef.current = null;

            try {
                dragHandler.releasePointerCapture(event.pointerId);
            } catch {}

            if (!drag.active) return;

            if (isTablet && onFloatDragEnd(event.clientX, event.clientY)) {
                deltaRef.current = { x: 0, y: 0 };
                setDelta({ x: 0, y: 0 });
                setIsDragging(false);
                return;
            }

            const clampedPos = clampPosition(offsetRef.current.x + deltaRef.current.x, offsetRef.current.y + deltaRef.current.y);

            deltaRef.current = { x: 0, y: 0 };
            offsetRef.current = clampedPos;
            setDelta({ x: 0, y: 0 });
            setOffset(clampedPos);
            setIsDragging(false);

            onPositionChange?.(clampedPos);

            if (uniqueKey !== null && !hasInitialPosition) {
                const newStorage = { ...GetLocalStorage<WindowSaveOptions>(`nitro.windows.${uniqueKey}`) };
                newStorage.offset = { x: clampedPos.x, y: clampedPos.y };
                SetLocalStorage<WindowSaveOptions>(`nitro.windows.${uniqueKey}`, newStorage);
            }
        };

        dragHandler.addEventListener('pointerdown', onPointerDown);
        dragHandler.addEventListener('pointermove', onPointerMove);
        dragHandler.addEventListener('pointerup', onPointerEnd);
        dragHandler.addEventListener('pointercancel', onPointerEnd);

        return () => {
            dragHandler.removeEventListener('pointerdown', onPointerDown);
            dragHandler.removeEventListener('pointermove', onPointerMove);
            dragHandler.removeEventListener('pointerup', onPointerEnd);
            dragHandler.removeEventListener('pointercancel', onPointerEnd);
        };
    }, [dragHandler, isFloating, isTablet, onFloatDragMove, onFloatDragEnd, uniqueKey, clampPosition, hasInitialPosition, onPositionChange]);

    useEffect(() => {
        if (!uniqueKey || hasInitialPosition) return;

        const localStorage = GetLocalStorage<WindowSaveOptions>(`nitro.windows.${uniqueKey}`);
        if (!localStorage || !localStorage.offset) return;

        const clampedPos = clampPosition(localStorage.offset.x, localStorage.offset.y);
        offsetRef.current = { x: clampedPos.x, y: clampedPos.y };
        deltaRef.current = { x: 0, y: 0 };
        setDelta({ x: 0, y: 0 });
        setOffset({ x: clampedPos.x, y: clampedPos.y });
        setIsPositioned(true);
    }, [uniqueKey, clampPosition, hasInitialPosition]);

    return createPortal(
        <div
            ref={elementRef}
            className="absolute draggable-window"
            data-window-key={uniqueKey ?? undefined}
            data-stay-on-top={stayOnTop ? '' : undefined}
            data-native-position={hasInitialPosition ? '' : undefined}
            data-volt-window={namesItsChild ? undefined : publicWindowName(windowName, uniqueKey)}
            data-volt-window-mode={touch.mode}
            data-volt-sheet-size={touch.mode === 'sheet' ? touch.sheetSize : undefined}
            data-volt-dragging={touch.sheetHeight !== null ? '' : undefined}
            data-volt-dock-target={touch.isDockTarget ? layout : undefined}
            style={
                isFloating
                    ? {
                          ...dragStyle,
                          left: 0,
                          top: 0,
                          // A resting window stays off its own GPU layer: Safari can leave a new window layer unpainted until the page redraws.
                          transform: `translate(${Math.round(offset.x + delta.x)}px, ${Math.round(offset.y + delta.y)}px)`,
                          willChange: isDragging ? 'transform' : undefined,
                          visibility: isPositioned ? 'visible' : 'hidden'
                      }
                    : {
                          ...dragStyle,
                          height: touch.sheetHeight !== null ? `${Math.round(touch.sheetHeight)}px` : undefined,
                          visibility: isPositioned ? 'visible' : 'hidden'
                      }
            }
            onMouseDownCapture={onMouseDown}
            onTouchStartCapture={onTouchStart}
        >
            {children}
        </div>,
        document.getElementById('draggable-windows-container')
    );
};
