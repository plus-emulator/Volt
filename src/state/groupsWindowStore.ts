import { createVoltStore } from './createVoltStore';

/** The group creator window and the "group created" window that follows a purchase. */
interface GroupsWindowState {
    isCreatorVisible: boolean;
    isCreatedVisible: boolean;
    setCreatorVisible: (isCreatorVisible: boolean) => void;
    setCreatedVisible: (isCreatedVisible: boolean) => void;
}

export const useGroupsWindowStore = createVoltStore<GroupsWindowState>()((set) => ({
    isCreatorVisible: false,
    isCreatedVisible: false,
    setCreatorVisible: (isCreatorVisible: boolean) => set((state) => (state.isCreatorVisible === isCreatorVisible ? state : { isCreatorVisible })),
    setCreatedVisible: (isCreatedVisible: boolean) => set((state) => (state.isCreatedVisible === isCreatedVisible ? state : { isCreatedVisible }))
}));
