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
    groupChanged: (groups) => groups.#refreshGroup(),
    groupMemberChanged: (groups) => groups.#refreshGroup(),
    groupMemberRefused: (groups) => groups.#refreshGroup(),
    groupMembershipRequested: (groups) => groups.#refreshGroup(),
    groupJoinRefused: (groups) => groups.#refreshGroup(),
    favouriteGroupChanged: (groups) => groups.#refreshGroup(),
    ownGroupsListed: (groups) => groups.#refreshGroup(),
    groupMemberRemoved: (groups) => groups.#refreshAll(),
    groupInvitationAnswered: (groups) => groups.#refreshAll(),
    groupInvitationChanged: (groups) => groups.#searchAgain(),
    groupDeleted: (groups) => groups.#searchAgain(),
    groupFounded: (groups) => groups.#searchAgain(),
  });
  readonly #groups: Groups;
  readonly #openGroup: OpenGroup;
  readonly #send: PacketSender;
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

  readonly describe = (groupId: number): void => {
    this.#send(encodeRequestGroup({ groupId, isOpening: false }));
  };

  readonly followRoomGroup = (groupId: number | undefined): void => {
    this.#groups.followRoomGroup(groupId);
    if (groupId !== undefined) this.describe(groupId);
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
    this.#refreshGroup();
  };

  readonly delete = (groupId: number): void => {
    this.#send(encodeDeleteGroup({ groupId }));
  };

  #openPart(wanted: WantedGroupPart): void {
    this.#openGroup.wantPart(wanted);
    this.#send(encodeRequestGroup({ groupId: wanted.groupId, isOpening: true }));
  }

  #refreshAll(): void {
    this.#refreshGroup();
    this.#searchAgain();
  }

  #searchAgain(): void {
    if (this.#groups.page && this.#lastSearch) this.search(this.#lastSearch);
  }

  #refreshGroup(): void {
    const shownId = this.#openGroup.details?.id ?? this.#groups.described?.id;
    for (const groupId of new Set([shownId, this.#groups.roomGroupId])) {
      if (groupId !== undefined) this.describe(groupId);
    }
  }
}
