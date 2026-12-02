import { createVoltStore } from './createVoltStore';

export type FriendsListPanel = 'friends' | 'requests' | 'search' | null;

/** Which friends windows are open. The links of the friends job and the windows read and change it. */
interface FriendsWindowsState {
    isListVisible: boolean;
    listPanel: FriendsListPanel;
    isMessengerVisible: boolean;
    /** The conversation the messenger showed last, so it opens there again. */
    lastThreadId: number;
}

export const useFriendsWindowsStore = createVoltStore<FriendsWindowsState>()(() => ({
    isListVisible: false,
    listPanel: 'friends',
    isMessengerVisible: false,
    lastThreadId: -1
}));
