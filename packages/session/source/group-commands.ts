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
import {
  type BadgePiece,
  GROUP_ORDERS,
  type GroupManagement,
  type Groups,
  type GroupSearch,
  type NewGroup,
  type OpenGroup,
  type WantedGroupPart,
  type WantedMembers,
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

export class GroupCommands {
  static readonly follow = createApplier<GroupCommands>({
    groupChanged: (groups, { groupId }) => groups.#refresh(groupId),
    groupMemberChanged: (groups, { groupId }) => groups.#refresh(groupId),
    groupMemberRefused: (groups, { groupId }) => groups.#refresh(groupId),
    groupMembershipRequested: (groups, { groupId }) => groups.#refresh(groupId),
    groupJoinRefused: (groups) => groups.#refreshFollowed(),
    favouriteGroupChanged: (groups) => groups.#refreshFollowed(),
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
    groupDeleted: (groups) => groups.#searchAgain(),
    groupFounded: (groups) => groups.#searchAgain(),
  });
  readonly #groups: Groups;
  readonly #openGroup: OpenGroup;
  readonly #send: PacketSender;
  readonly #followedIds: number[] = [];
  #lastSearch: GroupSearch | undefined;

  constructor({ groups, openGroup }: { readonly groups: Groups; readonly openGroup: OpenGroup }, send: PacketSender) {
    this.#groups = groups;
    this.#openGroup = openGroup;
    this.#send = send;
  }

  readonly open = (groupId: number): void => {
    this.#openPart({ groupId, part: 'summary' });
  };

  readonly openMembers = (wanted: WantedMembers): void => {
    this.#openPart({ ...wanted, part: 'members' });
  };

  readonly openManagement = (groupId: number): void => {
    this.#openPart({ groupId, part: 'management' });
  };

  readonly openInvitation = (groupId: number): void => {
    this.#openPart({ groupId, part: 'invitation' });
  };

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

  #openPart(wanted: WantedGroupPart): void {
    this.#openGroup.wantPart(wanted);
    this.#send(encodeRequestGroup({ groupId: wanted.groupId, isOpening: true }));
  }

  #describe(groupId: number): void {
    this.#send(encodeRequestGroup({ groupId, isOpening: false }));
  }

  #searchAgain(): void {
    if (this.#groups.page && this.#lastSearch) this.search(this.#lastSearch);
  }

  #refresh(groupId: number): void {
    if (this.#listRefreshedIds().has(groupId)) this.#describe(groupId);
  }

  #refreshFollowed(): void {
    for (const groupId of this.#listRefreshedIds()) this.#describe(groupId);
  }

  #listRefreshedIds(): ReadonlySet<number> {
    const openId = this.#openGroup.details?.id;
    return new Set(openId === undefined ? this.#followedIds : [...this.#followedIds, openId]);
  }
}
