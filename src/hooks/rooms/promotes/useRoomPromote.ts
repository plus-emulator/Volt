import { DesktopViewEvent, RoomEventEvent, RoomEventMessageParser } from '@volt/renderer';
import { useState } from 'react';
import { registerSharedHook, useSharedHook } from '@/state/useSharedHook';
import { useMessageEvent } from '../../events';

const useRoomPromoteState = () => {
    const [promoteInformation, setPromoteInformation] = useState<RoomEventMessageParser>(null);
    const [isExtended, setIsExtended] = useState<boolean>(false);

    useMessageEvent<RoomEventEvent>(RoomEventEvent, (event) => {
        const parser = event.getParser();

        if (!parser) return;

        setPromoteInformation(parser);
    });

    // Leaving to the hotel view ends the event of the room for every reader.
    useMessageEvent<DesktopViewEvent>(DesktopViewEvent, () => setPromoteInformation(null));

    return { promoteInformation, isExtended, setPromoteInformation, setIsExtended };
};

export const useRoomPromote = () => useSharedHook(useRoomPromoteState);

registerSharedHook(useRoomPromoteState);
