import { PacketWriter } from '../packet-writer.ts';

export const encodePong = (): Uint8Array<ArrayBuffer> => new PacketWriter(1726).finish();

export const encodeRequestEcho = (packet: { readonly number: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(963).writeInteger(packet.number).finish();

export const encodeEnterRoom = (packet: {
  readonly roomId: number;
  readonly password: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(3363).writeInteger(packet.roomId).writeString(packet.password).finish();

export const encodeEnterOpenedRoom = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(65442).writeInteger(packet.roomId).finish();

export const encodeLeaveRoom = (): Uint8Array<ArrayBuffer> => new PacketWriter(941).finish();

export const encodeSearchRooms = (packet: {
  readonly category: string;
  readonly query: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(361).writeString(packet.category).writeString(packet.query).finish();

export const encodeWalk = (packet: { readonly x: number; readonly y: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1106).writeInteger(packet.x).writeInteger(packet.y).finish();

export const encodeTurnTo = (packet: { readonly x: number; readonly y: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(254).writeInteger(packet.x).writeInteger(packet.y).finish();

export const encodeUseFurniture = (packet: {
  readonly furnitureId: number;
  readonly parameter: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3922).writeInteger(packet.furnitureId).writeInteger(packet.parameter).finish();

export const encodeUseWallFurniture = (packet: {
  readonly furnitureId: number;
  readonly parameter: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1840).writeInteger(packet.furnitureId).writeInteger(packet.parameter).finish();

export const encodePlaceFurniture = (packet: { readonly placement: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1301).writeString(packet.placement).finish();

export const encodeHangNote = (packet: {
  readonly furnitureId: number;
  readonly wallPosition: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(748).writeInteger(packet.furnitureId).writeString(packet.wallPosition).finish();

export const encodeMoveFurniture = (packet: {
  readonly furnitureId: number;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1988)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.rotation)
    .finish();

export const encodeMoveWallFurniture = (packet: {
  readonly furnitureId: number;
  readonly wallPosition: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1956).writeInteger(packet.furnitureId).writeString(packet.wallPosition).finish();

export const encodeApplyDecoration = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3600).writeInteger(packet.furnitureId).finish();

export const encodePickUpFurniture = (packet: {
  readonly category: number;
  readonly furnitureId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3222).writeInteger(packet.category).writeInteger(packet.furnitureId).finish();

export const encodePickUpQuestionedFurniture = (packet: {
  readonly category: number;
  readonly furnitureId: number;
  readonly isConfirmed: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3222)
    .writeInteger(packet.category)
    .writeInteger(packet.furnitureId)
    .writeBoolean(packet.isConfirmed)
    .finish();

export const encodeSay = (packet: {
  readonly text: string;
  readonly style: number;
  readonly trackingId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(91).writeString(packet.text).writeInteger(packet.style).writeInteger(packet.trackingId).finish();

export const encodeShout = (packet: { readonly text: string; readonly style: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3662).writeString(packet.text).writeInteger(packet.style).finish();

export const encodeWhisper = (packet: { readonly text: string; readonly style: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2587).writeString(packet.text).writeInteger(packet.style).finish();

export const encodeStartTyping = (): Uint8Array<ArrayBuffer> => new PacketWriter(2712).finish();

export const encodeStopTyping = (): Uint8Array<ArrayBuffer> => new PacketWriter(2006).finish();

export const encodeExpress = (packet: { readonly expression: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2475).writeInteger(packet.expression).finish();

export const encodeDance = (packet: { readonly dance: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(349).writeInteger(packet.dance).finish();

export const encodeShowSign = (packet: { readonly signNumber: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(68).writeInteger(packet.signNumber).finish();

export const encodeChangePosture = (packet: { readonly posture: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(241).writeInteger(packet.posture).finish();

export const encodeDropCarriedItem = (): Uint8Array<ArrayBuffer> => new PacketWriter(2688).finish();

export const encodeRequestPurse = (): Uint8Array<ArrayBuffer> => new PacketWriter(1474).finish();

export const encodeRequestFriends = (): Uint8Array<ArrayBuffer> => new PacketWriter(329).finish();

export const encodeRequestFriendRequests = (): Uint8Array<ArrayBuffer> => new PacketWriter(649).finish();

export const encodeRequestFriendship = (packet: { readonly playerName: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2188).writeString(packet.playerName).finish();

export const encodeAcceptFriendRequests = (packet: {
  readonly playerIds: readonly number[];
}): Uint8Array<ArrayBuffer> => new PacketWriter(1467).writeIntegerList(packet.playerIds).finish();

export const encodeDeclineFriendRequests = (packet: {
  readonly hasAll: boolean;
  readonly playerIds: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3667).writeBoolean(packet.hasAll).writeIntegerList(packet.playerIds).finish();

export const encodeRemoveFriends = (packet: { readonly friendIds: readonly number[] }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2852).writeIntegerList(packet.friendIds).finish();

export const encodeSearchPlayers = (packet: { readonly query: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1907).writeString(packet.query).finish();

export const encodeMeetPlayers = (): Uint8Array<ArrayBuffer> => new PacketWriter(2739).finish();

export const encodeFollowFriend = (packet: { readonly friendId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1834).writeInteger(packet.friendId).finish();

export const encodeChangeRelationship = (packet: {
  readonly friendId: number;
  readonly relationship: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3111).writeInteger(packet.friendId).writeInteger(packet.relationship).finish();

export const encodeSendPrivateMessage = (packet: {
  readonly friendId: number;
  readonly text: string;
  readonly confirmationId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(430)
    .writeInteger(packet.friendId)
    .writeString(packet.text)
    .writeInteger(packet.confirmationId)
    .finish();

export const encodeRequestPastMessages = (packet: {
  readonly friendId: number;
  readonly beforeMessageId: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3333).writeInteger(packet.friendId).writeString(packet.beforeMessageId).finish();

export const encodeInviteFriends = (packet: {
  readonly friendIds: readonly number[];
  readonly text: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1850).writeIntegerList(packet.friendIds).writeString(packet.text).finish();

export const encodeRequestPlayer = (): Uint8Array<ArrayBuffer> => new PacketWriter(1298).finish();

export const encodeRequestRoomDetails = (packet: {
  readonly roomId: number;
  readonly entering: number;
  readonly forwarding: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1431)
    .writeInteger(packet.roomId)
    .writeInteger(packet.entering)
    .writeInteger(packet.forwarding)
    .finish();

export const encodeRespectPlayer = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2743).writeInteger(packet.accountId).finish();

export const encodeGiveCarriedItem = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1609).writeInteger(packet.accountId).finish();

export const encodeChangeMotto = (packet: { readonly motto: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(693).writeString(packet.motto).finish();

export const encodeRequestIgnored = (): Uint8Array<ArrayBuffer> => new PacketWriter(380).finish();

export const encodeOpenProfile = (packet: {
  readonly accountId: number;
  readonly canOpen: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2482).writeInteger(packet.accountId).writeBoolean(packet.canOpen).finish();

export const encodeRequestRelationships = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3857).writeInteger(packet.accountId).finish();

export const encodeRequestBadges = (): Uint8Array<ArrayBuffer> => new PacketWriter(1703).finish();

export const encodeRequestRoomCategories = (): Uint8Array<ArrayBuffer> => new PacketWriter(3674).finish();

export const encodeRequestOwnRoomLimit = (): Uint8Array<ArrayBuffer> => new PacketWriter(1821).finish();

export const encodeCreateRoom = (packet: {
  readonly name: string;
  readonly description: string;
  readonly modelName: string;
  readonly category: number;
  readonly capacity: number;
  readonly tradePolicy: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(239)
    .writeString(packet.name)
    .writeString(packet.description)
    .writeString(packet.modelName)
    .writeInteger(packet.category)
    .writeInteger(packet.capacity)
    .writeInteger(packet.tradePolicy)
    .finish();

export const encodeAddFavourite = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1247).writeInteger(packet.roomId).finish();

export const encodeRemoveFavourite = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3350).writeInteger(packet.roomId).finish();

export const encodeChooseHomeRoom = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2920).writeInteger(packet.roomId).finish();

export const encodeThrowDice = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3038).writeInteger(packet.furnitureId).finish();

export const encodeClearDice = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3587).writeInteger(packet.furnitureId).finish();

export const encodeEnterGate = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1708).writeInteger(packet.furnitureId).finish();

export const encodeSendPluginMessage = (packet: {
  readonly name: string;
  readonly questionNumber: number;
  readonly content: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(4090)
    .writeString(packet.name)
    .writeInteger(packet.questionNumber)
    .writeLongString(packet.content)
    .finish();

export const encodeRequestBadgeParts = (): Uint8Array<ArrayBuffer> => new PacketWriter(1485).finish();

export const encodeSpinWheel = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(919).writeInteger(packet.furnitureId).finish();

export const encodeClickFurniture = (packet: {
  readonly furnitureId: number;
  readonly category: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3313).writeInteger(packet.furnitureId).writeInteger(packet.category).finish();

export const encodeClickAvatar = (packet: { readonly roomIndex: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3952).writeInteger(packet.roomIndex).finish();

export const encodeChooseMenuEntry = (packet: {
  readonly isForAvatar: boolean;
  readonly holderId: number;
  readonly entryId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3843)
    .writeBoolean(packet.isForAvatar)
    .writeInteger(packet.holderId)
    .writeInteger(packet.entryId)
    .finish();

export const encodeFollowRanking = (packet: {
  readonly rankingId: number;
  readonly revision: number;
  readonly variableId: string;
  readonly parts: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1978)
    .writeInteger(packet.rankingId)
    .writeInteger(packet.revision)
    .writeString(packet.variableId)
    .writeIntegerList(packet.parts)
    .finish();

export const encodeRequestPreferences = (): Uint8Array<ArrayBuffer> => new PacketWriter(328).finish();

export const encodeRequestSongs = (packet: { readonly songIds: readonly number[] }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(495).writeIntegerList(packet.songIds).finish();

export const encodeAddDisc = (packet: {
  readonly discId: number;
  readonly position: number;
}): Uint8Array<ArrayBuffer> => new PacketWriter(451).writeInteger(packet.discId).writeInteger(packet.position).finish();

export const encodeRemoveDisc = (packet: { readonly position: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1688).writeInteger(packet.position).finish();

export const encodeRequestPlaylist = (): Uint8Array<ArrayBuffer> => new PacketWriter(3948).finish();

export const encodeRequestDiscs = (): Uint8Array<ArrayBuffer> => new PacketWriter(3267).finish();

export const encodeRequestOfficialSong = (packet: { readonly code: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3566).writeString(packet.code).finish();

export const encodeRequestCurrentSong = (): Uint8Array<ArrayBuffer> => new PacketWriter(2384).finish();

export const encodeRequestEarnings = (): Uint8Array<ArrayBuffer> => new PacketWriter(3599).finish();

export const encodeRequestBlocked = (): Uint8Array<ArrayBuffer> => new PacketWriter(1811).finish();

export const encodeRequestClub = (packet: { readonly name: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(928).writeString(packet.name).finish();

export const encodeRequestClubOffers = (packet: { readonly windowId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3053).writeInteger(packet.windowId).finish();

export const encodeRequestClubGifts = (): Uint8Array<ArrayBuffer> => new PacketWriter(3623).finish();

export const encodeTakeClubGift = (packet: { readonly productCode: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2768).writeString(packet.productCode).finish();

export const encodeRequestPayday = (): Uint8Array<ArrayBuffer> => new PacketWriter(642).finish();

export const encodeRequestHotelPromotions = (): Uint8Array<ArrayBuffer> => new PacketWriter(2099).finish();

export const encodeRequestBonusRare = (): Uint8Array<ArrayBuffer> => new PacketWriter(478).finish();

export const encodeRequestTargetedOffer = (): Uint8Array<ArrayBuffer> => new PacketWriter(1032).finish();

export const encodeBuyTargetedOffer = (packet: {
  readonly offerId: number;
  readonly amount: number;
}): Uint8Array<ArrayBuffer> => new PacketWriter(1938).writeInteger(packet.offerId).writeInteger(packet.amount).finish();

export const encodeChangeTargetedOfferState = (packet: {
  readonly offerId: number;
  readonly trackingState: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3657).writeInteger(packet.offerId).writeInteger(packet.trackingState).finish();

export const encodeCountUnreadForums = (): Uint8Array<ArrayBuffer> => new PacketWriter(2867).finish();

export const encodeSendHabbicon = (packet: {
  readonly friendId: number;
  readonly habbiconId: number;
  readonly confirmationId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3761)
    .writeInteger(packet.friendId)
    .writeInteger(packet.habbiconId)
    .writeInteger(packet.confirmationId)
    .finish();

export const encodeRateRoom = (packet: { readonly rating: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(815).writeInteger(packet.rating).finish();

export const encodeToggleStaffPick = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(561).writeInteger(packet.roomId).finish();

export const encodeRequestNavigatorChoices = (): Uint8Array<ArrayBuffer> => new PacketWriter(103).finish();

export const encodeSaveSearch = (packet: {
  readonly category: string;
  readonly query: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(1534).writeString(packet.category).writeString(packet.query).finish();

export const encodeRememberNavigatorWindow = (packet: {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly isPaneOpen: boolean;
  readonly resultsMode: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2955)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.width)
    .writeInteger(packet.height)
    .writeBoolean(packet.isPaneOpen)
    .writeInteger(packet.resultsMode)
    .finish();

export const encodeForgetSearch = (packet: { readonly searchId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(19).writeInteger(packet.searchId).finish();

export const encodeFoldSection = (packet: { readonly code: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(246).writeString(packet.code).finish();

export const encodeUnfoldSection = (packet: { readonly code: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1143).writeString(packet.code).finish();

export const encodeChangeSectionView = (packet: {
  readonly code: string;
  readonly viewMode: number;
}): Uint8Array<ArrayBuffer> => new PacketWriter(822).writeString(packet.code).writeInteger(packet.viewMode).finish();

export const encodeCheckName = (packet: { readonly name: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3866).writeString(packet.name).finish();

export const encodeChangeName = (packet: { readonly name: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(998).writeString(packet.name).finish();

export const encodeRequestBadge = (packet: { readonly requestCode: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(105).writeString(packet.requestCode).finish();

export const encodeCheckBadgeRequest = (packet: { readonly requestCode: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1784).writeString(packet.requestCode).finish();

export const encodeChangeQueue = (packet: { readonly target: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2789).writeInteger(packet.target).finish();

export const encodeEnterSuggestedRoom = (packet: { readonly suggestion: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3579).writeString(packet.suggestion).finish();

export const encodeRequestCompetition = (): Uint8Array<ArrayBuffer> => new PacketWriter(3202).finish();

export const encodeSearchCompetitionRooms = (packet: {
  readonly competitionId: number;
  readonly page: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3731).writeInteger(packet.competitionId).writeInteger(packet.page).finish();
