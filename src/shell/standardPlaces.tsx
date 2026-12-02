import { FC } from 'react';
import { IsTouchLayout, useVoltLayout } from '../api';
import { ToolbarChatFrame } from '../components/toolbar/ToolbarView';
import { PlaceView, usePartDrawsPlace } from './namedPlaces';

// Volt draws a place at its standard spot only while no part draws it.

/** Behind every part, so the room fills the page under the interface. */
export const StandardCanvasPlace: FC<{}> = () => (usePartDrawsPlace('room.canvas') ? null : <PlaceView name="room.canvas" standard={true} className="w-full h-full" />);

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

export const StandardPlaces: FC<{ isInRoom: boolean }> = ({ isInRoom }) => (
    <>
        {isInRoom && <StandardChatPlace />}
        <StandardFriendBarPlace />
    </>
);
