import type { IUserCurrentBadgeData, RelationshipStatusInfoMessageParser, UserProfileParser } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

export type UserProfileSection = 'profile' | 'groups';

/** The open extended profile: the user, their badges and relationships, and the section shown on touch. `userProfile` is null while closed. */
interface UserProfileState {
    userProfile: UserProfileParser | null;
    userBadges: IUserCurrentBadgeData[];
    userRelationships: RelationshipStatusInfoMessageParser | null;
    section: UserProfileSection;
    showProfile: (userProfile: UserProfileParser) => void;
    setUserBadges: (userBadges: IUserCurrentBadgeData[]) => void;
    setUserRelationships: (userRelationships: RelationshipStatusInfoMessageParser) => void;
    setSection: (section: UserProfileSection) => void;
    close: () => void;
}

export const useUserProfileStore = createVoltStore<UserProfileState>()((set) => ({
    userProfile: null,
    userBadges: [],
    userRelationships: null,
    section: 'profile',
    showProfile: (userProfile: UserProfileParser) =>
        set((state) => (state.userProfile?.id === userProfile.id ? { userProfile } : { userProfile, section: 'profile', userBadges: [], userRelationships: null })),
    setUserBadges: (userBadges: IUserCurrentBadgeData[]) => set({ userBadges }),
    setUserRelationships: (userRelationships: RelationshipStatusInfoMessageParser) => set({ userRelationships }),
    setSection: (section: UserProfileSection) => set({ section }),
    close: () => set({ userProfile: null, userBadges: [], userRelationships: null })
}));
