import { FC, useEffect, useState } from 'react';
import { CreateRoomSession, DoorStateType, GoToDesktop, LocalizeText } from '../../../api';
import { Button, VoltCardContentView, VoltCardHeaderView, VoltCardView, Text } from '../../../common';
import { useDoorState } from '../../../hooks';
import { RoomPasswordView } from './RoomPasswordView';

const VISIBLE_STATES = [
    DoorStateType.START_DOORBELL,
    DoorStateType.STATE_WAITING,
    DoorStateType.STATE_NO_ANSWER,
    DoorStateType.START_PASSWORD,
    DoorStateType.STATE_WRONG_PASSWORD
];
const DOORBELL_STATES = [DoorStateType.START_DOORBELL, DoorStateType.STATE_WAITING, DoorStateType.STATE_NO_ANSWER];

export const NavigatorDoorStateView: FC<{}> = (props) => {
    const [password, setPassword] = useState('');
    const { snapshot, setSnapshot, reset } = useDoorState();

    const onClose = () => {
        if (snapshot.state === DoorStateType.STATE_WAITING) GoToDesktop();
        reset();
    };

    const ring = () => {
        if (!snapshot.roomInfo) return;
        CreateRoomSession(snapshot.roomInfo.roomId);
        setSnapshot((prev) => ({ ...prev, state: DoorStateType.STATE_PENDING_SERVER }));
    };

    const tryEntering = () => {
        if (!snapshot.roomInfo) return;
        CreateRoomSession(snapshot.roomInfo.roomId, password);
        setSnapshot((prev) => ({ ...prev, state: DoorStateType.STATE_PENDING_SERVER }));
    };

    // GuestRoomPasswordInput.show empties the field each time the window opens, also for a retry.
    useEffect(() => {
        if (snapshot.state === DoorStateType.START_PASSWORD || snapshot.state === DoorStateType.STATE_WRONG_PASSWORD) setPassword('');
    }, [snapshot.state]);

    if (snapshot.state === DoorStateType.NONE) return null;
    if (VISIBLE_STATES.indexOf(snapshot.state) === -1) return null;

    const isDoorbell = DOORBELL_STATES.indexOf(snapshot.state) >= 0;

    if (!isDoorbell)
        return (
            <RoomPasswordView
                password={password}
                retry={snapshot.state === DoorStateType.STATE_WRONG_PASSWORD}
                roomName={snapshot.roomInfo?.roomName ?? ''}
                setPassword={setPassword}
                onClose={onClose}
                onTry={tryEntering}
            />
        );

    return (
        <VoltCardView windowName="navigator-door-state"
            className="volt-navigator-doorbell min-w-0 w-[min(320px,calc(100vw-16px))] max-w-[calc(100vw-16px)] max-h-[calc(100vh-16px)]"
            theme="primary-slim"
        >
            <VoltCardHeaderView headerText={LocalizeText('navigator.doorbell.title')} onCloseClick={onClose} />
            <VoltCardContentView className="volt-navigator-air__door-state">
                <div className="flex flex-col gap-1">
                    <Text bold>{snapshot.roomInfo && snapshot.roomInfo.roomName}</Text>
                    {snapshot.state === DoorStateType.START_DOORBELL && <Text>{LocalizeText('navigator.doorbell.info')}</Text>}
                    {snapshot.state === DoorStateType.STATE_WAITING && <Text>{LocalizeText('navigator.doorbell.waiting')}</Text>}
                    {snapshot.state === DoorStateType.STATE_NO_ANSWER && <Text>{LocalizeText('navigator.doorbell.no.answer')}</Text>}
                </div>
                <div className="flex flex-col gap-1">
                    {snapshot.state === DoorStateType.START_DOORBELL && (
                        <Button variant="success" onClick={ring}>
                            {LocalizeText('navigator.doorbell.button.ring')}
                        </Button>
                    )}
                    <Button variant="danger" onClick={onClose}>
                        {LocalizeText('generic.cancel')}
                    </Button>
                </div>
            </VoltCardContentView>
        </VoltCardView>
    );
};
