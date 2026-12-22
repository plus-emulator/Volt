import { InviteUserToGroupComposer } from '@volt/renderer';
import { CSSProperties, FC, useEffect, useMemo, useState } from 'react';
import { GetUserProfile, LocalizeText, SendMessageComposer } from '../../../api';
import { LayoutHabboFaceView, VoltCardHeaderView, VoltCardView } from '../../../common';
import { AirSkinButton } from '../../../common/air/AirSkinButton';
import { SubpixelText } from '../../../common/native-text/SubpixelText';
import { useFriendsState, useShownGroup } from '../../../hooks';
import { friendInviteKey, FriendInviteState, InviteFriendsTarget, useGroupsWindowStore } from '../../../state';
import { GROUP_SURFACE, GroupSearchBox, GroupText, GroupWindowTitle } from './GroupNativeLayout';

const PAGE_SIZE = 50;

/** AIR 44 group_invite_friends: the user's own friend list, each friend with an Invite button. */
export const GroupInviteFriendsView: FC<{ target: InviteFriendsTarget }> = ({ target }) => {
    const { groupId, groupName } = target;
    const { friends = [] } = useFriendsState();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const friendInvites = useGroupsWindowStore((state) => state.friendInvites);

    useShownGroup(groupId);

    useEffect(() => {
        setSearch('');
        setPage(0);
    }, [target]);

    const matches = useMemo(() => {
        const query = search.trim().toLowerCase();

        return friends
            .map((friend) => ({ friend, name: friend.name.toLowerCase() }))
            .filter(({ name }) => name.includes(query))
            .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
            .map(({ friend }) => friend);
    }, [friends, search]);

    const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
    const shownPage = Math.min(page, pageCount - 1);
    const shown = matches.slice(shownPage * PAGE_SIZE, (shownPage + 1) * PAGE_SIZE);

    const invite = (userId: number) => {
        useGroupsWindowStore.getState().setFriendInvite(groupId, userId, 'sending');
        SendMessageComposer(new InviteUserToGroupComposer(groupId, userId));
    };

    const inviteCaption = (state: FriendInviteState) =>
        LocalizeText(state === 'sent' ? 'groups.invite_friends.sent' : state === 'sending' ? 'groups.invite_friends.sending' : 'groups.invite_friends.invite');

    return (
        <VoltCardView
            aria-label={LocalizeText('groups.invite_friends.title')}
            className="volt-group-invite-friends"
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="group-invite-friends"
            activation={target}
        >
            <VoltCardHeaderView headerText="" onCloseClick={() => useGroupsWindowStore.getState().closeInviteFriends()} />
            <GroupWindowTitle title={LocalizeText('groups.invite_friends.title')} width={370} />
            <GroupText height={21} overrides={{ size: 14, bold: true }} text={groupName} width={342} x={15} y={46} />
            <GroupSearchBox
                maxLength={32}
                placeholder={LocalizeText('groups.invite_friends.search')}
                style={{ left: 15, top: 75 }}
                width={342}
                value={search}
                onChange={(value) => {
                    setSearch(value);
                    setPage(0);
                }}
            />
            <div className="volt-group-invite-friends__list air-border-filled" style={{ '--air-border-color': '#d6d7ce' } as CSSProperties}>
                <div key={`${shownPage}:${search}`} className="volt-group-invite-friends__rows">
                    {shown.map((friend) => (
                        <div key={friend.id} className="volt-group-invite-friends__row air-border-filled">
                            <div className="volt-group-invite-friends__face" onClick={() => GetUserProfile(friend.id)}>
                                <LayoutHabboFaceView figure={friend.figure} />
                            </div>
                            <GroupText background={0xffffff} height={19} overrides={{ bold: true }} text={friend.name} width={163} x={56} y={17} />
                            <AirSkinButton
                                caption={inviteCaption(friendInvites.get(friendInviteKey(groupId, friend.id)))}
                                className="volt-group-invite-friends__invite"
                                disabled={friendInvites.has(friendInviteKey(groupId, friend.id))}
                                height={26}
                                kind="shiny"
                                style={{ width: 80 }}
                                onClick={() => invite(friend.id)}
                            />
                        </div>
                    ))}
                </div>
                {shown.length === 0 && (
                    <GroupText
                        align="center"
                        background={0xd6d7ce}
                        overrides={{ color: 0x64665a }}
                        text={LocalizeText('groups.invite_friends.empty')}
                        width={314}
                        wrap
                        x={14}
                        y={119}
                    />
                )}
            </div>
            <AirSkinButton
                caption={LocalizeText('groups.previous')}
                className="volt-group-invite-friends__pager"
                disabled={shownPage === 0}
                height={27}
                kind="shiny"
                style={{ left: 15, top: 397, width: 86 }}
                onClick={() => setPage(shownPage - 1)}
            />
            <SubpixelText
                align="cell"
                background={GROUP_SURFACE}
                className="volt-group-invite-friends__page-text"
                color={0x626457}
                text={LocalizeText('groups.invite_friends.page', ['page', 'pages'], [String(shownPage + 1), String(pageCount)])}
                textStyle="u_regular"
                width={158}
            />
            <AirSkinButton
                caption={LocalizeText('groups.next')}
                className="volt-group-invite-friends__pager"
                disabled={shownPage >= pageCount - 1}
                height={27}
                kind="shiny"
                style={{ left: 271, top: 397, width: 86 }}
                onClick={() => setPage(shownPage + 1)}
            />
        </VoltCardView>
    );
};
