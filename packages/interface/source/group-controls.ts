import type {
  BadgeKit,
  FoundingOptions,
  GroupInvitationPolicy,
  GroupInvitations,
  GroupManagement,
  GroupMembers,
  Groups,
  GroupsChange,
  GroupSearch,
  MemberFilter,
  MemberSearch,
  NewGroup,
  QuietPlace,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import type { ForumControls } from './forum-controls.ts';

interface GroupCommands {
  readonly follow: (groupId: number) => void;
  readonly unfollow: (groupId: number) => void;
  readonly search: (search: GroupSearch) => void;
  readonly stopSearching: () => void;
  readonly requestOwn: () => void;
  readonly requestRoomBadges: () => void;
  readonly prepareFounding: () => void;
  readonly found: (group: NewGroup) => void;
  readonly join: (groupId: number) => void;
  readonly changeFavourite: (groupId: number, isFavourite: boolean) => void;
  readonly requestManagement: (groupId: number) => void;
  readonly change: (group: GroupManagement) => void;
  readonly delete: (groupId: number) => void;
}

interface MemberCommands {
  readonly search: (search: MemberSearch) => void;
  readonly stopFollowing: () => void;
  readonly accept: (groupId: number, accountId: number) => void;
  readonly acceptAll: (groupId: number) => void;
  readonly decline: (groupId: number, accountId: number) => void;
  readonly promote: (groupId: number, accountId: number) => void;
  readonly demote: (groupId: number, accountId: number) => void;
  readonly askRemoval: (groupId: number, accountId: number) => void;
  readonly remove: (groupId: number, accountId: number) => void;
  readonly block: (groupId: number, accountId: number) => void;
  readonly unblock: (groupId: number, accountId: number) => void;
  readonly inviteFriend: (groupId: number, accountId: number) => void;
  readonly inviteAvatar: (accountId: number) => void;
  readonly cancelInvitation: (groupId: number, invitationId: number) => void;
  readonly answerInvitation: (invitationId: number, isAccepted: boolean) => void;
  readonly postponeInvitation: () => void;
  readonly quietInvitations: (place: QuietPlace | undefined) => void;
  readonly declineAllInvitations: () => void;
  readonly requestInvitationPolicy: () => void;
  readonly changeInvitationPolicy: (policy: GroupInvitationPolicy) => void;
}

export type WantedGroupPart =
  | { readonly groupId: number; readonly part: 'summary' | 'management' | 'invitation' }
  | { readonly groupId: number; readonly part: 'members'; readonly filter: MemberFilter };

type ClubNeed = Extract<GroupsChange, { kind: 'clubNeeded' }>['action'];

interface GroupWindows {
  readonly wanted: Accessor<WantedGroupPart | undefined>;
  readonly foundedId: Accessor<number | undefined>;
  readonly founding: Accessor<FoundingOptions | undefined>;
  readonly clubNeed: Accessor<ClubNeed | undefined>;
  readonly open: (groupId: number) => void;
  readonly openPart: (wanted: WantedGroupPart) => void;
  readonly close: () => void;
  readonly closeFounded: () => void;
  readonly closeFounding: () => void;
  readonly closeClubNeed: () => void;
}

export interface GroupControls {
  readonly groupMembers: GroupMembers;
  readonly groups: Groups;
  readonly windows: GroupWindows;
  readonly invitations: GroupInvitations;
  readonly commands: GroupCommands;
  readonly members: MemberCommands;
  readonly forums: ForumControls;
  readonly loadBadgeKit: () => Promise<BadgeKit>;
}

export const createGroupWindows = (groups: Groups): GroupWindows => {
  const [wanted, setWanted] = createSignal<WantedGroupPart>();
  const [foundedId, setFoundedId] = createSignal<number>();
  const [founding, setFounding] = createSignal<FoundingOptions>();
  const [clubNeed, setClubNeed] = createSignal<ClubNeed>();
  const open = (groupId: number): void => {
    setWanted({ groupId, part: 'summary' });
  };
  const closeFounded = (): void => {
    setFoundedId(undefined);
  };
  const close = (): void => {
    setWanted(undefined);
    closeFounded();
  };
  const closeFounding = (): void => {
    setFounding(undefined);
  };
  groups.subscribe((change) => {
    if (change?.kind === 'foundingOffered') setFounding(change.options);
    if (change?.kind === 'clubNeeded') setClubNeed(change.action);
    if (change?.kind !== 'founded') return;
    closeFounding();
    setFoundedId(change.groupId);
    open(change.groupId);
  });
  groups.subscribe((change) => {
    if (change?.kind === 'forgotten' && change.groupId === wanted()?.groupId) close();
  });
  return {
    wanted,
    foundedId,
    founding,
    clubNeed,
    open,
    openPart: (part) => {
      setWanted(part);
    },
    close,
    closeFounded,
    closeFounding,
    closeClubNeed: () => {
      setClubNeed(undefined);
    },
  };
};
