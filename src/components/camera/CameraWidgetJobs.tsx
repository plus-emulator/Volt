import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker, RoomEngineEvent, RoomSessionEvent } from '@volt/renderer';
import { FC, useEffect } from 'react';
import { useAchievements, useCamera, useRoom, useVoltEvent } from '../../hooks';
import { useCameraWindowStore } from '../../state/cameraWindowStore';
import { isDefaultRoomZoom, useCameraWindowActions } from './useCameraWindowActions';
import { resetStores } from '../../state/resetStores';

const MODE_NONE: number = 0;

/** Work the camera does for others: the `camera/` links, closing on room exit and zoom, and the achievements for the camera level. It runs also when a theme replaces the camera. */
export const CameraWidgetJobs: FC<{}> = () => {
    const { setSelectedPictureIndex = null } = useCamera();
    const { ensureAchievementsInitialized = null } = useAchievements();
    const { roomSession = null } = useRoom();
    const { openCamera, closeCamera } = useCameraWindowActions();

    useEffect(() => {
        if (roomSession && ensureAchievementsInitialized) ensureAchievementsInitialized();
    }, [roomSession, ensureAchievementsInitialized]);

    useVoltEvent<RoomSessionEvent>(RoomSessionEvent.ENDED, () => {
        closeCamera();
    });

    useVoltEvent<RoomEngineEvent>(RoomEngineEvent.ROOM_ZOOMED, (event) => {
        if (!roomSession || event.roomId !== roomSession.roomId || isDefaultRoomZoom(event.roomId)) return;

        closeCamera();
    });

    useEffect(() => {
        const linkTracker: ILinkEventTracker = {
            linkReceived: (url: string) => {
                const parts = url.split('/');

                if (parts.length < 2) return;

                switch (parts[1]) {
                    case 'show':
                        openCamera();
                        return;
                    case 'hide':
                        closeCamera();
                        return;
                    case 'toggle':
                        setSelectedPictureIndex(-1);

                        if (useCameraWindowStore.getState().mode === MODE_NONE) openCamera();
                        else useCameraWindowStore.getState().setMode(MODE_NONE);
                        return;
                }
            },
            eventUrlPrefix: 'camera/'
        };

        AddLinkEventTracker(linkTracker);

        return () => RemoveLinkEventTracker(linkTracker);
    }, [openCamera, closeCamera, setSelectedPictureIndex]);

    useEffect(() => () => resetStores(useCameraWindowStore), []);

    return null;
};
