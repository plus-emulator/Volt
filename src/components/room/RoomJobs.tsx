import { GetEventDispatcher, GetRenderer, RoomObjectMouseEvent, RoomObjectTileMouseEvent, RoomSession, RoomSessionErrorMessageEvent, RoomZoomEvent } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { DispatchMouseEvent, DispatchTouchEvent, DispatchWheelEvent, LocalizeText, NotificationAlertType } from '../../api';
import { useNotification, useObjectRemoveConfirm, useRoom, useRoomKeyboardMovement, useVoltEvent } from '../../hooks';
import { usePlaceElement } from '../../shell/namedPlaces';
import { applyRoomZoom } from './widgets/room-tools/roomZoom.helpers';

// Level 5 is 16x, the top AIR zoom step (RoomDesktop ROOM_ZOOM_SCALES), as on the zoom buttons.
const MAX_ZOOM_SHIFT = 4;

/** Room events that are not about drawing: zoom, room errors and the confirm before an item is picked up. They run while a room session is open. */
const RoomSessionJobs: FC<{}> = () => {
    const { simpleAlert = null } = useNotification();

    useObjectRemoveConfirm();

    useVoltEvent<RoomZoomEvent>(RoomZoomEvent.ROOM_ZOOM, (event) => {
        const level = Number.isFinite(event.level) ? Math.floor(event.level) : 1;
        const logicalScale = level < 1 ? 0.5 : 1 << Math.min(level - 1, MAX_ZOOM_SHIFT);
        // A ctrl+alt(+shift) click zooms around the pointer (AIR handleRoomCanvasMouseEvent).
        applyRoomZoom(event.roomId, logicalScale, event.isFlipForced, event.point ?? null);
    });

    useVoltEvent<RoomSessionErrorMessageEvent>(
        [
            RoomSessionErrorMessageEvent.RSEME_KICKED,
            RoomSessionErrorMessageEvent.RSEME_PETS_FORBIDDEN_IN_HOTEL,
            RoomSessionErrorMessageEvent.RSEME_PETS_FORBIDDEN_IN_FLAT,
            RoomSessionErrorMessageEvent.RSEME_MAX_PETS,
            RoomSessionErrorMessageEvent.RSEME_MAX_NUMBER_OF_OWN_PETS,
            RoomSessionErrorMessageEvent.RSEME_NO_FREE_TILES_FOR_PET,
            RoomSessionErrorMessageEvent.RSEME_SELECTED_TILE_NOT_FREE_FOR_PET,
            RoomSessionErrorMessageEvent.RSEME_BOTS_FORBIDDEN_IN_HOTEL,
            RoomSessionErrorMessageEvent.RSEME_BOTS_FORBIDDEN_IN_FLAT,
            RoomSessionErrorMessageEvent.RSEME_BOT_LIMIT_REACHED,
            RoomSessionErrorMessageEvent.RSEME_SELECTED_TILE_NOT_FREE_FOR_BOT,
            RoomSessionErrorMessageEvent.RSEME_BOT_NAME_NOT_ACCEPTED
        ],
        (event) => {
            let errorTitle = LocalizeText('error.title');
            let errorMessage: string = '';

            switch (event.type) {
                case RoomSessionErrorMessageEvent.RSEME_MAX_PETS:
                    errorMessage = LocalizeText('room.error.max_pets');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_MAX_NUMBER_OF_OWN_PETS:
                    errorMessage = LocalizeText('room.error.max_own_pets');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_KICKED:
                    errorMessage = LocalizeText('room.error.kicked');
                    errorTitle = LocalizeText('generic.alert.title');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_PETS_FORBIDDEN_IN_HOTEL:
                    errorMessage = LocalizeText('room.error.pets.forbidden_in_hotel');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_PETS_FORBIDDEN_IN_FLAT:
                    errorMessage = LocalizeText('room.error.pets.forbidden_in_flat');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_NO_FREE_TILES_FOR_PET:
                    errorMessage = LocalizeText('room.error.pets.no_free_tiles');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_SELECTED_TILE_NOT_FREE_FOR_PET:
                    errorMessage = LocalizeText('room.error.pets.selected_tile_not_free');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_BOTS_FORBIDDEN_IN_HOTEL:
                    errorMessage = LocalizeText('room.error.bots.forbidden_in_hotel');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_BOTS_FORBIDDEN_IN_FLAT:
                    errorMessage = LocalizeText('room.error.bots.forbidden_in_flat');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_BOT_LIMIT_REACHED:
                    errorMessage = LocalizeText('room.error.max_bots');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_SELECTED_TILE_NOT_FREE_FOR_BOT:
                    errorMessage = LocalizeText('room.error.bots.selected_tile_not_free');
                    break;
                case RoomSessionErrorMessageEvent.RSEME_BOT_NAME_NOT_ACCEPTED:
                    errorMessage = LocalizeText('room.error.bots.name.not.accepted');
                    break;
                default:
                    return;
            }

            simpleAlert(errorMessage, NotificationAlertType.DEFAULT, null, null, errorTitle);
        }
    );

    return null;
};

/** The game canvas of the room and its input. It goes into the place `room.canvas`, so the room works with any room part a theme draws. */
export const RoomJobs: FC<{}> = () => {
    const { roomSession = null } = useRoom();
    const canvasPlace = usePlaceElement('room.canvas');

    useRoomKeyboardMovement();

    useEffect(() => {
        if (!roomSession || !canvasPlace) return;

        const canvas = GetRenderer().canvas;

        if (!canvas) return;

        // AIR forwards a release over another window as a mouse up of the room (WME_UP_OUTSIDE).
        // Without it a room drag released over the UI never ends, and the next click is swallowed.
        let isPressed = false;
        let lastPointer = { clientX: 0, clientY: 0 };

        const rememberPointer = (event: MouseEvent) => (lastPointer = { clientX: event.clientX, clientY: event.clientY });

        canvas.onclick = (event) => DispatchMouseEvent(event);
        canvas.ondblclick = (event) => DispatchMouseEvent(event);
        canvas.onmousemove = (event) => {
            rememberPointer(event);
            DispatchMouseEvent(event);
        };
        canvas.onmousedown = (event) => {
            rememberPointer(event);
            isPressed = true;
            DispatchMouseEvent(event);
        };
        canvas.onmouseup = (event) => {
            isPressed = false;
            DispatchMouseEvent(event);
        };

        const onWindowMouseUp = (event: MouseEvent) => {
            if (!isPressed || event.target === canvas) return;

            isPressed = false;
            DispatchMouseEvent(event);
        };

        const onWindowBlur = () => {
            if (!isPressed) return;

            isPressed = false;
            DispatchMouseEvent(new MouseEvent('mouseup', lastPointer));
        };

        const onWheel = (event: WheelEvent) => DispatchWheelEvent(event, roomSession.roomId);

        window.addEventListener('mouseup', onWindowMouseUp, true);
        window.addEventListener('blur', onWindowBlur);
        canvas.addEventListener('wheel', onWheel, { passive: false });

        canvas.ontouchstart = (event) => DispatchTouchEvent(event);
        canvas.ontouchmove = (event) => DispatchTouchEvent(event);
        canvas.ontouchend = (event) => DispatchTouchEvent(event);
        canvas.ontouchcancel = (event) => DispatchTouchEvent(event);

        let touchStartX = 0;
        let touchStartY = 0;
        let touchMoved = false;
        let lastTileTap: { x: number; y: number; time: number } = null;

        const isMobileTouch = () => window.matchMedia('(pointer: coarse), (hover: none)').matches;

        const onTouchStart = (event: TouchEvent) => {
            const touch = event.touches[0];

            if (!touch || !isMobileTouch()) return;

            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            touchMoved = false;
        };

        const onTouchMove = (event: TouchEvent) => {
            const touch = event.touches[0];

            if (!touch || !isMobileTouch()) return;

            if (Math.abs(touch.clientX - touchStartX) > 10 || Math.abs(touch.clientY - touchStartY) > 10) touchMoved = true;
        };

        const onTouchEnd = (event: TouchEvent) => {
            const touch = event.changedTouches[0];

            if (!touch || touchMoved || !isMobileTouch()) return;

            lastTileTap = { x: touch.clientX, y: touch.clientY, time: Date.now() };
        };

        const showTouchFeedback = () => {
            if (!lastTileTap || Date.now() - lastTileTap.time > 250) return;

            const feedback = document.createElement('div');

            feedback.className = 'volt-room-touch-feedback';
            feedback.style.left = `${lastTileTap.x}px`;
            feedback.style.top = `${lastTileTap.y}px`;

            document.body.appendChild(feedback);
            window.setTimeout(() => feedback.remove(), 420);

            lastTileTap = null;
        };

        const onTileClick = (event: RoomObjectMouseEvent) => {
            if (event instanceof RoomObjectTileMouseEvent) window.setTimeout(showTouchFeedback, 0);
        };

        canvas.addEventListener('touchstart', onTouchStart, { passive: true });
        canvas.addEventListener('touchmove', onTouchMove, { passive: true });
        canvas.addEventListener('touchend', onTouchEnd, { passive: true });
        GetEventDispatcher().addEventListener(RoomObjectMouseEvent.CLICK, onTileClick);

        canvas.classList.add('bg-black', 'volt-room-canvas');
        canvasPlace.appendChild(canvas);

        return () => {
            window.removeEventListener('mouseup', onWindowMouseUp, true);
            window.removeEventListener('blur', onWindowBlur);
            canvas.removeEventListener('wheel', onWheel);
            canvas.removeEventListener('touchstart', onTouchStart);
            canvas.removeEventListener('touchmove', onTouchMove);
            canvas.removeEventListener('touchend', onTouchEnd);
            GetEventDispatcher().removeEventListener(RoomObjectMouseEvent.CLICK, onTileClick);
        };
    }, [roomSession, canvasPlace]);

    return roomSession instanceof RoomSession ? <RoomSessionJobs /> : null;
};
