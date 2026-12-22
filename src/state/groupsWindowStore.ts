import { GroupSummary } from '@volt/renderer';
import { createVoltStore } from './createVoltStore';

export interface InviteFriendsTarget {
    groupId: number;
    groupName: string;
}

export interface GroupInvitation {
    invitationId: number;
    roomId: number;
    group: GroupSummary;
}

export type FriendInviteState = 'sending' | 'sent';

export const friendInviteKey = (groupId: number, userId: number) => `${groupId}:${userId}`;

/** The group windows other parts open, the pending group invitation count the toolbar and me menu show, and the invitation answers all group windows share. */
interface GroupsWindowState {
    /** Counts the logins; the overview and the invitation popup start again with each one. */
    session: number;
    /** The last request to create a group, null while the creator is closed. */
    creatorRequest: object;
    /** The group of the "group created" window, 0 while it is closed. */
    createdGroupId: number;
    isOverviewVisible: boolean;
    /** The last request to open the overview; a new one also starts an overview that is already open again. */
    overviewRequest: { showInvites: boolean };
    /** The last request to open the invitation settings, null while they are closed. */
    invitationSettingsRequest: object;
    /** Who may invite the user, as the server saved it; -1 until the first answer. */
    invitationMode: number;
    /** A request or a save of the invitation mode waits for its answer. */
    isInvitationModePending: boolean;
    inviteFriends: InviteFriendsTarget;
    /** The friends the user invited, by `friendInviteKey`. */
    friendInvites: ReadonlyMap<string, FriendInviteState>;
    invitationCount: number;
    /** The invitation in the popup. */
    shownInvitation: GroupInvitation;
    /** Invitations whose answer is on its way. */
    pendingAnswers: ReadonlySet<number>;
    rejectAllPending: boolean;
    /** Counts the saves in the manage window that change how the group looks. */
    savedLooks: number;
    startSession: () => void;
    openCreator: () => void;
    closeCreator: () => void;
    setCreatedGroupId: (createdGroupId: number) => void;
    closeOverview: () => void;
    openOverview: (showInvites: boolean) => void;
    openInvitationSettings: () => void;
    closeInvitationSettings: () => void;
    setInvitationMode: (invitationMode: number) => void;
    setInvitationModePending: (isInvitationModePending: boolean) => void;
    openInviteFriends: (groupId: number, groupName: string) => void;
    closeInviteFriends: () => void;
    setFriendInvite: (groupId: number, userId: number, invite: FriendInviteState) => void;
    setInvitationCount: (invitationCount: number) => void;
    setShownInvitation: (shownInvitation: GroupInvitation) => void;
    setAnswerPending: (invitationId: number, isPending: boolean) => void;
    setRejectAllPending: (rejectAllPending: boolean) => void;
    addSavedLook: () => void;
}

export const isInvitationAnswerPending = (state: GroupsWindowState, invitationId: number) => state.rejectAllPending || state.pendingAnswers.has(invitationId);

export const useGroupsWindowStore = createVoltStore<GroupsWindowState>()((set) => ({
    session: 0,
    creatorRequest: null,
    createdGroupId: 0,
    isOverviewVisible: false,
    overviewRequest: null,
    invitationSettingsRequest: null,
    invitationMode: -1,
    isInvitationModePending: false,
    inviteFriends: null,
    friendInvites: new Map(),
    invitationCount: 0,
    shownInvitation: null,
    pendingAnswers: new Set(),
    rejectAllPending: false,
    savedLooks: 0,
    startSession: () =>
        set((state) => ({
            session: state.session + 1,
            isOverviewVisible: false,
            overviewRequest: null,
            invitationSettingsRequest: null,
            isInvitationModePending: false,
            inviteFriends: null,
            friendInvites: new Map(),
            invitationCount: 0,
            shownInvitation: null,
            pendingAnswers: new Set(),
            rejectAllPending: false
        })),
    openCreator: () => set({ creatorRequest: {} }),
    closeCreator: () => set({ creatorRequest: null }),
    setCreatedGroupId: (createdGroupId) => set({ createdGroupId }),
    closeOverview: () => set({ isOverviewVisible: false }),
    openOverview: (showInvites) => set({ isOverviewVisible: true, overviewRequest: { showInvites } }),
    openInvitationSettings: () => set({ invitationSettingsRequest: {} }),
    closeInvitationSettings: () => set({ invitationSettingsRequest: null }),
    setInvitationMode: (invitationMode) => set({ invitationMode }),
    setInvitationModePending: (isInvitationModePending) => set({ isInvitationModePending }),
    openInviteFriends: (groupId, groupName) =>
        set((state) => ({
            inviteFriends: { groupId, groupName },
            friendInvites: new Map([...state.friendInvites].filter(([key, invite]) => invite !== 'sent' || !key.startsWith(`${groupId}:`)))
        })),
    closeInviteFriends: () => set({ inviteFriends: null }),
    setFriendInvite: (groupId, userId, invite) =>
        set((state) => {
            const friendInvites = new Map(state.friendInvites);

            if (invite) friendInvites.set(friendInviteKey(groupId, userId), invite);
            else friendInvites.delete(friendInviteKey(groupId, userId));

            return { friendInvites };
        }),
    setInvitationCount: (invitationCount) => set((state) => (state.invitationCount === invitationCount ? state : { invitationCount })),
    setShownInvitation: (shownInvitation) => set({ shownInvitation }),
    setAnswerPending: (invitationId, isPending) =>
        set((state) => {
            const pendingAnswers = new Set(state.pendingAnswers);

            if (isPending) pendingAnswers.add(invitationId);
            else pendingAnswers.delete(invitationId);

            return { pendingAnswers };
        }),
    setRejectAllPending: (rejectAllPending) => set({ rejectAllPending }),
    addSavedLook: () => set((state) => ({ savedLooks: state.savedLooks + 1 }))
}));
