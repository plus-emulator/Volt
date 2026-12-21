import { GetEventDispatcher, GetRoomEngine, ICinematicCameraState, RoomEngineCinematicEvent } from '@volt/renderer';
import { useSyncExternalStore } from 'react';

const subscribeState = (onChange: () => void) => GetEventDispatcher().subscribe(RoomEngineCinematicEvent.STATE_CHANGED, onChange);
const subscribeLetterbox = (onChange: () => void) => GetEventDispatcher().subscribe(RoomEngineCinematicEvent.LETTERBOX, onChange);

const readState = () => GetRoomEngine()?.getCinematicCameraState() ?? null;
const readLetterbox = () => GetRoomEngine()?.getCinematicLetterbox() ?? 0;

/** The Wired camera state of the active room; `controlled` is false when no camera holds it. */
export const useCinematicCameraState = (): ICinematicCameraState | null => useSyncExternalStore(subscribeState, readState);

/** Height share of each letterbox bar in the active room, 0 to 1. */
export const useCinematicLetterbox = (): number => useSyncExternalStore(subscribeLetterbox, readLetterbox);

/** True while the Wired camera holds the active room's camera. */
export const useCinematicCameraControlled = (): boolean => !!useCinematicCameraState()?.controlled;
