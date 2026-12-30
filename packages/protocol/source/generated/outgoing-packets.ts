import { PacketWriter, type SpokenText } from '../packet-writer.ts';

import { type WiredContract, writeWiredContract } from '../wired-contract.ts';

import { type WiredScreen, writeWiredScreen } from '../wired-screen.ts';

export const encodePong = (): Uint8Array<ArrayBuffer> => new PacketWriter(1726).finish();

export const encodeRequestEcho = (packet: { readonly number: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(963).writeInteger(packet.number).finish();

export const encodeEnterRoom = (packet: {
  readonly roomId: number;
  readonly password: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(3363).writeInteger(packet.roomId).writeString(packet.password).finish();

export const encodeAnswerDoorbell = (packet: {
  readonly playerName: string;
  readonly isWelcome: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2026).writeString(packet.playerName).writeBoolean(packet.isWelcome).finish();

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

export const encodeRequestInventory = (): Uint8Array<ArrayBuffer> => new PacketWriter(308).finish();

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

export const encodeRequestCatalogue = (packet: { readonly mode: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(540).writeString(packet.mode).finish();

export const encodeOpenCataloguePage = (packet: {
  readonly pageId: number;
  readonly offerId: number;
  readonly mode: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3742).writeInteger(packet.pageId).writeInteger(packet.offerId).writeString(packet.mode).finish();

export const encodeRequestCatalogueOffer = (packet: { readonly offerId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2050).writeInteger(packet.offerId).finish();

export const encodeBuyOffer = (packet: {
  readonly pageId: number;
  readonly offerId: number;
  readonly request: string;
  readonly quantity: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3179)
    .writeInteger(packet.pageId)
    .writeInteger(packet.offerId)
    .writeString(packet.request)
    .writeInteger(packet.quantity)
    .finish();

export const encodeCheckProductClaim = (packet: { readonly claimName: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3178).writeString(packet.claimName).finish();

export const encodeClaimProduct = (packet: {
  readonly claimName: string;
  readonly choice: number;
}): Uint8Array<ArrayBuffer> => new PacketWriter(211).writeString(packet.claimName).writeInteger(packet.choice).finish();

export const encodeRedeemVoucher = (packet: { readonly code: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(588).writeString(packet.code).finish();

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

export const encodeKickPlayer = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(873).writeInteger(packet.accountId).finish();

export const encodeMutePlayer = (packet: {
  readonly accountId: number;
  readonly roomId: number;
  readonly minutes: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3043)
    .writeInteger(packet.accountId)
    .writeInteger(packet.roomId)
    .writeInteger(packet.minutes)
    .finish();

export const encodeBanPlayer = (packet: {
  readonly accountId: number;
  readonly roomId: number;
  readonly duration: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(22).writeInteger(packet.accountId).writeInteger(packet.roomId).writeString(packet.duration).finish();

export const encodeGiveRights = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1416).writeInteger(packet.accountId).finish();

export const encodeRemoveRights = (packet: { readonly accountIds: readonly number[] }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3904).writeIntegerList(packet.accountIds).finish();

export const encodeRequestIgnored = (): Uint8Array<ArrayBuffer> => new PacketWriter(380).finish();

export const encodeIgnorePlayer = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1505).writeInteger(packet.accountId).finish();

export const encodeStopIgnoring = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(207).writeInteger(packet.accountId).finish();

export const encodeStartTrade = (packet: { readonly roomIndex: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(432).writeInteger(packet.roomIndex).finish();

export const encodeOfferFurniture = (packet: { readonly furnitureIds: readonly number[] }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1228).writeIntegerList(packet.furnitureIds).finish();

export const encodeWithdrawFurniture = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2551).writeInteger(packet.furnitureId).finish();

export const encodeAcceptTrade = (): Uint8Array<ArrayBuffer> => new PacketWriter(3461).finish();

export const encodeReconsiderTrade = (): Uint8Array<ArrayBuffer> => new PacketWriter(2516).finish();

export const encodeConfirmTrade = (): Uint8Array<ArrayBuffer> => new PacketWriter(3901).finish();

export const encodeCancelTrade = (): Uint8Array<ArrayBuffer> => new PacketWriter(1294).finish();

export const encodeOpenProfile = (packet: {
  readonly accountId: number;
  readonly canOpen: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2482).writeInteger(packet.accountId).writeBoolean(packet.canOpen).finish();

export const encodeRequestRelationships = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3857).writeInteger(packet.accountId).finish();

export const encodeRequestWornBadges = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1088).writeInteger(packet.accountId).finish();

export const encodeRequestBadges = (): Uint8Array<ArrayBuffer> => new PacketWriter(1703).finish();

export const encodeWearBadges = (packet: { readonly codes: readonly string[] }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1066).writeNumberedStrings(packet.codes).finish();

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

export const encodeRequestRoomSettings = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1722).writeInteger(packet.roomId).finish();

export const encodeSaveRoomSettings = (packet: {
  readonly roomId: number;
  readonly name: string;
  readonly description: string;
  readonly access: number;
  readonly password: string;
  readonly capacity: number;
  readonly category: number;
  readonly tags: readonly string[];
  readonly tradePolicy: number;
  readonly canPetsEnter: boolean;
  readonly canPetsEat: boolean;
  readonly canWalkThrough: boolean;
  readonly hasHiddenWalls: boolean;
  readonly wallThickness: number;
  readonly floorThickness: number;
  readonly mutePolicy: number;
  readonly kickPolicy: number;
  readonly banPolicy: number;
  readonly floodFilter: number;
  readonly isDoorTileExit: boolean;
  readonly canFallAsleep: boolean;
  readonly secondsToSleep: number;
  readonly hasIdleKick: boolean;
  readonly secondsToIdleKick: number;
  readonly hasSilentPets: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1647)
    .writeInteger(packet.roomId)
    .writeString(packet.name)
    .writeString(packet.description)
    .writeInteger(packet.access)
    .writeString(packet.password)
    .writeInteger(packet.capacity)
    .writeInteger(packet.category)
    .writeStringList(packet.tags)
    .writeInteger(packet.tradePolicy)
    .writeBoolean(packet.canPetsEnter)
    .writeBoolean(packet.canPetsEat)
    .writeBoolean(packet.canWalkThrough)
    .writeBoolean(packet.hasHiddenWalls)
    .writeInteger(packet.wallThickness)
    .writeInteger(packet.floorThickness)
    .writeInteger(packet.mutePolicy)
    .writeInteger(packet.kickPolicy)
    .writeInteger(packet.banPolicy)
    .writeInteger(packet.floodFilter)
    .writeBoolean(packet.isDoorTileExit)
    .writeBoolean(packet.canFallAsleep)
    .writeInteger(packet.secondsToSleep)
    .writeBoolean(packet.hasIdleKick)
    .writeInteger(packet.secondsToIdleKick)
    .writeBoolean(packet.hasSilentPets)
    .finish();

export const encodeDeleteRoom = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2134).writeInteger(packet.roomId).finish();

export const encodeRequestRightsHolders = (): Uint8Array<ArrayBuffer> => new PacketWriter(2682).finish();

export const encodeRemoveAllRights = (): Uint8Array<ArrayBuffer> => new PacketWriter(2028).finish();

export const encodeRequestBannedPlayers = (): Uint8Array<ArrayBuffer> => new PacketWriter(2946).finish();

export const encodeLiftBan = (packet: {
  readonly accountId: number;
  readonly roomId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3682).writeInteger(packet.accountId).writeInteger(packet.roomId).finish();

export const encodeRequestFilteredWords = (): Uint8Array<ArrayBuffer> => new PacketWriter(2693).finish();

export const encodeChangeFilteredWord = (packet: {
  readonly roomId: number;
  readonly isFiltered: boolean;
  readonly word: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3575).writeInteger(packet.roomId).writeBoolean(packet.isFiltered).writeString(packet.word).finish();

export const encodeOpenNote = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2553).writeInteger(packet.furnitureId).finish();

export const encodeWriteNote = (packet: {
  readonly furnitureId: number;
  readonly color: string;
  readonly text: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3837).writeInteger(packet.furnitureId).writeString(packet.color).writeString(packet.text).finish();

export const encodeRemoveNote = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2288).writeInteger(packet.furnitureId).finish();

export const encodeOpenMoodLight = (): Uint8Array<ArrayBuffer> => new PacketWriter(1003).finish();

export const encodeChangeMoodLight = (packet: {
  readonly presetNumber: number;
  readonly coverage: number;
  readonly color: string;
  readonly intensity: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(936)
    .writeInteger(packet.presetNumber)
    .writeInteger(packet.coverage)
    .writeString(packet.color)
    .writeInteger(packet.intensity)
    .finish();

export const encodeSwitchMoodLight = (): Uint8Array<ArrayBuffer> => new PacketWriter(1583).finish();

export const encodeRedeemCredits = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2422).writeInteger(packet.furnitureId).finish();

export const encodeOpenGift = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3953).writeInteger(packet.furnitureId).finish();

export const encodeThrowDice = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3038).writeInteger(packet.furnitureId).finish();

export const encodeClearDice = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3587).writeInteger(packet.furnitureId).finish();

export const encodeEnterGate = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1708).writeInteger(packet.furnitureId).finish();

export const encodeChangeFigure = (packet: {
  readonly gender: string;
  readonly figure: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(3748).writeString(packet.gender).writeString(packet.figure).finish();

export const encodeRequestSavedFigures = (): Uint8Array<ArrayBuffer> => new PacketWriter(3197).finish();

export const encodeSaveFigure = (packet: {
  readonly slot: number;
  readonly figure: string;
  readonly gender: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(845).writeInteger(packet.slot).writeString(packet.figure).writeString(packet.gender).finish();

export const encodeRequestPets = (): Uint8Array<ArrayBuffer> => new PacketWriter(3145).finish();

export const encodeRequestBots = (): Uint8Array<ArrayBuffer> => new PacketWriter(1160).finish();

export const encodePlacePet = (packet: {
  readonly petId: number;
  readonly x: number;
  readonly y: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1054).writeInteger(packet.petId).writeInteger(packet.x).writeInteger(packet.y).finish();

export const encodeMovePet = (packet: {
  readonly petId: number;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2844)
    .writeInteger(packet.petId)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.rotation)
    .finish();

export const encodePickUpPet = (packet: { readonly petId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1687).writeInteger(packet.petId).finish();

export const encodeRequestPetCondition = (packet: { readonly petId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3312).writeInteger(packet.petId).finish();

export const encodeRequestPetTricks = (packet: { readonly petId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3099).writeInteger(packet.petId).finish();

export const encodeScratchPet = (packet: { readonly petId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2081).writeInteger(packet.petId).finish();

export const encodePlaceBot = (packet: {
  readonly botId: number;
  readonly x: number;
  readonly y: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3625).writeInteger(packet.botId).writeInteger(packet.x).writeInteger(packet.y).finish();

export const encodeMoveBot = (packet: {
  readonly roomIndex: number;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2152)
    .writeInteger(packet.roomIndex)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.rotation)
    .finish();

export const encodePickUpBot = (packet: { readonly botId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(486).writeInteger(packet.botId).finish();

export const encodeRequestBotSetting = (packet: {
  readonly botId: number;
  readonly setting: number;
}): Uint8Array<ArrayBuffer> => new PacketWriter(1871).writeInteger(packet.botId).writeInteger(packet.setting).finish();

export const encodeChangeBotSetting = (packet: {
  readonly botId: number;
  readonly setting: number;
  readonly value: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1465).writeInteger(packet.botId).writeInteger(packet.setting).writeString(packet.value).finish();

export const encodeRequestBreeds = (packet: { readonly productCode: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1113).writeString(packet.productCode).finish();

export const encodeCheckPetName = (packet: { readonly name: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1213).writeString(packet.name).finish();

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

export const encodePlaceWarehouseFurniture = (packet: {
  readonly pageId: number;
  readonly offerId: number;
  readonly variant: string;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly canHideRoom: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1442)
    .writeInteger(packet.pageId)
    .writeInteger(packet.offerId)
    .writeString(packet.variant)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.rotation)
    .writeBoolean(packet.canHideRoom)
    .finish();

export const encodeHangWarehouseFurniture = (packet: {
  readonly pageId: number;
  readonly offerId: number;
  readonly variant: string;
  readonly wallPosition: string;
  readonly canHideRoom: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1911)
    .writeInteger(packet.pageId)
    .writeInteger(packet.offerId)
    .writeString(packet.variant)
    .writeString(packet.wallPosition)
    .writeBoolean(packet.canHideRoom)
    .finish();

export const encodeRequestGroup = (packet: {
  readonly groupId: number;
  readonly isOpening: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1034).writeInteger(packet.groupId).writeBoolean(packet.isOpening).finish();

export const encodeRequestGroupFurniture = (packet: {
  readonly furnitureId: number;
  readonly groupId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3789).writeInteger(packet.furnitureId).writeInteger(packet.groupId).finish();

export const encodeRequestFoundingOptions = (): Uint8Array<ArrayBuffer> => new PacketWriter(2792).finish();

export const encodeRequestBadgeParts = (): Uint8Array<ArrayBuffer> => new PacketWriter(1485).finish();

export const encodeFoundGroup = (packet: {
  readonly name: string;
  readonly description: string;
  readonly roomId: number;
  readonly firstColorId: number;
  readonly secondColorId: number;
  readonly badgeNumbers: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2155)
    .writeString(packet.name)
    .writeString(packet.description)
    .writeInteger(packet.roomId)
    .writeInteger(packet.firstColorId)
    .writeInteger(packet.secondColorId)
    .writeIntegerList(packet.badgeNumbers)
    .finish();

export const encodeRequestGroupManagement = (packet: { readonly groupId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2036).writeInteger(packet.groupId).finish();

export const encodeChangeGroupIdentity = (packet: {
  readonly groupId: number;
  readonly name: string;
  readonly description: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1405).writeInteger(packet.groupId).writeString(packet.name).writeString(packet.description).finish();

export const encodeChangeGroupBadge = (packet: {
  readonly groupId: number;
  readonly badgeNumbers: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(375).writeInteger(packet.groupId).writeIntegerList(packet.badgeNumbers).finish();

export const encodeChangeGroupColors = (packet: {
  readonly groupId: number;
  readonly firstColorId: number;
  readonly secondColorId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(198)
    .writeInteger(packet.groupId)
    .writeInteger(packet.firstColorId)
    .writeInteger(packet.secondColorId)
    .finish();

export const encodeChangeGroupRules = (packet: {
  readonly groupId: number;
  readonly access: number;
  readonly decorators: number;
  readonly canAdministratorsInvite: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1954)
    .writeInteger(packet.groupId)
    .writeInteger(packet.access)
    .writeInteger(packet.decorators)
    .writeBoolean(packet.canAdministratorsInvite)
    .finish();

export const encodeDeleteGroup = (packet: { readonly groupId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1494).writeInteger(packet.groupId).finish();

export const encodeJoinGroup = (packet: { readonly groupId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2067).writeInteger(packet.groupId).finish();

export const encodeChooseFavouriteGroup = (packet: { readonly groupId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(422).writeInteger(packet.groupId).finish();

export const encodeClearFavouriteGroup = (): Uint8Array<ArrayBuffer> => new PacketWriter(1117).finish();

export const encodeRequestGroupMembers = (packet: {
  readonly groupId: number;
  readonly pageNumber: number;
  readonly query: string;
  readonly filter: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2700)
    .writeInteger(packet.groupId)
    .writeInteger(packet.pageNumber)
    .writeString(packet.query)
    .writeInteger(packet.filter)
    .finish();

export const encodeAcceptGroupMember = (packet: {
  readonly groupId: number;
  readonly accountId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2429).writeInteger(packet.groupId).writeInteger(packet.accountId).finish();

export const encodeDeclineGroupMember = (packet: {
  readonly groupId: number;
  readonly accountId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2297).writeInteger(packet.groupId).writeInteger(packet.accountId).finish();

export const encodePromoteGroupMember = (packet: {
  readonly groupId: number;
  readonly accountId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(766).writeInteger(packet.groupId).writeInteger(packet.accountId).finish();

export const encodeDemoteGroupMember = (packet: {
  readonly groupId: number;
  readonly accountId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2149).writeInteger(packet.groupId).writeInteger(packet.accountId).finish();

export const encodeCountMemberFurniture = (packet: {
  readonly groupId: number;
  readonly accountId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3686).writeInteger(packet.groupId).writeInteger(packet.accountId).finish();

export const encodeRemoveGroupMember = (packet: {
  readonly groupId: number;
  readonly accountId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2780).writeInteger(packet.groupId).writeInteger(packet.accountId).finish();

export const encodeRequestGroups = (packet: {
  readonly requestId: number;
  readonly listNumber: number;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly query: string;
  readonly order: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3873)
    .writeInteger(packet.requestId)
    .writeInteger(packet.listNumber)
    .writeInteger(packet.pageNumber)
    .writeInteger(packet.pageSize)
    .writeString(packet.query)
    .writeInteger(packet.order)
    .finish();

export const encodeRequestGroupBadges = (): Uint8Array<ArrayBuffer> => new PacketWriter(2578).finish();

export const encodeRequestOwnGroups = (): Uint8Array<ArrayBuffer> => new PacketWriter(3127).finish();

export const encodeAnswerGroupInvitation = (packet: {
  readonly invitationId: number;
  readonly answer: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2778).writeInteger(packet.invitationId).writeInteger(packet.answer).finish();

export const encodeDeclineGroupInvitations = (): Uint8Array<ArrayBuffer> => new PacketWriter(1616).finish();

export const encodeCancelGroupInvitation = (packet: {
  readonly groupId: number;
  readonly invitationId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2884).writeInteger(packet.groupId).writeInteger(packet.invitationId).finish();

export const encodeRequestGroupInvitationPolicy = (): Uint8Array<ArrayBuffer> => new PacketWriter(2119).finish();

export const encodeChangeGroupInvitationPolicy = (packet: { readonly policy: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1535).writeInteger(packet.policy).finish();

export const encodeInviteFriendToGroup = (packet: {
  readonly groupId: number;
  readonly accountId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2815).writeInteger(packet.groupId).writeInteger(packet.accountId).finish();

export const encodeInviteAvatarToGroup = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(4).writeInteger(packet.accountId).finish();

export const encodeChangeStackHeight = (packet: {
  readonly furnitureId: number;
  readonly height: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2673).writeInteger(packet.furnitureId).writeInteger(packet.height).finish();

export const encodeChangeWalkHeight = (packet: {
  readonly furnitureId: number;
  readonly height: number;
  readonly canWalkUnder: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2673)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.height)
    .writeBoolean(packet.canWalkUnder)
    .finish();

export const encodeNudgeStackHeight = (packet: {
  readonly furnitureId: number;
  readonly isDown: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3218).writeInteger(packet.furnitureId).writeBoolean(packet.isDown).finish();

export const encodeDressMannequin = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3121).writeInteger(packet.furnitureId).finish();

export const encodeNameMannequin = (packet: {
  readonly furnitureId: number;
  readonly name: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(457).writeInteger(packet.furnitureId).writeString(packet.name).finish();

export const encodeChangeGateFigure = (packet: {
  readonly furnitureId: number;
  readonly gender: string;
  readonly figure: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(389).writeInteger(packet.furnitureId).writeString(packet.gender).writeString(packet.figure).finish();

export const encodeChangeBackdrop = (packet: {
  readonly furnitureId: number;
  readonly hue: number;
  readonly saturation: number;
  readonly lightness: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1964)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.hue)
    .writeInteger(packet.saturation)
    .writeInteger(packet.lightness)
    .finish();

export const encodeChangeBillboard = (packet: {
  readonly furnitureId: number;
  readonly properties: readonly string[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(836).writeInteger(packet.furnitureId).writeStringList(packet.properties).finish();

export const encodeChangeHiddenArea = (packet: {
  readonly furnitureId: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly length: number;
  readonly isInvisible: boolean;
  readonly hasWallFurniture: boolean;
  readonly isInverted: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1868)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.width)
    .writeInteger(packet.length)
    .writeBoolean(packet.isInvisible)
    .writeBoolean(packet.hasWallFurniture)
    .writeBoolean(packet.isInverted)
    .finish();

export const encodeRecolorFurniture = (packet: {
  readonly furnitureId: number;
  readonly scope: number;
  readonly red: number;
  readonly green: number;
  readonly blue: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2402)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.scope)
    .writeInteger(packet.red)
    .writeInteger(packet.green)
    .writeInteger(packet.blue)
    .finish();

export const encodeAnswerFriendLock = (packet: {
  readonly furnitureId: number;
  readonly isConfirmed: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(90).writeInteger(packet.furnitureId).writeBoolean(packet.isConfirmed).finish();

export const encodeRequestCraftables = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1912).writeInteger(packet.furnitureId).finish();

export const encodeRequestRecipe = (packet: { readonly recipeCode: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3638).writeString(packet.recipeCode).finish();

export const encodeCountRecipes = (packet: {
  readonly furnitureId: number;
  readonly ingredientIds: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2157).writeInteger(packet.furnitureId).writeIntegerList(packet.ingredientIds).finish();

export const encodeCraft = (packet: {
  readonly furnitureId: number;
  readonly recipeCode: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1990).writeInteger(packet.furnitureId).writeString(packet.recipeCode).finish();

export const encodeCraftMixture = (packet: {
  readonly furnitureId: number;
  readonly ingredientIds: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2545).writeInteger(packet.furnitureId).writeIntegerList(packet.ingredientIds).finish();

export const encodeReleaseMysteryBox = (packet: { readonly ownerId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3806).writeInteger(packet.ownerId).finish();

export const encodeRequestVideos = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1586).writeInteger(packet.furnitureId).finish();

export const encodeChooseVideo = (packet: {
  readonly furnitureId: number;
  readonly videoId: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2644).writeInteger(packet.furnitureId).writeString(packet.videoId).finish();

export const encodeSkipVideo = (packet: {
  readonly furnitureId: number;
  readonly direction: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2930).writeInteger(packet.furnitureId).writeInteger(packet.direction).finish();

export const encodeOpenCamera = (packet: { readonly viewpoint: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2314).writeString(packet.viewpoint).finish();

export const encodeRequestPhoto = (packet: { readonly details: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2419).writeString(packet.details).finish();

export const encodeSaveRoomPicture = (packet: { readonly details: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(763).writeString(packet.details).finish();

export const encodeBuyPoster = (packet: { readonly printId: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1303).writeString(packet.printId).finish();

export const encodePublishPrint = (packet: { readonly printId: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(745).writeString(packet.printId).finish();

export const encodeUnpackGarment = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1870).writeInteger(packet.furnitureId).finish();

export const encodeSpinWheel = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(919).writeInteger(packet.furnitureId).finish();

export const encodeGiveOffer = (packet: {
  readonly pageId: number;
  readonly offerId: number;
  readonly request: string;
  readonly recipientName: string;
  readonly message: string;
  readonly boxTypeId: number;
  readonly boxNumber: number;
  readonly ribbonNumber: number;
  readonly isSenderShown: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2708)
    .writeInteger(packet.pageId)
    .writeInteger(packet.offerId)
    .writeString(packet.request)
    .writeString(packet.recipientName)
    .writeString(packet.message)
    .writeInteger(packet.boxTypeId)
    .writeInteger(packet.boxNumber)
    .writeInteger(packet.ribbonNumber)
    .writeBoolean(packet.isSenderShown)
    .finish();

export const encodeSaveWiredTrigger = (packet: {
  readonly furnitureId: number;
  readonly numbers: readonly number[];
  readonly text: string;
  readonly picks: readonly number[];
  readonly furnitureSources: readonly number[];
  readonly playerSources: readonly number[];
  readonly variableIds: readonly string[];
  readonly secondPicks: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3700)
    .writeInteger(packet.furnitureId)
    .writeIntegerList(packet.numbers)
    .writeString(packet.text)
    .writeIntegerList(packet.picks)
    .writeIntegerList(packet.furnitureSources)
    .writeIntegerList(packet.playerSources)
    .writeStringList(packet.variableIds)
    .writeIntegerList(packet.secondPicks)
    .finish();

export const encodeSaveWiredAction = (packet: {
  readonly furnitureId: number;
  readonly numbers: readonly number[];
  readonly text: string;
  readonly picks: readonly number[];
  readonly delay: number;
  readonly furnitureSources: readonly number[];
  readonly playerSources: readonly number[];
  readonly variableIds: readonly string[];
  readonly secondPicks: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3)
    .writeInteger(packet.furnitureId)
    .writeIntegerList(packet.numbers)
    .writeString(packet.text)
    .writeIntegerList(packet.picks)
    .writeInteger(packet.delay)
    .writeIntegerList(packet.furnitureSources)
    .writeIntegerList(packet.playerSources)
    .writeStringList(packet.variableIds)
    .writeIntegerList(packet.secondPicks)
    .finish();

export const encodeSaveWiredCondition = (packet: {
  readonly furnitureId: number;
  readonly numbers: readonly number[];
  readonly text: string;
  readonly picks: readonly number[];
  readonly quantifier: number;
  readonly furnitureSources: readonly number[];
  readonly playerSources: readonly number[];
  readonly variableIds: readonly string[];
  readonly secondPicks: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2507)
    .writeInteger(packet.furnitureId)
    .writeIntegerList(packet.numbers)
    .writeString(packet.text)
    .writeIntegerList(packet.picks)
    .writeInteger(packet.quantifier)
    .writeIntegerList(packet.furnitureSources)
    .writeIntegerList(packet.playerSources)
    .writeStringList(packet.variableIds)
    .writeIntegerList(packet.secondPicks)
    .finish();

export const encodeSaveWiredSelector = (packet: {
  readonly furnitureId: number;
  readonly numbers: readonly number[];
  readonly text: string;
  readonly picks: readonly number[];
  readonly isFilter: boolean;
  readonly isInverted: boolean;
  readonly furnitureSources: readonly number[];
  readonly playerSources: readonly number[];
  readonly variableIds: readonly string[];
  readonly secondPicks: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1403)
    .writeInteger(packet.furnitureId)
    .writeIntegerList(packet.numbers)
    .writeString(packet.text)
    .writeIntegerList(packet.picks)
    .writeBoolean(packet.isFilter)
    .writeBoolean(packet.isInverted)
    .writeIntegerList(packet.furnitureSources)
    .writeIntegerList(packet.playerSources)
    .writeStringList(packet.variableIds)
    .writeIntegerList(packet.secondPicks)
    .finish();

export const encodeSaveWiredAddon = (packet: {
  readonly furnitureId: number;
  readonly numbers: readonly number[];
  readonly text: string;
  readonly picks: readonly number[];
  readonly furnitureSources: readonly number[];
  readonly playerSources: readonly number[];
  readonly variableIds: readonly string[];
  readonly secondPicks: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(327)
    .writeInteger(packet.furnitureId)
    .writeIntegerList(packet.numbers)
    .writeString(packet.text)
    .writeIntegerList(packet.picks)
    .writeIntegerList(packet.furnitureSources)
    .writeIntegerList(packet.playerSources)
    .writeStringList(packet.variableIds)
    .writeIntegerList(packet.secondPicks)
    .finish();

export const encodeSaveWiredVariable = (packet: {
  readonly furnitureId: number;
  readonly numbers: readonly number[];
  readonly text: string;
  readonly picks: readonly number[];
  readonly furnitureSources: readonly number[];
  readonly playerSources: readonly number[];
  readonly variableIds: readonly string[];
  readonly secondPicks: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1502)
    .writeInteger(packet.furnitureId)
    .writeIntegerList(packet.numbers)
    .writeString(packet.text)
    .writeIntegerList(packet.picks)
    .writeIntegerList(packet.furnitureSources)
    .writeIntegerList(packet.playerSources)
    .writeStringList(packet.variableIds)
    .writeIntegerList(packet.secondPicks)
    .finish();

export const encodeRequestWiredVariables = (packet: {
  readonly knownVariables: ReadonlyMap<string, number>;
}): Uint8Array<ArrayBuffer> => new PacketWriter(2633).writeHashedIds(packet.knownVariables).finish();

export const encodeApplyWiredSnapshot = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(76).writeInteger(packet.furnitureId).finish();

export const encodeShareWiredAddons = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(209).writeInteger(packet.furnitureId).finish();

export const encodeCreateWiredKey = (packet: {
  readonly furnitureId: number;
  readonly isReadKey: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2179).writeInteger(packet.furnitureId).writeBoolean(packet.isReadKey).finish();

export const encodeWriteLabel = (packet: {
  readonly furnitureId: number;
  readonly text: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1463).writeInteger(packet.furnitureId).writeString(packet.text).finish();

export const encodeStyleLabel = (packet: {
  readonly furnitureId: number;
  readonly color: number;
  readonly audience: number;
  readonly isAlwaysOpen: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(131)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.color)
    .writeInteger(packet.audience)
    .writeBoolean(packet.isAlwaysOpen)
    .finish();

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

export const encodeRequestScreenSetup = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3069).writeInteger(packet.furnitureId).finish();

export const encodeSaveScreen = (packet: { readonly screen: WiredScreen }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3092).writeWith(writeWiredScreen, packet.screen).finish();

export const encodeAnswerScreen = (packet: {
  readonly furnitureId: number;
  readonly requestId: number;
  readonly input: string;
  readonly value: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1916)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.requestId)
    .writeString(packet.input)
    .writeString(packet.value)
    .finish();

export const encodeCloseScreen = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2285).writeInteger(packet.furnitureId).finish();

export const encodeFinishSpeechCard = (packet: {
  readonly roomId: number;
  readonly speechId: number;
  readonly ending: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3993).writeInteger(packet.roomId).writeInteger(packet.speechId).writeInteger(packet.ending).finish();

export const encodeSkipCinematic = (): Uint8Array<ArrayBuffer> => new PacketWriter(681).finish();

export const encodeRequestLink = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1965).writeInteger(packet.furnitureId).finish();

export const encodeChooseLinkNetwork = (packet: {
  readonly furnitureId: number;
  readonly networkId: string;
  readonly isHearingOwnRoom: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3982)
    .writeInteger(packet.furnitureId)
    .writeString(packet.networkId)
    .writeBoolean(packet.isHearingOwnRoom)
    .finish();

export const encodeCreateLinkNetwork = (packet: {
  readonly furnitureId: number;
  readonly name: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2278).writeInteger(packet.furnitureId).writeString(packet.name).finish();

export const encodeRenameLinkNetwork = (packet: {
  readonly furnitureId: number;
  readonly networkId: string;
  readonly name: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2854)
    .writeInteger(packet.furnitureId)
    .writeString(packet.networkId)
    .writeString(packet.name)
    .finish();

export const encodeDeleteLinkNetwork = (packet: {
  readonly furnitureId: number;
  readonly networkId: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1223).writeInteger(packet.furnitureId).writeString(packet.networkId).finish();

export const encodeRequestLinkConnections = (packet: {
  readonly furnitureId: number;
  readonly networkId: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3329).writeInteger(packet.furnitureId).writeString(packet.networkId).finish();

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

export const encodeChangeVolumes = (packet: {
  readonly hotel: number;
  readonly furniture: number;
  readonly music: number;
  readonly wired: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1124)
    .writeInteger(packet.hotel)
    .writeInteger(packet.furniture)
    .writeInteger(packet.music)
    .writeInteger(packet.wired)
    .finish();

export const encodeIgnoreInvitations = (packet: { readonly isIgnoring: boolean }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3116).writeBoolean(packet.isIgnoring).finish();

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

export const encodeChangeInterfaceFlags = (packet: { readonly flags: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3451).writeInteger(packet.flags).finish();

export const encodeChooseOnlineNotice = (packet: { readonly choice: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3054).writeInteger(packet.choice).finish();

export const encodeRequestAchievements = (): Uint8Array<ArrayBuffer> => new PacketWriter(1429).finish();

export const encodeRequestQuests = (): Uint8Array<ArrayBuffer> => new PacketWriter(625).finish();

export const encodeStartNextQuest = (): Uint8Array<ArrayBuffer> => new PacketWriter(2684).finish();

export const encodeStartQuest = (packet: { readonly questId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(314).writeInteger(packet.questId).finish();

export const encodeCancelQuest = (packet: { readonly questId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(454).writeInteger(packet.questId).finish();

export const encodeClaimDailyTask = (packet: { readonly taskId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(4101).writeInteger(packet.taskId).finish();

export const encodeClaimTrackReward = (packet: {
  readonly trackId: string;
  readonly rewardId: string;
}): Uint8Array<ArrayBuffer> => new PacketWriter(1310).writeString(packet.trackId).writeString(packet.rewardId).finish();

export const encodeBuyPremium = (packet: { readonly trackId: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1785).writeString(packet.trackId).finish();

export const encodeRequestTalentTrack = (packet: { readonly name: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1055).writeString(packet.name).finish();

export const encodeOpenCalendarDoor = (packet: {
  readonly calendarName: string;
  readonly day: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2705).writeString(packet.calendarName).writeInteger(packet.day).finish();

export const encodeOpenCalendarDoorAsStaff = (packet: {
  readonly calendarName: string;
  readonly day: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3943).writeString(packet.calendarName).writeInteger(packet.day).finish();

export const encodeRequestBadgeRanking = (packet: {
  readonly scope: number;
  readonly rarity: number;
  readonly page: number;
  readonly pageSize: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2563)
    .writeInteger(packet.scope)
    .writeInteger(packet.rarity)
    .writeInteger(packet.page)
    .writeInteger(packet.pageSize)
    .finish();

export const encodeRequestEarnings = (): Uint8Array<ArrayBuffer> => new PacketWriter(3599).finish();

export const encodeClaimEarnings = (packet: { readonly category: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1671).writeByte(packet.category).finish();

export const encodeChooseBubbleStyle = (packet: {
  readonly styleId: number;
  readonly textSize: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2054).writeInteger(packet.styleId).writeInteger(packet.textSize).finish();

export const encodeChangeChatDisplay = (packet: {
  readonly hasOldChat: boolean;
  readonly mode: number;
  readonly bubbleWidth: number;
  readonly speed: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3231)
    .writeBoolean(packet.hasOldChat)
    .writeInteger(packet.mode)
    .writeInteger(packet.bubbleWidth)
    .writeInteger(packet.speed)
    .finish();

export const encodeSendReport = (packet: {
  readonly text: string;
  readonly topicId: number;
  readonly reportedId: number;
  readonly roomId: number;
  readonly evidence: readonly SpokenText[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3523)
    .writeString(packet.text)
    .writeInteger(packet.topicId)
    .writeInteger(packet.reportedId)
    .writeInteger(packet.roomId)
    .writeSpokenTexts(packet.evidence)
    .finish();

export const encodeWithdrawReport = (): Uint8Array<ArrayBuffer> => new PacketWriter(981).finish();

export const encodeSendBullyReport = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(796).writeInteger(packet.accountId).finish();

export const encodeRequestBlocked = (): Uint8Array<ArrayBuffer> => new PacketWriter(1811).finish();

export const encodeBlockPlayer = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3110).writeInteger(packet.accountId).finish();

export const encodeUnblockPlayer = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(436).writeInteger(packet.accountId).finish();

export const encodeSwitchRoomMute = (): Uint8Array<ArrayBuffer> => new PacketWriter(1577).finish();

export const encodeGiveUpRights = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1594).writeInteger(packet.roomId).finish();

export const encodeRequestOccupiedTiles = (): Uint8Array<ArrayBuffer> => new PacketWriter(3680).finish();

export const encodeSaveFloorPlan = (packet: {
  readonly heightmap: string;
  readonly doorX: number;
  readonly doorY: number;
  readonly doorRotation: number;
  readonly wallThickness: number;
  readonly floorThickness: number;
  readonly wallHeight: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(758)
    .writeString(packet.heightmap)
    .writeInteger(packet.doorX)
    .writeInteger(packet.doorY)
    .writeInteger(packet.doorRotation)
    .writeInteger(packet.wallThickness)
    .writeInteger(packet.floorThickness)
    .writeInteger(packet.wallHeight)
    .finish();

export const encodeWarnAsAmbassador = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2471).writeInteger(packet.accountId).finish();

export const encodeTakeReports = (packet: { readonly reportIds: readonly number[] }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1928).writeIntegerList(packet.reportIds).finish();

export const encodeReleaseReports = (packet: { readonly reportIds: readonly number[] }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2861).writeIntegerList(packet.reportIds).finish();

export const encodeCloseReports = (packet: {
  readonly verdict: number;
  readonly reportIds: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3497).writeInteger(packet.verdict).writeIntegerList(packet.reportIds).finish();

export const encodeRequestReportChat = (packet: { readonly reportId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(191).writeInteger(packet.reportId).finish();

export const encodeInspectPlayer = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(516).writeInteger(packet.accountId).finish();

export const encodeRequestPlayerChat = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(792).writeInteger(packet.accountId).finish();

export const encodeRequestPastVisits = (packet: { readonly accountId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1276).writeInteger(packet.accountId).finish();

export const encodeInspectRoom = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1317).writeInteger(packet.roomId).finish();

export const encodeRequestRoomChat = (packet: {
  readonly roomType: number;
  readonly roomId: number;
}): Uint8Array<ArrayBuffer> => new PacketWriter(407).writeInteger(packet.roomType).writeInteger(packet.roomId).finish();

export const encodeMessagePlayer = (packet: {
  readonly accountId: number;
  readonly text: string;
  readonly topicId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3198).writeInteger(packet.accountId).writeString(packet.text).writeInteger(packet.topicId).finish();

export const encodeCautionPlayer = (packet: {
  readonly accountId: number;
  readonly text: string;
  readonly topicId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1862).writeInteger(packet.accountId).writeString(packet.text).writeInteger(packet.topicId).finish();

export const encodeMutePlayerInHotel = (packet: {
  readonly accountId: number;
  readonly text: string;
  readonly topicId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2689).writeInteger(packet.accountId).writeString(packet.text).writeInteger(packet.topicId).finish();

export const encodeKickPlayerFromHotel = (packet: {
  readonly accountId: number;
  readonly text: string;
  readonly topicId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1008).writeInteger(packet.accountId).writeString(packet.text).writeInteger(packet.topicId).finish();

export const encodeBanPlayerFromHotel = (packet: {
  readonly accountId: number;
  readonly text: string;
  readonly topicId: number;
  readonly sanctionNumber: number;
  readonly isAvatarOnly: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1329)
    .writeInteger(packet.accountId)
    .writeString(packet.text)
    .writeInteger(packet.topicId)
    .writeInteger(packet.sanctionNumber)
    .writeBoolean(packet.isAvatarOnly)
    .finish();

export const encodeLockTrading = (packet: {
  readonly accountId: number;
  readonly text: string;
  readonly minutes: number;
  readonly topicId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2554)
    .writeInteger(packet.accountId)
    .writeString(packet.text)
    .writeInteger(packet.minutes)
    .writeInteger(packet.topicId)
    .finish();

export const encodeAddressRoom = (packet: { readonly tone: number; readonly text: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1828).writeInteger(packet.tone).writeString(packet.text).finish();

export const encodeCloseRoom = (packet: {
  readonly roomId: number;
  readonly locking: number;
  readonly renaming: number;
  readonly kicking: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3438)
    .writeInteger(packet.roomId)
    .writeInteger(packet.locking)
    .writeInteger(packet.renaming)
    .writeInteger(packet.kicking)
    .finish();

export const encodeRequestMarketplace = (): Uint8Array<ArrayBuffer> => new PacketWriter(3193).finish();

export const encodeSearchMarketOffers = (packet: {
  readonly lowestPrice: number;
  readonly highestPrice: number;
  readonly query: string;
  readonly order: number;
  readonly isCombined: boolean;
  readonly offerType: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(543)
    .writeInteger(packet.lowestPrice)
    .writeInteger(packet.highestPrice)
    .writeString(packet.query)
    .writeInteger(packet.order)
    .writeBoolean(packet.isCombined)
    .writeInteger(packet.offerType)
    .finish();

export const encodeBuyMarketOffer = (packet: { readonly offerId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1890).writeInteger(packet.offerId).finish();

export const encodeCancelMarketOffer = (packet: { readonly offerId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3144).writeInteger(packet.offerId).finish();

export const encodeRequestOwnMarketOffers = (): Uint8Array<ArrayBuffer> => new PacketWriter(1873).finish();

export const encodePlaceMarketOffer = (packet: {
  readonly price: number;
  readonly furnitureKind: number;
  readonly furnitureIds: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3860)
    .writeInteger(packet.price)
    .writeInteger(packet.furnitureKind)
    .writeIntegerList(packet.furnitureIds)
    .finish();

export const encodeCheckSelling = (): Uint8Array<ArrayBuffer> => new PacketWriter(3227).finish();

export const encodeRequestMarketHistory = (packet: {
  readonly furnitureKind: number;
  readonly typeId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(711).writeInteger(packet.furnitureKind).writeInteger(packet.typeId).finish();

export const encodeRequestClub = (packet: { readonly name: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(928).writeString(packet.name).finish();

export const encodeRequestClubOffers = (packet: { readonly windowId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3053).writeInteger(packet.windowId).finish();

export const encodeRequestClubGifts = (): Uint8Array<ArrayBuffer> => new PacketWriter(3623).finish();

export const encodeTakeClubGift = (packet: { readonly productCode: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2768).writeString(packet.productCode).finish();

export const encodeRequestPayday = (): Uint8Array<ArrayBuffer> => new PacketWriter(642).finish();

export const encodeRequestRecycler = (): Uint8Array<ArrayBuffer> => new PacketWriter(3998).finish();

export const encodeRequestRecyclerPrizes = (): Uint8Array<ArrayBuffer> => new PacketWriter(3339).finish();

export const encodeRecycle = (packet: { readonly furnitureIds: readonly number[] }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2923).writeIntegerList(packet.furnitureIds).finish();

export const encodeRequestWrappings = (): Uint8Array<ArrayBuffer> => new PacketWriter(3711).finish();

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

export const encodeRequestPromotableRooms = (): Uint8Array<ArrayBuffer> => new PacketWriter(210).finish();

export const encodeRequestEventCategories = (): Uint8Array<ArrayBuffer> => new PacketWriter(2280).finish();

export const encodeBuyRoomEvent = (packet: {
  readonly pageId: number;
  readonly offerId: number;
  readonly roomId: number;
  readonly name: string;
  readonly isExtending: boolean;
  readonly text: string;
  readonly categoryId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2264)
    .writeInteger(packet.pageId)
    .writeInteger(packet.offerId)
    .writeInteger(packet.roomId)
    .writeString(packet.name)
    .writeBoolean(packet.isExtending)
    .writeString(packet.text)
    .writeInteger(packet.categoryId)
    .finish();

export const encodeRequestForums = (packet: {
  readonly listNumber: number;
  readonly start: number;
  readonly count: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3549).writeInteger(packet.listNumber).writeInteger(packet.start).writeInteger(packet.count).finish();

export const encodeRequestForum = (packet: { readonly groupId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3683).writeInteger(packet.groupId).finish();

export const encodeRequestForumThreads = (packet: {
  readonly groupId: number;
  readonly start: number;
  readonly count: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(912).writeInteger(packet.groupId).writeInteger(packet.start).writeInteger(packet.count).finish();

export const encodeRequestForumMessages = (packet: {
  readonly groupId: number;
  readonly threadId: number;
  readonly start: number;
  readonly count: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2934)
    .writeInteger(packet.groupId)
    .writeInteger(packet.threadId)
    .writeInteger(packet.start)
    .writeInteger(packet.count)
    .finish();

export const encodePostInForum = (packet: {
  readonly groupId: number;
  readonly threadId: number;
  readonly title: string;
  readonly text: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3125)
    .writeInteger(packet.groupId)
    .writeInteger(packet.threadId)
    .writeString(packet.title)
    .writeString(packet.text)
    .finish();

export const encodeChangeForumThread = (packet: {
  readonly groupId: number;
  readonly threadId: number;
  readonly isPinned: boolean;
  readonly isLocked: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(145)
    .writeInteger(packet.groupId)
    .writeInteger(packet.threadId)
    .writeBoolean(packet.isPinned)
    .writeBoolean(packet.isLocked)
    .finish();

export const encodeModerateForumThread = (packet: {
  readonly groupId: number;
  readonly threadId: number;
  readonly visibility: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2363)
    .writeInteger(packet.groupId)
    .writeInteger(packet.threadId)
    .writeInteger(packet.visibility)
    .finish();

export const encodeModerateForumMessage = (packet: {
  readonly groupId: number;
  readonly threadId: number;
  readonly messageId: number;
  readonly visibility: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2436)
    .writeInteger(packet.groupId)
    .writeInteger(packet.threadId)
    .writeInteger(packet.messageId)
    .writeInteger(packet.visibility)
    .finish();

export const encodeMarkForumRead = (packet: {
  readonly forumCount: number;
  readonly groupId: number;
  readonly messageId: number;
  readonly isWholeForum: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3187)
    .writeInteger(packet.forumCount)
    .writeInteger(packet.groupId)
    .writeInteger(packet.messageId)
    .writeBoolean(packet.isWholeForum)
    .finish();

export const encodeCountUnreadForums = (): Uint8Array<ArrayBuffer> => new PacketWriter(2867).finish();

export const encodeChangeForumSettings = (packet: {
  readonly groupId: number;
  readonly readers: number;
  readonly repliers: number;
  readonly starters: number;
  readonly moderators: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1883)
    .writeInteger(packet.groupId)
    .writeInteger(packet.readers)
    .writeInteger(packet.repliers)
    .writeInteger(packet.starters)
    .writeInteger(packet.moderators)
    .finish();

export const encodeReportForumThread = (packet: {
  readonly groupId: number;
  readonly threadId: number;
  readonly topicId: number;
  readonly text: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1582)
    .writeInteger(packet.groupId)
    .writeInteger(packet.threadId)
    .writeInteger(packet.topicId)
    .writeString(packet.text)
    .finish();

export const encodeReportForumMessage = (packet: {
  readonly groupId: number;
  readonly threadId: number;
  readonly messageId: number;
  readonly topicId: number;
  readonly text: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(141)
    .writeInteger(packet.groupId)
    .writeInteger(packet.threadId)
    .writeInteger(packet.messageId)
    .writeInteger(packet.topicId)
    .writeString(packet.text)
    .finish();

export const encodeRequestHabbicons = (): Uint8Array<ArrayBuffer> => new PacketWriter(2564).finish();

export const encodeBuyHabbicon = (packet: { readonly habbiconId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1709).writeInteger(packet.habbiconId).finish();

export const encodeBuyHabbiconSet = (packet: { readonly setId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3613).writeInteger(packet.setId).finish();

export const encodeClaimHabbicon = (packet: { readonly habbiconId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(898).writeInteger(packet.habbiconId).finish();

export const encodeAddFavouriteHabbicon = (packet: { readonly habbiconId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3389).writeInteger(packet.habbiconId).finish();

export const encodeRemoveFavouriteHabbicon = (packet: { readonly habbiconId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2746).writeInteger(packet.habbiconId).finish();

export const encodeUseHabbicon = (packet: { readonly habbiconId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(852).writeInteger(packet.habbiconId).finish();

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

export const encodeRidePet = (packet: {
  readonly petId: number;
  readonly isMounting: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2138).writeInteger(packet.petId).writeBoolean(packet.isMounting).finish();

export const encodeToggleRidingPolicy = (packet: { readonly petId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2510).writeInteger(packet.petId).finish();

export const encodeTakeOffSaddle = (packet: { readonly petId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1374).writeInteger(packet.petId).finish();

export const encodeTreatPet = (packet: {
  readonly furnitureId: number;
  readonly petId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(633).writeInteger(packet.furnitureId).writeInteger(packet.petId).finish();

export const encodeToggleBreedingPermission = (packet: { readonly petId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1083).writeInteger(packet.petId).finish();

export const encodeBreedPlants = (packet: {
  readonly state: number;
  readonly petId: number;
  readonly partnerId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3656).writeInteger(packet.state).writeInteger(packet.petId).writeInteger(packet.partnerId).finish();

export const encodeMarkSeen = (packet: { readonly category: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3310).writeInteger(packet.category).finish();

export const encodeStartEffect = (packet: { readonly effectId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1042).writeInteger(packet.effectId).finish();

export const encodeWearEffect = (packet: { readonly effectId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3833).writeInteger(packet.effectId).finish();

export const encodeRateRoom = (packet: { readonly rating: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(815).writeInteger(packet.rating).finish();

export const encodeToggleStaffPick = (packet: { readonly roomId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(561).writeInteger(packet.roomId).finish();

export const encodeEditRoomEvent = (packet: {
  readonly roomId: number;
  readonly name: string;
  readonly text: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1542).writeInteger(packet.roomId).writeString(packet.name).writeString(packet.text).finish();

export const encodeStartPoll = (packet: { readonly pollId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1853).writeInteger(packet.pollId).finish();

export const encodeDeclinePoll = (packet: { readonly pollId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(651).writeInteger(packet.pollId).finish();

export const encodeAnswerPoll = (packet: {
  readonly pollId: number;
  readonly questionId: number;
  readonly answers: readonly string[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3554)
    .writeInteger(packet.pollId)
    .writeInteger(packet.questionId)
    .writeStringList(packet.answers)
    .finish();

export const encodeEnterRandomRoom = (): Uint8Array<ArrayBuffer> => new PacketWriter(3579).finish();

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

export const encodeKeepCameraStill = (packet: { readonly isStill: boolean }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1951).writeBoolean(packet.isStill).finish();

export const encodeUnpackPet = (packet: {
  readonly furnitureId: number;
  readonly name: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1920).writeInteger(packet.furnitureId).writeString(packet.name).finish();

export const encodeGivePetCarriedItem = (packet: { readonly petId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1216).writeInteger(packet.petId).finish();

export const encodeStartQuiz = (packet: { readonly code: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3338).writeString(packet.code).finish();

export const encodeAnswerQuiz = (packet: {
  readonly code: string;
  readonly answers: readonly number[];
}): Uint8Array<ArrayBuffer> => new PacketWriter(999).writeString(packet.code).writeIntegerList(packet.answers).finish();

export const encodeRequestWiredLoad = (): Uint8Array<ArrayBuffer> => new PacketWriter(2989).finish();

export const encodeRequestWiredFaults = (): Uint8Array<ArrayBuffer> => new PacketWriter(1909).finish();

export const encodeClearWiredFaults = (): Uint8Array<ArrayBuffer> => new PacketWriter(3688).finish();

export const encodeRequestRoomLog = (packet: {
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly level: number;
  readonly origin: number;
  readonly words: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(835)
    .writeInteger(packet.pageNumber)
    .writeInteger(packet.pageSize)
    .writeInteger(packet.level)
    .writeInteger(packet.origin)
    .writeString(packet.words)
    .finish();

export const encodeRequestWiredSettings = (): Uint8Array<ArrayBuffer> => new PacketWriter(537).finish();

export const encodeChangeWiredSettings = (packet: {
  readonly changers: number;
  readonly readers: number;
  readonly timeZone: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3390)
    .writeInteger(packet.changers)
    .writeInteger(packet.readers)
    .writeString(packet.timeZone)
    .finish();

export const encodeChangeWiredPreferences = (packet: {
  readonly hasWiredMenu: boolean;
  readonly hasWiredInspector: boolean;
  readonly isWiredPlayTest: boolean;
  readonly reservedNumber: number;
  readonly isWiredWhisperDisabled: boolean;
  readonly hasEveryWiredNotice: boolean;
  readonly wiredStyle: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1142)
    .writeBoolean(packet.hasWiredMenu)
    .writeBoolean(packet.hasWiredInspector)
    .writeBoolean(packet.isWiredPlayTest)
    .writeInteger(packet.reservedNumber)
    .writeBoolean(packet.isWiredWhisperDisabled)
    .writeBoolean(packet.hasEveryWiredNotice)
    .writeString(packet.wiredStyle)
    .finish();

export const encodeReloadRoom = (packet: { readonly isRollingBack: boolean }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2953).writeBoolean(packet.isRollingBack).finish();

export const encodeRequestHolders = (packet: { readonly variableId: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1670).writeString(packet.variableId).finish();

export const encodeClearVariable = (packet: { readonly variableId: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1940).writeString(packet.variableId).finish();

export const encodeRequestHoldings = (packet: {
  readonly variableId: string;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly order: number;
  readonly holderType: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2637)
    .writeString(packet.variableId)
    .writeInteger(packet.pageNumber)
    .writeInteger(packet.pageSize)
    .writeInteger(packet.order)
    .writeInteger(packet.holderType)
    .finish();

export const encodeRequestPlayerHoldings = (packet: {
  readonly holderType: number;
  readonly accountId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(530).writeInteger(packet.holderType).writeInteger(packet.accountId).finish();

export const encodeChangePlayerHolding = (packet: {
  readonly holderType: number;
  readonly accountId: number;
  readonly variableId: string;
  readonly value: number;
  readonly change: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1368)
    .writeInteger(packet.holderType)
    .writeInteger(packet.accountId)
    .writeString(packet.variableId)
    .writeInteger(packet.value)
    .writeInteger(packet.change)
    .finish();

export const encodeInspectWiredObject = (packet: {
  readonly holder: number;
  readonly objectId: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2160).writeInteger(packet.holder).writeInteger(packet.objectId).finish();

export const encodeChangeWiredValue = (packet: {
  readonly holder: number;
  readonly objectId: number;
  readonly variableId: string;
  readonly value: number;
  readonly change: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3393)
    .writeInteger(packet.holder)
    .writeInteger(packet.objectId)
    .writeString(packet.variableId)
    .writeInteger(packet.value)
    .writeInteger(packet.change)
    .finish();

export const encodeOpenChest = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2502).writeInteger(packet.furnitureId).finish();

export const encodeCloseChest = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1235).writeInteger(packet.furnitureId).finish();

export const encodeStartDeposit = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2409).writeInteger(packet.furnitureId).finish();

export const encodeEmptyChest = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2744).writeInteger(packet.furnitureId).finish();

export const encodeWithdrawChestFurniture = (packet: {
  readonly furnitureId: number;
  readonly isWall: boolean;
  readonly typeId: number;
  readonly posterId: string;
  readonly amount: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(28)
    .writeInteger(packet.furnitureId)
    .writeBoolean(packet.isWall)
    .writeInteger(packet.typeId)
    .writeString(packet.posterId)
    .writeInteger(packet.amount)
    .finish();

export const encodeWithdrawChestCredits = (packet: {
  readonly furnitureId: number;
  readonly credits: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(511).writeInteger(packet.furnitureId).writeInteger(packet.credits).finish();

export const encodeChangeChestSafety = (packet: {
  readonly furnitureId: number;
  readonly isLocked: boolean;
  readonly isLockedOnLeaving: boolean;
  readonly capacity: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3296)
    .writeInteger(packet.furnitureId)
    .writeBoolean(packet.isLocked)
    .writeBoolean(packet.isLockedOnLeaving)
    .writeInteger(packet.capacity)
    .finish();

export const encodeChangeChestSettings = (packet: {
  readonly furnitureId: number;
  readonly name: string;
  readonly description: string;
  readonly canEveryoneOpen: boolean;
  readonly canEveryoneDonate: boolean;
  readonly lidMode: number;
  readonly previewMode: number;
  readonly previewAmount: number;
  readonly isWired: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3431)
    .writeInteger(packet.furnitureId)
    .writeString(packet.name)
    .writeString(packet.description)
    .writeBoolean(packet.canEveryoneOpen)
    .writeBoolean(packet.canEveryoneDonate)
    .writeInteger(packet.lidMode)
    .writeInteger(packet.previewMode)
    .writeInteger(packet.previewAmount)
    .writeBoolean(packet.isWired)
    .finish();

export const encodeChangeChestNotices = (packet: {
  readonly furnitureId: number;
  readonly noticeMode: number;
  readonly hasFullNotice: boolean;
  readonly hasDonationNotice: boolean;
  readonly hasWithdrawalNotice: boolean;
  readonly hasEmptyNotice: boolean;
  readonly hasWiredNotice: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3939)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.noticeMode)
    .writeBoolean(packet.hasFullNotice)
    .writeBoolean(packet.hasDonationNotice)
    .writeBoolean(packet.hasWithdrawalNotice)
    .writeBoolean(packet.hasEmptyNotice)
    .writeBoolean(packet.hasWiredNotice)
    .finish();

export const encodeUpgradeChest = (packet: {
  readonly furnitureId: number;
  readonly steps: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2116).writeInteger(packet.furnitureId).writeInteger(packet.steps).finish();

export const encodeLockChests = (packet: {
  readonly isLocked: boolean;
  readonly isForEveryone: boolean;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3008).writeBoolean(packet.isLocked).writeBoolean(packet.isForEveryone).finish();

export const encodeChangeWiredOffer = (packet: {
  readonly isWithdrawal: boolean;
  readonly furnitureIds: readonly number[];
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2581).writeBoolean(packet.isWithdrawal).writeIntegerList(packet.furnitureIds).finish();

export const encodeAcceptWiredTrade = (packet: { readonly isFinal: boolean }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2421).writeBoolean(packet.isFinal).finish();

export const encodeCancelWiredTrade = (): Uint8Array<ArrayBuffer> => new PacketWriter(2726).finish();

export const encodeOpenContract = (packet: { readonly furnitureId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1355).writeInteger(packet.furnitureId).finish();

export const encodeSaveContract = (packet: { readonly contract: WiredContract }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(933).writeWith(writeWiredContract, packet.contract).finish();

export const encodeRequestRoomTransactions = (packet: {
  readonly pageSize: number;
  readonly pageNumber: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3716).writeInteger(packet.pageSize).writeInteger(packet.pageNumber).finish();

export const encodeRequestChestTransactions = (packet: {
  readonly furnitureId: number;
  readonly pageSize: number;
  readonly pageNumber: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2236)
    .writeInteger(packet.furnitureId)
    .writeInteger(packet.pageSize)
    .writeInteger(packet.pageNumber)
    .finish();

export const encodeRequestSandboxFurniture = (packet: {
  readonly isWall: boolean;
  readonly typeId: number;
  readonly posterId: string;
  readonly amount: number;
  readonly reason: string;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1377)
    .writeBoolean(packet.isWall)
    .writeInteger(packet.typeId)
    .writeString(packet.posterId)
    .writeInteger(packet.amount)
    .writeString(packet.reason)
    .finish();

export const encodeRequestSnowstorm = (): Uint8Array<ArrayBuffer> => new PacketWriter(1866).finish();

export const encodeJoinLobby = (): Uint8Array<ArrayBuffer> => new PacketWriter(2794).finish();

export const encodeLeaveLobby = (): Uint8Array<ArrayBuffer> => new PacketWriter(2339).finish();

export const encodeReportArenaLoaded = (packet: { readonly percentage: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(403).writeInteger(packet.percentage).finish();

export const encodeLeaveMatch = (): Uint8Array<ArrayBuffer> => new PacketWriter(2750).finish();

export const encodeSayInArena = (packet: { readonly text: string }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2917).writeString(packet.text).finish();

export const encodeRequestRematch = (): Uint8Array<ArrayBuffer> => new PacketWriter(259).finish();

export const encodeChooseGoal = (packet: {
  readonly x: number;
  readonly y: number;
  readonly turn: number;
  readonly subturn: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1483)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.turn)
    .writeInteger(packet.subturn)
    .finish();

export const encodeThrowAtTile = (packet: {
  readonly x: number;
  readonly y: number;
  readonly style: number;
  readonly turn: number;
  readonly subturn: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3076)
    .writeInteger(packet.x)
    .writeInteger(packet.y)
    .writeInteger(packet.style)
    .writeInteger(packet.turn)
    .writeInteger(packet.subturn)
    .finish();

export const encodeThrowAtContestant = (packet: {
  readonly contestantId: number;
  readonly style: number;
  readonly turn: number;
  readonly subturn: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(208)
    .writeInteger(packet.contestantId)
    .writeInteger(packet.style)
    .writeInteger(packet.turn)
    .writeInteger(packet.subturn)
    .finish();

export const encodeMakeSnowball = (packet: {
  readonly turn: number;
  readonly subturn: number;
}): Uint8Array<ArrayBuffer> => new PacketWriter(2217).writeInteger(packet.turn).writeInteger(packet.subturn).finish();

export const encodeRequestArenaState = (packet: { readonly reason: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3533).writeInteger(packet.reason).finish();

export const encodeRequestTotalScores = (packet: {
  readonly gameType: number;
  readonly startRank: number;
  readonly direction: number;
  readonly viewSize: number;
  readonly pageSize: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(3985)
    .writeInteger(packet.gameType)
    .writeInteger(packet.startRank)
    .writeInteger(packet.direction)
    .writeInteger(packet.viewSize)
    .writeInteger(packet.pageSize)
    .finish();

export const encodeRequestFriendScores = (packet: {
  readonly gameType: number;
  readonly startRank: number;
  readonly direction: number;
  readonly viewSize: number;
  readonly pageSize: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2961)
    .writeInteger(packet.gameType)
    .writeInteger(packet.startRank)
    .writeInteger(packet.direction)
    .writeInteger(packet.viewSize)
    .writeInteger(packet.pageSize)
    .finish();

export const encodeRequestGroupScores = (packet: {
  readonly gameType: number;
  readonly startRank: number;
  readonly direction: number;
  readonly viewSize: number;
  readonly pageSize: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1766)
    .writeInteger(packet.gameType)
    .writeInteger(packet.startRank)
    .writeInteger(packet.direction)
    .writeInteger(packet.viewSize)
    .writeInteger(packet.pageSize)
    .finish();

export const encodeRequestWeeklyScores = (packet: {
  readonly gameType: number;
  readonly weeksAgo: number;
  readonly startRank: number;
  readonly direction: number;
  readonly viewSize: number;
  readonly pageSize: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2763)
    .writeInteger(packet.gameType)
    .writeInteger(packet.weeksAgo)
    .writeInteger(packet.startRank)
    .writeInteger(packet.direction)
    .writeInteger(packet.viewSize)
    .writeInteger(packet.pageSize)
    .finish();

export const encodeRequestWeeklyFriendScores = (packet: {
  readonly gameType: number;
  readonly weeksAgo: number;
  readonly startRank: number;
  readonly direction: number;
  readonly viewSize: number;
  readonly pageSize: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2204)
    .writeInteger(packet.gameType)
    .writeInteger(packet.weeksAgo)
    .writeInteger(packet.startRank)
    .writeInteger(packet.direction)
    .writeInteger(packet.viewSize)
    .writeInteger(packet.pageSize)
    .finish();

export const encodeRequestWeeklyGroupScores = (packet: {
  readonly gameType: number;
  readonly weeksAgo: number;
  readonly startRank: number;
  readonly direction: number;
  readonly viewSize: number;
  readonly pageSize: number;
}): Uint8Array<ArrayBuffer> =>
  new PacketWriter(2903)
    .writeInteger(packet.gameType)
    .writeInteger(packet.weeksAgo)
    .writeInteger(packet.startRank)
    .writeInteger(packet.direction)
    .writeInteger(packet.viewSize)
    .writeInteger(packet.pageSize)
    .finish();

export const encodeRequestMatchOffers = (): Uint8Array<ArrayBuffer> => new PacketWriter(2809).finish();

export const encodeBuyMatches = (packet: { readonly offerId: number }): Uint8Array<ArrayBuffer> =>
  new PacketWriter(1020).writeInteger(packet.offerId).finish();
