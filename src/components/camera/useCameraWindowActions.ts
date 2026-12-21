import { GetRoomEngine, RoomGeometry } from '@volt/renderer';
import { useCallback } from 'react';
import { LocalizeText, NotificationAlertType } from '../../api';
import { useCamera, useNotification, useRoom } from '../../hooks';
import { useCameraWindowStore } from '../../state/cameraWindowStore';

const MODE_NONE: number = 0;
const MODE_CAPTURE: number = 1;
const CAMERA_CANVAS_ID = 1;
const DEFAULT_ROOM_ZOOM = 1;
const ROOM_ZOOM_EPSILON = 0.001;

const getLogicalRoomZoom = (roomId: number): number => {
    const roomEngine = GetRoomEngine();
    const displayScale = roomEngine.getRoomInstanceRenderingCanvasScale(roomId, CAMERA_CANVAS_ID);
    const geometry = roomEngine.getRoomInstanceGeometry(roomId, CAMERA_CANVAS_ID);
    const geometryScale = geometry?.scale ?? RoomGeometry.SCALE_ZOOMED_IN;

    return displayScale * (geometryScale / RoomGeometry.SCALE_ZOOMED_IN);
};

export const isDefaultRoomZoom = (roomId: number): boolean => Math.abs(getLogicalRoomZoom(roomId) - DEFAULT_ROOM_ZOOM) <= ROOM_ZOOM_EPSILON;

/** Opens the camera only in a room at the default zoom. Used by the camera links and by the camera window. */
export const useCameraWindowActions = () => {
    const { setSelectedPictureIndex = null } = useCamera();
    const { simpleAlert = null } = useNotification();
    const { roomSession = null } = useRoom();

    const openCamera = useCallback(() => {
        if (!roomSession) return;

        if (GetRoomEngine().activeRoomHasCameraDisabled) {
            simpleAlert(LocalizeText('camera.alert.disabled_in_room'), NotificationAlertType.WINDOW, null, null, LocalizeText('camera.interface.title'));
            return;
        }

        if (!isDefaultRoomZoom(roomSession.roomId)) {
            simpleAlert(LocalizeText('camera.zoom.missing.body'), NotificationAlertType.WINDOW, null, null, LocalizeText('camera.zoom.missing.header'));
            return;
        }

        setSelectedPictureIndex(-1);
        useCameraWindowStore.getState().setMode(MODE_CAPTURE);
    }, [roomSession, setSelectedPictureIndex, simpleAlert]);

    const closeCamera = useCallback(() => {
        setSelectedPictureIndex(-1);
        useCameraWindowStore.getState().setMode(MODE_NONE);
    }, [setSelectedPictureIndex]);

    return { openCamera, closeCamera };
};
