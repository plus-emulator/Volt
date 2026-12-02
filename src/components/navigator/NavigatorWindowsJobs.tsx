import { FC, useEffect } from 'react';
import { DoorStateType, GoToDesktop } from '../../api';
import { WidgetErrorBoundary } from '../../common';
import { useDoorState } from '../../hooks';
import { NavigatorRoomSettingsView } from './views/room-settings/NavigatorRoomSettingsView';

/**
 * Work the navigator windows do for others: a doorbell without answer sends the user back to the hotel view, and the
 * room settings window opens on every RoomSettingsData answer, which the room tools and the room info ask for.
 * It runs also when a theme replaces the navigator windows.
 */
export const NavigatorWindowsJobs: FC<{}> = () => {
    const { snapshot } = useDoorState();

    useEffect(() => {
        if (snapshot.state !== DoorStateType.STATE_NO_ANSWER) return;
        GoToDesktop();
    }, [snapshot.state]);

    return (
        <WidgetErrorBoundary name="NavigatorRoomSettings">
            <NavigatorRoomSettingsView />
        </WidgetErrorBoundary>
    );
};
