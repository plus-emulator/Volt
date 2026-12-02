import { FC } from 'react';
import { createPortal } from 'react-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { IsTouchLayout, useVoltLayout } from '../api';
import { NotificationCenterView } from '../components/notification-center/NotificationCenterView';
import { ToolbarChatFrame } from '../components/toolbar/ToolbarView';
import { PlaceView, usePartDrawsPlace, usePlaceElement } from './namedPlaces';

// Volt draws a place at its standard spot only while no part draws it.

/** Behind every part and out of the flow, so the room fills the page under the interface and a root of a theme starts at the top. */
export const StandardCanvasPlace: FC<{}> = () =>
    usePartDrawsPlace('room.canvas') ? null : <PlaceView name="room.canvas" standard={true} className="absolute inset-0 -z-10 w-full h-full" />;

const StandardChatPlace: FC<{}> = () => (usePartDrawsPlace('toolbar.chat-field') ? null : <ToolbarChatFrame standard={true} />);

/** At the right end of the bottom bar, where the toolbar of Volt has it. */
const StandardFriendBarPlace: FC<{}> = () => {
    const touchLayout = IsTouchLayout(useVoltLayout());
    const isDrawn = usePartDrawsPlace('toolbar.friend-bar');

    if (isDrawn || touchLayout) return null;

    return (
        <div className="pointer-events-none absolute right-0 bottom-0 z-[71] flex">
            <PlaceView name="toolbar.friend-bar" standard={true} className="tb-right-friend-bar pointer-events-auto" />
        </div>
    );
};

/** At the top right, where the right side column of Volt has it. */
const StandardNotificationsPlace: FC<{}> = () =>
    usePartDrawsPlace('right-side.notifications') ? null : (
        <div className="pointer-events-none absolute top-[60px] right-1 z-10 flex w-[230px] flex-col items-end gap-[2px]">
            <PlaceView name="right-side.notifications" standard={true} className="contents" />
        </div>
    );

/** Alerts, bubbles and confirms of the whole client. They go into the place `right-side.notifications`, so they show with any right side or root a theme draws. */
const Notifications: FC<{}> = () => {
    const element = usePlaceElement('right-side.notifications');

    return element
        ? createPortal(
              <ErrorBoundary fallback={null} onError={(error) => console.error('[shell] the notifications stopped after an error', error)}>
                  <NotificationCenterView />
              </ErrorBoundary>,
              element
          )
        : null;
};

export const StandardPlaces: FC<{ isInRoom: boolean }> = ({ isInRoom }) => (
    <>
        {isInRoom && <StandardChatPlace />}
        <StandardFriendBarPlace />
        <StandardNotificationsPlace />
        <Notifications />
    </>
);
