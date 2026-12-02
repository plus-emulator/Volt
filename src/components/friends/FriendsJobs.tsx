import { AddLinkEventTracker, ILinkEventTracker, RemoveLinkEventTracker } from '@volt/renderer';
import { FC, useEffect, useEffectEvent } from 'react';
import { useFriends, useFriendsListWindow, useMessenger, useMessengerWindow } from '../../hooks';
import { useFriendsWindowsStore } from '../../state/friendsWindows';
import { resetStores } from '../../state/resetStores';

const FriendsLinks: FC<{}> = () => {
    const { requestFriend = null, getFriend } = useFriends();
    const { getMessageThread } = useMessenger();
    const list = useFriendsListWindow();
    const messenger = useMessengerWindow();

    const onFriendsLink = useEffectEvent((url: string) => {
        const parts = url.split('/');

        if (parts.length < 2) return;

        switch (parts[1]) {
            case 'show':
                list.changeVisibility(true);
                return;
            case 'hide':
                list.changeVisibility(false);
                return;
            case 'toggle':
                list.changeVisibility(!list.isVisible);
                return;
            case 'search':
                // Friend bar search icon: opens the list on its search tab, closes it when already there.
                if (list.isVisible && list.activePanel === 'search') {
                    list.changeVisibility(false);
                    return;
                }
                list.changePanel('search');
                list.changeVisibility(true);
                return;
            case 'request':
                if (parts.length < 4) return;

                requestFriend(parseInt(parts[2]), parts[3]);
        }
    });

    const onMessengerLink = useEffectEvent((url: string) => {
        const parts = url.split('/');
        if (parts.length !== 2) return;
        if (parts[1] === 'open') messenger.showMessenger();
        else if (parts[1] === 'toggle') {
            if (messenger.isVisible) messenger.hideMessenger();
            else messenger.showMessenger();
        } else {
            const participantId = parseInt(parts[1]);
            if (!getFriend(participantId)) return;
            const thread = getMessageThread(participantId);
            if (thread) messenger.showMessenger(thread.threadId);
        }
    });

    useEffect(() => {
        const friendsTracker: ILinkEventTracker = { linkReceived: (url) => onFriendsLink(url), eventUrlPrefix: 'friends/' };
        const messengerTracker: ILinkEventTracker = { linkReceived: (url) => onMessengerLink(url), eventUrlPrefix: 'friends-messenger/' };

        AddLinkEventTracker(friendsTracker);
        AddLinkEventTracker(messengerTracker);

        return () => {
            RemoveLinkEventTracker(friendsTracker);
            RemoveLinkEventTracker(messengerTracker);
        };
    }, []);

    return null;
};

/** The friends links, also `friends/request/<id>/<name>` from the avatar menu of the room. They work once the friend settings arrived. */
export const FriendsJobs: FC<{}> = () => {
    const { settings = null } = useFriends();

    useEffect(() => () => resetStores(useFriendsWindowsStore), []);

    return settings ? <FriendsLinks /> : null;
};
