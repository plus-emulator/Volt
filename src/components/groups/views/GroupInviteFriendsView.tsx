import { GroupInvitationSentEvent, InviteUserToGroupComposer } from '@volt/renderer';
import { CSSProperties, FC, useMemo, useState } from 'react';
import { GetUserProfile, LocalizeText, SendMessageComposer } from '../../../api';
import { LayoutHabboFaceView, VoltCardHeaderView, VoltCardView } from '../../../common';
import { AirSkinButton } from '../../../common/air/AirSkinButton';
import { useFriendsState, useMessageEvent } from '../../../hooks';
import { useGroupsWindowStore } from '../../../state';
import { GroupSearchBox, GroupText, GroupWindowTitle } from './GroupNativeLayout';

const PAGE_SIZE = 50;

type InviteState = 'sending' | 'sent';

interface GroupInviteFriendsViewProps {
    groupId: number;
    groupName: string;
}

/** AIR 44 group_invite_friends: the user's own friend list, each friend with an Invite button. */
export const GroupInviteFriendsView: FC<GroupInviteFriendsViewProps> = ({ groupId, groupName }) => {
    const { friends = [] } = useFriendsState();
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(0);
    const [invites, setInvites] = useState<Map<number, InviteState>>(new Map());

    const matches = useMemo(() => {
        const query = search.trim().toLowerCase();

        return friends.filter((friend) => friend.name.toLowerCase().includes(query)).sort((a, b) => a.name.localeCompare(b.name));
    }, [friends, search]);

    const pageCount = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
    const shownPage = Math.min(page, pageCount - 1);
    const shown = matches.slice(shownPage * PAGE_SIZE, (shownPage + 1) * PAGE_SIZE);

    const setInvite = (userId: number, state: InviteState) =>
        setInvites((current) => {
            const next = new Map(current);

            if (state) next.set(userId, state);
            else next.delete(userId);

            return next;
        });

    useMessageEvent<GroupInvitationSentEvent>(GroupInvitationSentEvent, (event) => {
        const parser = event.getParser();

        if (parser.groupId !== groupId || !invites.has(parser.userId)) return;

        setInvite(parser.userId, parser.resultCode === 0 || parser.resultCode === 12 ? 'sent' : null);
    });

    const invite = (userId: number) => {
        setInvite(userId, 'sending');
        SendMessageComposer(new InviteUserToGroupComposer(groupId, userId));
    };

    const inviteCaption = (state: InviteState) =>
        LocalizeText(state === 'sent' ? 'groups.invite_friends.sent' : state === 'sending' ? 'groups.invite_friends.sending' : 'groups.invite_friends.invite');

    return (
        <VoltCardView
            aria-label={LocalizeText('groups.invite_friends.title')}
            className="volt-group-invite-friends"
            frameStyle={3}
            isResizable={false}
            role="dialog"
            uniqueKey="group-invite-friends"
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
                <div className="volt-group-invite-friends__rows">
                    {shown.map((friend) => (
                        <div key={friend.id} className="volt-group-invite-friends__row air-border-filled">
                            <div className="volt-group-invite-friends__face" onClick={() => GetUserProfile(friend.id)}>
                                <LayoutHabboFaceView figure={friend.figure} />
                            </div>
                            <GroupText background={0xffffff} height={19} overrides={{ bold: true }} text={friend.name} width={163} x={56} y={17} />
                            <AirSkinButton
                                caption={inviteCaption(invites.get(friend.id))}
                                className="volt-group-invite-friends__invite"
                                disabled={invites.has(friend.id)}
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
            <GroupText
                align="center"
                overrides={{ color: 0x626457 }}
                text={LocalizeText('groups.invite_friends.page', ['page', 'pages'], [String(shownPage + 1), String(pageCount)])}
                width={158}
                x={107}
                y={403}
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
