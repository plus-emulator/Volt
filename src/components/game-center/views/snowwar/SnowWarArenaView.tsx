import { GetDesiredResolution, GetRenderer, GetRoomEngine, GetStage, VoltSprite, VoltTexture, RoomGeometry, RoomObjectCategory, RoomVariableEnum, Vector3d } from '@volt/renderer';
import { FC, useCallback, useEffect, useRef, useState } from 'react';
import { FaCrosshairs } from 'react-icons/fa';
import { AddAnimationTickerCallback, GetAppViewportSize, GetRoomObjectScreenLocation, IsTouchLayout, localizeWithFallback, useVoltLayout, ISnowWarEngine, SetActiveRoomId, SnowWarArenaPlayerName, SnowWarArenaRoom, SnowWarChatMessage, SnowWarEngineState, SNOWWAR_ROOM_ID } from '../../../../api';
import { useSnowWar } from '../../../../hooks';
import { SnowWarArenaChatView } from './SnowWarArenaChatView';
import { SnowWarArenaPlayerNameView } from './SnowWarArenaPlayerNameView';

const CANVAS_ID = 1;

// AIR RoomDesktop listens to every canvas click in a game session; DispatchMouseEvent would turn quick repeat throws into double clicks.
const dispatchArenaMouseEvent = (event: MouseEvent) =>
{
    if(IsTouchLayout()) return;

    GetRoomEngine().dispatchMouseEvent(CANVAS_ID, event.clientX, event.clientY, event.type, event.altKey, (event.ctrlKey || event.metaKey), event.shiftKey, false);
};

const actions = [
    { key: 'quick', label: 'Quick', alt: false, shift: true },
    { key: 'long', label: 'Long lob', alt: true, shift: false },
    { key: 'short', label: 'Short lob', alt: true, shift: true }
];

// AIR RoomDesktop never zooms a game session: ctrl+wheel is swallowed, so neither the arena nor the page zooms.
const blockArenaZoom = (event: WheelEvent) =>
{
    if((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) event.preventDefault();
};

/** AIR builds the game room on StageLoad, right after EnterArena, and keeps it until the game is over (`initView` / `gameOver`). */
const isArenaState = (state: number) => (state >= SnowWarEngineState.GAME_STARTING) && (state <= SnowWarEngineState.STAGE_ENDING);

export const SnowWarArenaView: FC = () =>
{
    const { engine, state, chatMessages, arenaViewId } = useSnowWar();

    // One room per game: a rematch remounts it from the new arena's level once its StageLoad arrived.
    if(!engine || !engine.level || !arenaViewId || (arenaViewId !== engine.arenaId) || !isArenaState(state)) return null;

    // The room UI only becomes visible on StageStarting (`SnowWarEngine.startStage`); the loading view covers it before.
    return <SnowWarArenaStageView key={ arenaViewId } engine={ engine } chatMessages={ chatMessages } visible={ state >= SnowWarEngineState.STAGE_STARTING } />;
};

export const SnowWarArenaStageView: FC<{ engine: ISnowWarEngine; chatMessages: readonly SnowWarChatMessage[]; visible: boolean }> = ({ engine, chatMessages, visible }) =>
{
    const touch = IsTouchLayout(useVoltLayout());
    const [ action, setAction ] = useState<typeof actions[number] | null>(null);
    const [ showHint, setShowHint ] = useState(true);
    const targetRef = useRef<HTMLDivElement>(null);
    const actionRef = useRef(action);
    const selectThrow = useCallback((next: typeof actions[number] | null) =>
    {
        actionRef.current = next;
        setAction(next);
        setShowHint(false);
    }, []);
    const followPlayer = useRef(true);
    const elementRef = useRef<HTMLDivElement>(null);
    const [ playerNames, setPlayerNames ] = useState<SnowWarArenaPlayerName[]>([]);

    // AIR AvatarInfoWidget.showGamePlayerName: one bubble per player, not restarted while it shows.
    const showPlayerName = useCallback((playerName: SnowWarArenaPlayerName) => setPlayerNames(names => (names.some(name => (name.objectId === playerName.objectId)) ? names : [ ...names, playerName ])), []);
    const hidePlayerName = useCallback((objectId: number) => setPlayerNames(names => names.filter(name => (name.objectId !== objectId))), []);

    useEffect(() =>
    {
        const element = elementRef.current;
        const roomEngine = GetRoomEngine();
        const renderer = GetRenderer();
        let target: Vector3d | null = null;
        let targetUntil = 0;
        const room = new SnowWarArenaRoom(engine, showPlayerName, (x, y) =>
        {
            if(!IsTouchLayout() || engine.state !== SnowWarEngineState.STAGE_RUNNING) return;

            target = new Vector3d(x, y, 0);
            targetUntil = performance.now() + 1200;
            followPlayer.current = true;
        });

        room.init();

        const { width, height } = GetAppViewportSize();

        renderer.resize(width, height, GetDesiredResolution());

        // AIR RoomDesktop: a game session gets a scale 32 canvas centred on the room bounds, with no camera target.
        const displayObject = roomEngine.getRoomInstanceDisplay(SNOWWAR_ROOM_ID, CANVAS_ID, width, height, RoomGeometry.SCALE_ZOOMED_OUT);
        const canvas = roomEngine.getRoomInstanceRenderingCanvas(SNOWWAR_ROOM_ID, CANVAS_ID);
        const background = new VoltSprite(VoltTexture.WHITE);

        background.tint = 0;
        background.width = width;
        background.height = height;
        canvas.master.addChildAt(background, 0);

        const geometry = roomEngine.getRoomInstanceGeometry(SNOWWAR_ROOM_ID, CANVAS_ID) as RoomGeometry;

        let arenaHalfWidth = 0;
        let arenaHalfHeight = 0;

        if(geometry)
        {
            const minX = roomEngine.getRoomInstanceVariable<number>(SNOWWAR_ROOM_ID, RoomVariableEnum.ROOM_MIN_X) || 0;
            const maxX = roomEngine.getRoomInstanceVariable<number>(SNOWWAR_ROOM_ID, RoomVariableEnum.ROOM_MAX_X) || 0;
            const minY = roomEngine.getRoomInstanceVariable<number>(SNOWWAR_ROOM_ID, RoomVariableEnum.ROOM_MIN_Y) || 0;
            const maxY = roomEngine.getRoomInstanceVariable<number>(SNOWWAR_ROOM_ID, RoomVariableEnum.ROOM_MAX_Y) || 0;
            const offset = 20;
            const span = (maxX - minX) + (maxY - minY);

            arenaHalfWidth = span * RoomGeometry.SCALE_ZOOMED_OUT / 4;
            arenaHalfHeight = arenaHalfWidth / 2;

            geometry.location = new Vector3d((((minX + maxX) / 2) + (offset - 1)), (((minY + maxY) / 2) + (offset - 1)), (Math.sqrt((offset * offset) + (offset * offset)) * Math.tan((30 / 180) * Math.PI)));
        }

        const previousActiveRoomId = roomEngine.activeRoomId;

        GetStage().addChild(displayObject);
        SetActiveRoomId(SNOWWAR_ROOM_ID);

        const htmlCanvas = renderer.canvas;
        const previousParent = htmlCanvas.parentElement;
        // The reused room canvas can still have hotel tap, long press and pinch handlers attached.
        const previousHandlers = {
            onclick: htmlCanvas.onclick,
            ondblclick: htmlCanvas.ondblclick,
            onmousemove: htmlCanvas.onmousemove,
            onmousedown: htmlCanvas.onmousedown,
            onmouseup: htmlCanvas.onmouseup,
            ontouchstart: htmlCanvas.ontouchstart,
            ontouchmove: htmlCanvas.ontouchmove,
            ontouchend: htmlCanvas.ontouchend,
            ontouchcancel: htmlCanvas.ontouchcancel
        };

        htmlCanvas.ondblclick = null;
        htmlCanvas.ontouchstart = null;
        htmlCanvas.ontouchmove = null;
        htmlCanvas.ontouchend = null;
        htmlCanvas.ontouchcancel = null;

        htmlCanvas.onclick = dispatchArenaMouseEvent;
        htmlCanvas.onmousemove = dispatchArenaMouseEvent;
        htmlCanvas.onmousedown = dispatchArenaMouseEvent;
        htmlCanvas.onmouseup = dispatchArenaMouseEvent;
        htmlCanvas.addEventListener('wheel', blockArenaZoom, { passive: false });
        element.prepend(htmlCanvas);

        const pan = (x: number, y: number) =>
        {
            canvas.screenOffsetX = Math.round(Math.max(-arenaHalfWidth, Math.min(arenaHalfWidth, x)));
            canvas.screenOffsetY = Math.round(Math.max(-arenaHalfHeight, Math.min(arenaHalfHeight, y)));
        };

        let gesture: { id: number; x: number; y: number; offsetX: number; offsetY: number; dragging: boolean } | null = null;

        const start = (event: PointerEvent) =>
        {
            if(!IsTouchLayout() || gesture || event.button !== 0) return;

            htmlCanvas.setPointerCapture(event.pointerId);
            gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, offsetX: canvas.screenOffsetX, offsetY: canvas.screenOffsetY, dragging: false };
        };

        const move = (event: PointerEvent) =>
        {
            if(gesture?.id !== event.pointerId) return;

            const dx = event.clientX - gesture.x;
            const dy = event.clientY - gesture.y;

            if(!gesture.dragging && Math.hypot(dx, dy) < 8) return;

            gesture.dragging = true;
            followPlayer.current = false;
            pan(gesture.offsetX + dx, gesture.offsetY + dy);
        };

        const end = (event: PointerEvent) =>
        {
            if(gesture?.id !== event.pointerId) return;

            const tap = !gesture.dragging && event.type === 'pointerup';

            gesture = null;
            if(!tap) return;

            // Touch has no hover. Resolve the player under this tap before the room routes the click.
            const selected = actionRef.current;
            const alt = !!selected?.alt || event.altKey;
            const shift = !!selected?.shift || event.shiftKey;

            selectThrow(null);

            for(const type of [ 'mousemove', 'click' ])
            {
                roomEngine.dispatchMouseEvent(CANVAS_ID, event.clientX, event.clientY, type, alt, false, shift, false);
            }
        };

        htmlCanvas.addEventListener('pointerdown', start);
        htmlCanvas.addEventListener('pointermove', move);
        htmlCanvas.addEventListener('pointerup', end);
        htmlCanvas.addEventListener('lostpointercapture', end);
        htmlCanvas.addEventListener('pointercancel', end);

        const resize = () =>
        {
            const { width: newWidth, height: newHeight } = GetAppViewportSize();
            const offsetX = canvas.screenOffsetX - ((newWidth - canvas.width) / 2);
            const offsetY = canvas.screenOffsetY - ((newHeight - canvas.height) / 2);

            renderer.resize(newWidth, newHeight, GetDesiredResolution());

            background.width = newWidth;
            background.height = newHeight;

            canvas.initialize(newWidth, newHeight);
            if(!IsTouchLayout())
            {
                canvas.screenOffsetX = ~~offsetX;
                canvas.screenOffsetY = ~~offsetY;
            }
        };

        window.addEventListener('resize', resize);

        const removeTicker = AddAnimationTickerCallback(() =>
        {
            room.update();
            if(!IsTouchLayout()) return;

            // Project the tile again while the camera follows the player or the user pans.
            if(target && targetRef.current)
            {
                const point = geometry?.getScreenPoint(target);
                const marker = targetRef.current;

                marker.hidden = !point || performance.now() >= targetUntil;
                if(marker.hidden) target = null;
                else marker.style.transform = `translate(${ point.x + canvas.width / 2 + canvas.screenOffsetX }px, ${ point.y + canvas.height / 2 + canvas.screenOffsetY }px)`;
            }

            if(gesture || !followPlayer.current) return;

            const player = GetRoomObjectScreenLocation(SNOWWAR_ROOM_ID, engine.ownId, RoomObjectCategory.UNIT);

            if(!player) return;

            // Keep the map still when it already fits. Allow space for controls at both edges.
            const limitX = Math.max(0, arenaHalfWidth + 40 - canvas.width / 2);
            const limitY = Math.max(0, arenaHalfHeight + 110 - canvas.height / 2);
            const x = canvas.screenOffsetX + canvas.width / 2 - player.x;
            const y = canvas.screenOffsetY + canvas.height / 2 - player.y;

            pan(Math.max(-limitX, Math.min(limitX, x)), Math.max(-limitY, Math.min(limitY, y)));
        });

        return () =>
        {
            removeTicker();
            window.removeEventListener('resize', resize);

            Object.assign(htmlCanvas, previousHandlers);
            htmlCanvas.removeEventListener('wheel', blockArenaZoom);
            htmlCanvas.removeEventListener('pointerdown', start);
            htmlCanvas.removeEventListener('pointermove', move);
            htmlCanvas.removeEventListener('pointerup', end);
            htmlCanvas.removeEventListener('lostpointercapture', end);
            htmlCanvas.removeEventListener('pointercancel', end);

            if(previousParent && (previousParent !== element)) previousParent.appendChild(htmlCanvas);

            if(displayObject.parent) displayObject.parent.removeChild(displayObject);

            room.dispose();
            SetActiveRoomId(previousActiveRoomId);
        };
    }, [ engine, selectThrow, showPlayerName ]);

    return (
        <div ref={ elementRef } className="absolute inset-0 overflow-hidden bg-black" style={ { visibility: visible ? 'visible' : 'hidden' } }>
            {touch && (
                <>
                    <button className="snowwar-touch-control snowwar-center" type="button" aria-label={localizeWithFallback('snowwar.touch.center', 'Center on me')} onClick={() => { followPlayer.current = true; }}>
                        <FaCrosshairs />
                    </button>
                    <div ref={targetRef} className="snowwar-destination" aria-hidden="true" hidden />
                    {(showHint || action) && (
                        <div className="snowwar-touch-hint" role="status">
                            {action
                                ? localizeWithFallback('snowwar.touch.aim', 'Tap once to throw. Tap the button again to cancel.')
                                : localizeWithFallback('snowwar.touch.walk', 'Tap snow to move. Tap a rival to throw.')}
                        </div>
                    )}
                    <div className="snowwar-touch-actions">
                        {actions.map(option => (
                            <button
                                key={option.key}
                                type="button"
                                className="snowwar-touch-control"
                                aria-pressed={option === action}
                                onClick={() => selectThrow(action === option ? null : option)}>
                                {localizeWithFallback(`snowwar.touch.${ option.key }`, option.label)}
                            </button>
                        ))}
                    </div>
                </>
            )}
            <SnowWarArenaChatView chatMessages={ chatMessages } />
            { playerNames.map(playerName => <SnowWarArenaPlayerNameView key={ playerName.objectId } playerName={ playerName } onClose={ hidePlayerName } />) }
        </div>
    );
};
