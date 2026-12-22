import { GroupInformationParser } from '@volt/renderer';
import { createVoltStore } from '../../../state/createVoltStore';

/** The group of the room the user is in, for the group information of the right side, and if that information is open. */
interface GroupRoomInformationState {
    /** The group of the room, also while its information is on its way. */
    groupId: number;
    groupInformation: GroupInformationParser | null;
    isOpen: boolean;
}

export const useGroupRoomInformationStore = createVoltStore<GroupRoomInformationState>()(() => ({
    groupId: 0,
    groupInformation: null,
    isOpen: true
}));
