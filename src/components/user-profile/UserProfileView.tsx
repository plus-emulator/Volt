import { GetSessionDataManager } from '@volt/renderer';
import { FC, useState } from 'react';
import { CreateLinkEvent, GetUserProfile, IsTouchLayout, LocalizeText, localizeWithFallback, SanitizeHtml, useVoltLayout } from '../../api';
import { frankStop } from '../../assets/images/user-profile';
import { VoltCardHeaderView, VoltCardView } from '../../common';
import { useIsUserBlocked, useNotification } from '../../hooks';
import { useUserProfileStore } from '../../state';
import { GroupsContainerView } from './GroupsContainerView';
import { UserContainerView } from './UserContainerView';
import '../../css/touch/TouchUserProfile.css';

/** The extended profile window. The profile packets that open it run in `UserProfileJobs`. */
export const UserProfileView: FC<{}> = () => {
    const isTouch = IsTouchLayout(useVoltLayout());
    const section = useUserProfileStore((state) => state.section);
    const setSection = useUserProfileStore((state) => state.setSection);
    const userProfile = useUserProfileStore((state) => state.userProfile);
    const userBadges = useUserProfileStore((state) => state.userBadges);
    const userRelationships = useUserProfileStore((state) => state.userRelationships);
    const [windowPosition, setWindowPosition] = useState<{ x: number; y: number } | null>(null);
    // Official ExtendedProfileWindowCtrl: block_button / blocked_container run off the session
    // block list (BlockedUsersManager), not off the ignore list.
    const isBlocked = useIsUserBlocked(userProfile?.id ?? -1);
    const { showConfirm = null } = useNotification();

    const onClose = () => useUserProfileStore.getState().close();

    // Official blockUser / unblockUser by user id, each behind its confirm
    // (extendedprofile.block_player / unblock_player).
    const toggleBlock = () => {
        if (!userProfile) return;

        const userId = userProfile.id;
        const key = isBlocked ? 'extendedprofile.unblock_player' : 'extendedprofile.block_player';
        const apply = () => (isBlocked ? GetSessionDataManager().unblockUser(userId) : GetSessionDataManager().blockUser(userId));

        showConfirm(
            // The pack stores the line breaks as literal "\n".
            localizeWithFallback(`${key}.desc`, isBlocked ? 'Unblock this user?' : 'Block this user?').replace(/\\n/g, '\n'),
            apply,
            null,
            null,
            null,
            localizeWithFallback(`${key}.title`, isBlocked ? 'Unblock user' : 'Block user')
        );
    };

    const onLeaveGroup = () => {
        if (!userProfile || userProfile.id !== GetSessionDataManager().userId) return;

        GetUserProfile(userProfile.id);
    };

    const onOpenRooms = () => {
        if (!userProfile) return;

        CreateLinkEvent(`navigator/search/hotel_view/owner:${userProfile.username}`);
    };

    // The first profile opens in the middle of the screen; later ones keep the last position.
    if (userProfile && !windowPosition) setWindowPosition({ x: (window.innerWidth - 521) / 2, y: (window.innerHeight - 537) / 2 });

    if (!userProfile) return null;
    const isProfileHidden = userProfile.hasNativeProfileFields && userProfile.isHidden && userProfile.id !== GetSessionDataManager().userId;

    return (
        <VoltCardView className="volt-extended-profile-window" uniqueKey="volt-user-profile" frameStyle={3} isResizable={false} touchPresentation="full"
            initialPosition={windowPosition} onPositionChange={setWindowPosition} unconstrainedPosition>
            <VoltCardHeaderView headerText={LocalizeText('extendedprofile.caption')} onCloseClick={onClose} />
            {isTouch && !isBlocked && (
                <div className="volt-extended-profile-tabs">
                    <button type="button" aria-pressed={section === 'profile'} onClick={() => setSection('profile')}>{LocalizeText('extendedprofile.caption')}</button>
                    <button type="button" aria-pressed={section === 'groups'} onClick={() => setSection('groups')}>{localizeWithFallback('people.groups.title', 'Groups')}</button>
                </div>
            )}
            <div className="volt-extended-profile-window__content" data-section={section}>
                {isBlocked && (
                    // Official blocked_container: the drama text, whose "event:profile/unblock" link
                    // opens the unblock confirm (it carries no href, so it is never followed as a
                    // page), and Frank's stop sign.
                    <div className="volt-extended-profile__blocked-overlay">
                        <div
                            className="volt-extended-profile__blocked-text"
                            onClick={(event) => {
                                if (!(event.target as HTMLElement).closest('a')) return;

                                event.preventDefault();
                                toggleBlock();
                            }}
                        >
                            <div className="volt-extended-profile__blocked-copy" dangerouslySetInnerHTML={{
                                __html: SanitizeHtml(
                                    localizeWithFallback('extendedprofile.blocked', 'You are blocking this user. <a href="event:profile/unblock">Unblock</a>')
                                        .split(' href="event:profile/unblock"')
                                        .join('')
                                )
                            }} />
                        </div>
                        <img className="volt-extended-profile__blocked-frank" src={frankStop} alt="" draggable={false} />
                    </div>
                )}
                <UserContainerView
                    isTouch={isTouch}
                    userBadges={userBadges}
                    userProfile={userProfile}
                    userRelationships={userRelationships}
                    isBlocked={isBlocked}
                    onToggleBlock={toggleBlock}
                    onOpenRooms={onOpenRooms}
                    onClose={onClose}
                />
                <div className="volt-extended-profile-window__body">
                    {isProfileHidden ? (
                        <div className="volt-extended-profile__hidden-profile">
                            <p>{localizeWithFallback('profile.full_profile_hidden', 'The full profile of this user is hidden')}</p>
                        </div>
                    ) : <GroupsContainerView
                        isTouch={isTouch}
                        groups={userProfile.groups}
                        itsMe={userProfile.id === GetSessionDataManager().userId}
                        onLeaveGroup={onLeaveGroup}
                    />}
                </div>
            </div>
        </VoltCardView>
    );
};
