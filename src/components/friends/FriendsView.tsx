import { FC } from 'react';
import { createPortal } from 'react-dom';
import { useFriends } from '../../hooks';
import { usePlaceElement } from '../../shell/namedPlaces';
import { FriendBarView } from './views/friends-bar/FriendsBarView';
import { FriendsListView } from './views/friends-list/FriendsListView';
import { FriendsMessengerView } from './views/messenger/FriendsMessengerView';

export const FriendsView: FC<{}> = (props) => {
    const { settings = null, onlineFriends = [], requests = [] } = useFriends();
    const portalTarget = usePlaceElement('toolbar.friend-bar');

    if (!settings) return null;

    return (
        <>
            {portalTarget && createPortal(<FriendBarView onlineFriends={onlineFriends} requestsCount={requests.length} />, portalTarget)}
            <FriendsListView />
            <FriendsMessengerView />
        </>
    );
};
