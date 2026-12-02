import { GroupInformationParser } from '@volt/renderer';
import { createVoltStore } from '../../../state/createVoltStore';

/** The group of the room the user is in, for the group information of the right side, and if that information is open. */
interface GroupRoomInformationState {
    groupInformation: GroupInformationParser | null;
    isOpen: boolean;
}

export const useGroupRoomInformationStore = createVoltStore<GroupRoomInformationState>()(() => ({
    groupInformation: null,
    isOpen: true
}));
