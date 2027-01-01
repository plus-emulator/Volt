import {
  encodeChangeGroupBadge,
  encodeChangeGroupColors,
  encodeChangeGroupIdentity,
  encodeChangeGroupRules,
  encodeChooseFavouriteGroup,
  encodeClearFavouriteGroup,
  encodeDeleteGroup,
  encodeFoundGroup,
  encodeJoinGroup,
  encodeRequestFoundingOptions,
  encodeRequestGroup,
  encodeRequestGroupBadges,
  encodeRequestGroupManagement,
  encodeRequestGroups,
  encodeRequestOwnGroups,
} from '@volt/protocol/panel-packets.ts';
import { encodeOpenProfile } from '@volt/protocol';
import {
  type BadgePiece,
  GROUP_ORDERS,
  type GroupManagement,
  type Groups,
  type GroupSearch,
  type NewGroup,
  type PlayerProfile,
  type Profile,
} from '@volt/world';
import { ADMINISTRATORS_DECORATE, GROUP_ACCESS_BY_NUMBER, GROUP_LISTS, MEMBERS_DECORATE } from './group-numbers.ts';
import { createApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';

const PAGE_SIZE = 20;
const UNUSED_REQUEST_ID = 0;
const NO_PART = 0;

const writePieces = (pieces: readonly BadgePiece[]): readonly number[] =>
  pieces
    .filter(({ partId }) => partId !== NO_PART)
    .flatMap(({ colorId, partId, position }) => [partId, colorId, position]);

interface GroupWorld {
  readonly groups: Groups;
  readonly profile: Profile;
}

export class GroupCommands {
  static readonly follow = createApplier<GroupCommands>({
    groupChanged: (groups, { groupId }) => groups.#refresh(groupId),
    groupMemberChanged: (groups, { groupId }) => groups.#refresh(groupId),
    groupMemberRefused: (groups, { groupId }) => groups.#refresh(groupId),
    groupMembershipRequested: (groups, { groupId }) => groups.#refresh(groupId),
    groupJoinRefused: (groups) => groups.#refreshFollowed(),
    favouriteGroupChanged: (groups, { accountId }) => {
      groups.#refreshFollowed();
      groups.#refreshProfile((shown) => shown.accountId === accountId);
    },
    ownGroupsListed: (groups) => groups.#refreshFollowed(),
    groupMemberRemoved: (groups, { groupId }) => {
      groups.#refresh(groupId);
      groups.#searchAgain();
    },
    groupInvitationAnswered: (groups) => {
      groups.#refreshFollowed();
      groups.#searchAgain();
    },
    groupInvitationChanged: (groups) => groups.#searchAgain(),
    groupDeleted: (groups, { groupId }) => {
      groups.#searchAgain();
      groups.#refreshProfile((shown) => shown.groups.some(({ id }) => id === groupId));
    },
    groupFounded: (groups) => groups.#searchAgain(),
  });
  readonly #groups: Groups;
  readonly #profile: Profile;
  readonly #send: PacketSender;
  readonly #followedIds: number[] = [];
  #lastSearch: GroupSearch | undefined;

  constructor({ groups, profile }: GroupWorld, send: PacketSender) {
    this.#groups = groups;
    this.#profile = profile;
    this.#send = send;
  }

  readonly follow = (groupId: number): void => {
    this.#followedIds.push(groupId);
    this.#describe(groupId);
  };

  readonly unfollow = (groupId: number): void => {
    const place = this.#followedIds.indexOf(groupId);
    if (place >= 0) this.#followedIds.splice(place, 1);
  };

  readonly search = (search: GroupSearch): void => {
    const { list, order, pageNumber, query } = search;
    this.#lastSearch = search;
    this.#send(
      encodeRequestGroups({
        requestId: UNUSED_REQUEST_ID,
        listNumber: GROUP_LISTS.indexOf(list),
        pageNumber,
        pageSize: PAGE_SIZE,
        query,
        order: GROUP_ORDERS.indexOf(order),
      }),
    );
  };

  readonly stopSearching = (): void => {
    this.#lastSearch = undefined;
    this.#groups.closePage();
  };

  readonly requestOwn = (): void => {
    this.#send(encodeRequestOwnGroups());
  };

  readonly requestRoomBadges = (): void => {
    this.#send(encodeRequestGroupBadges());
  };

  readonly prepareFounding = (): void => {
    this.#send(encodeRequestFoundingOptions());
  };

  readonly found = ({ badgePieces, ...group }: NewGroup): void => {
    this.#send(encodeFoundGroup({ ...group, badgeNumbers: writePieces(badgePieces) }));
    this.requestOwn();
  };

  readonly join = (groupId: number): void => {
    this.#send(encodeJoinGroup({ groupId }));
  };

  readonly changeFavourite = (groupId: number, isFavourite: boolean): void => {
    this.#send(isFavourite ? encodeChooseFavouriteGroup({ groupId }) : encodeClearFavouriteGroup());
  };

  readonly requestManagement = (groupId: number): void => {
    this.#send(encodeRequestGroupManagement({ groupId }));
  };

  readonly change = (group: GroupManagement): void => {
    const { canAdministratorsInvite, firstColorId, groupId, secondColorId } = group;
    this.#send(encodeChangeGroupIdentity(group));
    this.#send(encodeChangeGroupBadge({ groupId, badgeNumbers: writePieces(group.badgePieces) }));
    this.#send(encodeChangeGroupColors({ groupId, firstColorId, secondColorId }));
    this.#send(
      encodeChangeGroupRules({
        groupId,
        access: GROUP_ACCESS_BY_NUMBER.indexOf(group.access),
        decorators: group.canMembersDecorate ? MEMBERS_DECORATE : ADMINISTRATORS_DECORATE,
        canAdministratorsInvite,
      }),
    );
    this.requestManagement(groupId);
    this.#refresh(groupId);
  };

  readonly delete = (groupId: number): void => {
    this.#send(encodeDeleteGroup({ groupId }));
  };

  #describe(groupId: number): void {
    this.#send(encodeRequestGroup({ groupId, isOpening: false }));
  }

  #searchAgain(): void {
    if (this.#lastSearch) this.search(this.#lastSearch);
  }

  #refresh(groupId: number): void {
    if (this.#followedIds.includes(groupId)) this.#describe(groupId);
  }

  #refreshProfile(isOutdated: (shown: PlayerProfile) => boolean): void {
    const { shown } = this.#profile;
    if (shown && isOutdated(shown)) this.#send(encodeOpenProfile({ accountId: shown.accountId, canOpen: true }));
  }

  #refreshFollowed(): void {
    for (const groupId of new Set(this.#followedIds)) this.#describe(groupId);
  }
}
