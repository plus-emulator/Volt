import { createVoltStore } from './createVoltStore';

export interface InviteFriendsTarget {
    groupId: number;
    groupName: string;
}

/** The group windows other parts open, and the pending group invitation count the toolbar and me menu show. */
interface GroupsWindowState {
    isCreatorVisible: boolean;
    isCreatedVisible: boolean;
    isOverviewVisible: boolean;
    /** The overview list: 0 all my groups, 1 own, 2 administrated, 3 invites, 4 trending, 5 new. */
    overviewList: number;
    isInvitationSettingsVisible: boolean;
    inviteFriends: InviteFriendsTarget;
    invitationCount: number;
    setCreatorVisible: (isCreatorVisible: boolean) => void;
    setCreatedVisible: (isCreatedVisible: boolean) => void;
    setOverviewVisible: (isOverviewVisible: boolean) => void;
    openOverview: (showInvites: boolean) => void;
    setOverviewList: (overviewList: number) => void;
    setInvitationSettingsVisible: (isInvitationSettingsVisible: boolean) => void;
    openInviteFriends: (groupId: number, groupName: string) => void;
    closeInviteFriends: () => void;
    setInvitationCount: (invitationCount: number) => void;
}

export const useGroupsWindowStore = createVoltStore<GroupsWindowState>()((set) => ({
    isCreatorVisible: false,
    isCreatedVisible: false,
    isOverviewVisible: false,
    overviewList: 4,
    isInvitationSettingsVisible: false,
    inviteFriends: null,
    invitationCount: 0,
    setCreatorVisible: (isCreatorVisible: boolean) => set((state) => (state.isCreatorVisible === isCreatorVisible ? state : { isCreatorVisible })),
    setCreatedVisible: (isCreatedVisible: boolean) => set((state) => (state.isCreatedVisible === isCreatedVisible ? state : { isCreatedVisible })),
    setOverviewVisible: (isOverviewVisible: boolean) => set((state) => (state.isOverviewVisible === isOverviewVisible ? state : { isOverviewVisible })),
    openOverview: (showInvites: boolean) => set((state) => ({ isOverviewVisible: true, overviewList: showInvites ? 3 : state.overviewList })),
    setOverviewList: (overviewList: number) => set((state) => (state.overviewList === overviewList ? state : { overviewList })),
    setInvitationSettingsVisible: (isInvitationSettingsVisible: boolean) =>
        set((state) => (state.isInvitationSettingsVisible === isInvitationSettingsVisible ? state : { isInvitationSettingsVisible })),
    openInviteFriends: (groupId: number, groupName: string) => set({ inviteFriends: { groupId, groupName } }),
    closeInviteFriends: () => set({ inviteFriends: null }),
    setInvitationCount: (invitationCount: number) => set((state) => (state.invitationCount === invitationCount ? state : { invitationCount }))
}));
