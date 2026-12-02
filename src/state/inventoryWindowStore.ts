import type { IRoomSession } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

const TAB_FURNITURE = 'inventory.furni';

/** The inventory window: whether it is open, its tab, and the room session it places furni into. */
interface InventoryWindowState {
    isVisible: boolean;
    currentTab: string;
    roomSession: IRoomSession | null;
    setVisible: (isVisible: boolean) => void;
    toggleVisible: () => void;
    setCurrentTab: (currentTab: string) => void;
    setRoomSession: (roomSession: IRoomSession | null) => void;
}

export const useInventoryWindowStore = createVoltStore<InventoryWindowState>()((set) => ({
    isVisible: false,
    currentTab: TAB_FURNITURE,
    roomSession: null,
    setVisible: (isVisible: boolean) => set((state) => (state.isVisible === isVisible ? state : { isVisible })),
    toggleVisible: () => set((state) => ({ isVisible: !state.isVisible })),
    setCurrentTab: (currentTab: string) => set((state) => (state.currentTab === currentTab ? state : { currentTab })),
    setRoomSession: (roomSession: IRoomSession | null) => set({ roomSession })
}));
