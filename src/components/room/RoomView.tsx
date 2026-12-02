import { RoomSession } from '@volt/renderer';
import { AnimatePresence, motion } from 'framer-motion';
import { FC } from 'react';
import { useRoom } from '../../hooks';
import { PlaceView } from '../../shell/namedPlaces';
import { RoomSpectatorView } from './spectator/RoomSpectatorView';
import { RoomWidgetsView } from './widgets/RoomWidgetsView';
import { WiredVariableFxOverlayView } from './widgets/wired-fx/WiredVariableFxOverlayView';

export const RoomView: FC<{}> = (props) => {
    const { roomSession = null } = useRoom();

    return (
        <AnimatePresence>
            {
                <motion.div className="w-full h-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <PlaceView name="room.canvas" standard={false} className="w-full h-full">
                        <WiredVariableFxOverlayView />
                        {roomSession instanceof RoomSession && (
                            <>
                                <RoomWidgetsView />
                                {roomSession.isSpectator && <RoomSpectatorView />}
                            </>
                        )}
                    </PlaceView>
                </motion.div>
            }
        </AnimatePresence>
    );
};
