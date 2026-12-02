import { createVoltStore } from './createVoltStore';

export interface ModToolsClassifiedUser {
    userId: number;
    userName: string;
    classType: string;
}

export interface ModToolsSelectedUser {
    userId: number;
    username: string;
}

/**
 * The moderation start panel and what it shows. `ModToolsJobs` writes it from the moderator data, the room events, the selection and the
 * `mod-tools/` links. The tool windows themselves are in `useModWindowTrackerStore` and the alerts in `useModAlertStore`.
 */
interface ModToolsPanelState {
    isVisible: boolean;
    /** The first moderator init message created the panel. */
    isPanelCreated: boolean;
    currentRoomId: number;
    roomEntered: boolean;
    chatlogEnabled: boolean;
    ticketQueueEnabled: boolean;
    classifications: ModToolsClassifiedUser[];
    selectedUser: ModToolsSelectedUser | null;
    /** Goes up each time the tools are needed: the moderator data, the permission, a mod alert or a link. The part loads its windows then. */
    loadRequests: number;
    show: () => void;
    hide: () => void;
    toggle: () => void;
    requestLoad: () => void;
}

export const useModToolsPanelStore = createVoltStore<ModToolsPanelState>()((set) => ({
    isVisible: false,
    isPanelCreated: false,
    currentRoomId: -1,
    roomEntered: false,
    chatlogEnabled: false,
    ticketQueueEnabled: false,
    classifications: [],
    selectedUser: null,
    loadRequests: 0,
    show: () => set({ isVisible: true }),
    hide: () => set({ isVisible: false }),
    toggle: () => set((state) => ({ isVisible: !state.isVisible })),
    requestLoad: () => set((state) => ({ loadRequests: state.loadRequests + 1 }))
}));
