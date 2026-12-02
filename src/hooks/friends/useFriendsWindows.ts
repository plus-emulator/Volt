import { useCallback } from 'react';
import { FriendsListPanel, useFriendsWindowsStore } from '../../state/friendsWindows';
import { useFriends } from './useFriends';
import { useMessenger } from './useMessenger';

/** Opens and closes the friend list and its tabs. Leaving the requests tab clears the answers to friend requests. */
export const useFriendsListWindow = () => {
    const isVisible = useFriendsWindowsStore((state) => state.isListVisible);
    const activePanel = useFriendsWindowsStore((state) => state.listPanel);
    const { clearRequestOutcomes } = useFriends();

    const changeVisibility = useCallback(
        (visible: boolean) => {
            const { isListVisible, listPanel } = useFriendsWindowsStore.getState();

            if (isListVisible && !visible && listPanel === 'requests') clearRequestOutcomes();

            useFriendsWindowsStore.setState({ isListVisible: visible });
        },
        [clearRequestOutcomes]
    );

    const changePanel = useCallback(
        (panel: FriendsListPanel) => {
            const { isListVisible, listPanel } = useFriendsWindowsStore.getState();

            if (isListVisible && listPanel === 'requests' && panel !== 'requests') clearRequestOutcomes();

            useFriendsWindowsStore.setState({ listPanel: panel });
        },
        [clearRequestOutcomes]
    );

    return { isVisible, activePanel, changeVisibility, changePanel };
};

/** Opens the messenger on a conversation, and closes it while it remembers the last conversation. */
export const useMessengerWindow = () => {
    const isVisible = useFriendsWindowsStore((state) => state.isMessengerVisible);
    const { visibleThreads, activeThread, setActiveThreadId } = useMessenger();

    const hideMessenger = useCallback(() => {
        if (activeThread?.threadId) useFriendsWindowsStore.setState({ lastThreadId: activeThread.threadId });
        setActiveThreadId(-1);
        useFriendsWindowsStore.setState({ isMessengerVisible: false });
    }, [activeThread?.threadId, setActiveThreadId]);

    const showMessenger = useCallback(
        (threadId?: number) => {
            const { lastThreadId } = useFriendsWindowsStore.getState();
            const previous = visibleThreads.find((thread) => thread.threadId === lastThreadId);
            const id = threadId ?? activeThread?.threadId ?? previous?.threadId ?? visibleThreads[0]?.threadId;
            if (!id) return;
            setActiveThreadId(id, threadId !== undefined);
            useFriendsWindowsStore.setState({ isMessengerVisible: true });
        },
        [visibleThreads, activeThread?.threadId, setActiveThreadId]
    );

    return { isVisible, showMessenger, hideMessenger };
};
