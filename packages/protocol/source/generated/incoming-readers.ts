import { readAvatarDetails } from '../avatar-details.ts';
import { readCatalogueProduct } from '../catalogue-product.ts';
import { readCinematicOrder } from '../cinematic-order.ts';
import { readFriend } from '../friend.ts';
import { readFriendChange } from '../friend-change.ts';
import { readFurnitureState } from '../furniture-state.ts';
import { readMessageContent } from '../message-content.ts';
import { readLongNumber } from '../long-number.ts';
import { readOptionalLinkChoice } from '../link-choice.ts';
import { readOptionalRider } from '../roller-rider.ts';
import { readOptionalText } from '../optional-text.ts';
import { readPictureOption } from '../picture-value.ts';
import { readPictureValue } from '../picture-value.ts';
import { readQuest } from '../quest.ts';
import { readRewardTrack } from '../reward-track.ts';
import { readRoomListing } from '../room-listing.ts';
import { readStackingChanges } from '../stacking-changes.ts';
import { readWarehousePlacement } from '../warehouse-placement.ts';
import { readWiredMove } from '../wired-move.ts';
import { readWiredScreen } from '../wired-screen.ts';
import type { PacketReader } from '../packet-reader.ts';
import type {
  FurnitureOwner,
  FloorFurniture,
  WallFurniture,
  NoticeDetail,
  FriendCategory,
  FriendRequest,
  FoundPlayer,
  PastMessage,
  RollerCargo,
  HiddenArea,
  Avatar,
  AvatarStatus,
  RoomSection,
  CatalogueOffer,
  PointsBalance,
  OwnedBadge,
  WornBadge,
  BadgeLevel,
  BadgeRequirements,
  RoomModel,
  RoomCategory,
  Perk,
  Permission,
  SavedFigure,
  PetPart,
  BadgePart,
  GroupBadge,
  NumberedColor,
  Video,
  Recoloring,
  FurnitureStateChange,
  RankingColumn,
  RankingChoice,
  Ranking,
  RankingRow,
  LinkNetwork,
  LinkConnection,
  HolderMenuEntry,
  VariablePicture,
  FurnitureLabel,
  FadedHolder,
  HighlightedHolder,
  Song,
  MusicTrack,
  Achievement,
  SentReward,
  DailyTask,
  Earning,
  ReportTopic,
  ReportTopicGroup,
  OwnReport,
  ReportPattern,
  StaffReport,
  ClubOffer,
  ClubGiftRule,
  PromotableRoom,
  HotelPromotion,
  EventCategory,
  NewThingsCategory,
  OwnedEffect,
  PollChoice,
  PollQuestion,
  PollQuestionGroup,
  VoteCount,
  SavedSearch,
  IncomingPacket,
} from './incoming-packets.ts';

const readFurnitureOwner = (reader: PacketReader): FurnitureOwner => ({
  ownerId: reader.readInteger(),
  ownerName: reader.readString(),
});

const readFloorFurniture = (reader: PacketReader): FloorFurniture => ({
  id: reader.readInteger(),
  typeId: reader.readInteger(),
  x: reader.readInteger(),
  y: reader.readInteger(),
  rotation: reader.readInteger(),
  z: reader.readDecimal(),
  height: reader.readDecimal(),
  extra: reader.readInteger(),
  state: readFurnitureState(reader),
  secondsToExpiration: reader.readInteger(),
  usagePolicy: reader.readInteger(),
  ownerId: reader.readInteger(),
});

const readWallFurniture = (reader: PacketReader): WallFurniture => ({
  id: reader.readDecimal(),
  typeId: reader.readInteger(),
  wallPosition: reader.readString(),
  state: reader.readString(),
  secondsToExpiration: reader.readInteger(),
  usagePolicy: reader.readInteger(),
  ownerId: reader.readInteger(),
});

const readNoticeDetail = (reader: PacketReader): NoticeDetail => ({
  name: reader.readString(),
  text: reader.readString(),
});

const readFriendCategory = (reader: PacketReader): FriendCategory => ({
  id: reader.readInteger(),
  name: reader.readString(),
});

const readFriendRequest = (reader: PacketReader): FriendRequest => ({
  playerId: reader.readInteger(),
  name: reader.readString(),
  figure: reader.readString(),
});

const readFoundPlayer = (reader: PacketReader): FoundPlayer => ({
  id: reader.readInteger(),
  name: reader.readString(),
  motto: reader.readString(),
  isOnline: reader.readBoolean(),
  canFollow: reader.readBoolean(),
  externalName: reader.readString(),
  gender: reader.readInteger(),
  figure: reader.readString(),
  lastVisitAt: reader.readString(),
});

const readPastMessage = (reader: PacketReader): PastMessage => ({
  senderId: reader.readInteger(),
  senderName: reader.readString(),
  senderFigure: reader.readString(),
  content: readMessageContent(reader),
  secondsAgo: reader.readInteger(),
  id: reader.readString(),
});

const readRollerCargo = (reader: PacketReader): RollerCargo => ({
  furnitureId: reader.readInteger(),
  fromZ: reader.readDecimal(),
  toZ: reader.readDecimal(),
});

const readHiddenArea = (reader: PacketReader): HiddenArea => ({
  furnitureId: reader.readInteger(),
  isOn: reader.readBoolean(),
  x: reader.readInteger(),
  y: reader.readInteger(),
  width: reader.readInteger(),
  length: reader.readInteger(),
  isInverted: reader.readBoolean(),
});

const readAvatar = (reader: PacketReader): Avatar => ({
  accountId: reader.readInteger(),
  name: reader.readString(),
  motto: reader.readString(),
  figure: reader.readString(),
  roomIndex: reader.readInteger(),
  x: reader.readInteger(),
  y: reader.readInteger(),
  z: reader.readDecimal(),
  rotation: reader.readInteger(),
  details: readAvatarDetails(reader),
});

const readAvatarStatus = (reader: PacketReader): AvatarStatus => ({
  roomIndex: reader.readInteger(),
  x: reader.readInteger(),
  y: reader.readInteger(),
  z: reader.readDecimal(),
  headRotation: reader.readInteger(),
  bodyRotation: reader.readInteger(),
  reserved: reader.readInteger(),
  status: reader.readString(),
  roomGroupRole: reader.readInteger(),
});

const readRoomSection = (reader: PacketReader): RoomSection => ({
  code: reader.readString(),
  title: reader.readString(),
  action: reader.readInteger(),
  isCollapsed: reader.readBoolean(),
  viewMode: reader.readInteger(),
  rooms: reader.readList(readRoomListing),
});

export const readCatalogueOffer = (reader: PacketReader): CatalogueOffer => ({
  id: reader.readInteger(),
  productCode: reader.readString(),
  isRental: reader.readBoolean(),
  credits: reader.readInteger(),
  points: reader.readInteger(),
  pointsType: reader.readInteger(),
  silver: reader.readInteger(),
  canGift: reader.readBoolean(),
  products: reader.readList(readCatalogueProduct),
  clubLevel: reader.readInteger(),
  canChooseQuantity: reader.readBoolean(),
  isPet: reader.readBoolean(),
  imagePath: reader.readString(),
});

const readPointsBalance = (reader: PacketReader): PointsBalance => ({
  pointsType: reader.readInteger(),
  amount: reader.readInteger(),
});

const readOwnedBadge = (reader: PacketReader): OwnedBadge => ({
  id: reader.readInteger(),
  code: reader.readString(),
  ownerCount: reader.readInteger(),
  rarity: reader.readInteger(),
});

const readWornBadge = (reader: PacketReader): WornBadge => ({
  slot: reader.readInteger(),
  code: reader.readString(),
  ownerCount: reader.readInteger(),
  rarity: reader.readInteger(),
});

const readBadgeLevel = (reader: PacketReader): BadgeLevel => ({
  level: reader.readInteger(),
  requirement: reader.readInteger(),
});

const readBadgeRequirements = (reader: PacketReader): BadgeRequirements => ({
  name: reader.readString(),
  levels: reader.readList(readBadgeLevel),
});

const readRoomModel = (reader: PacketReader): RoomModel => ({
  name: reader.readString(),
  tileCount: reader.readInteger(),
  width: reader.readInteger(),
  length: reader.readInteger(),
  requiredClubLevel: reader.readInteger(),
});

const readRoomCategory = (reader: PacketReader): RoomCategory => ({
  id: reader.readInteger(),
  name: reader.readString(),
  canChoose: reader.readBoolean(),
  isAutomatic: reader.readBoolean(),
  automaticKey: reader.readString(),
  globalKey: reader.readString(),
  isStaffOnly: reader.readBoolean(),
});

const readPerk = (reader: PacketReader): Perk => ({
  code: reader.readString(),
  denialKey: reader.readString(),
  isAllowed: reader.readBoolean(),
});

const readPermission = (reader: PacketReader): Permission => ({
  key: reader.readString(),
  level: reader.readInteger(),
});

const readSavedFigure = (reader: PacketReader): SavedFigure => ({
  slot: reader.readInteger(),
  figure: reader.readString(),
  gender: reader.readString(),
});

export const readPetPart = (reader: PacketReader): PetPart => ({
  layerNumber: reader.readInteger(),
  partNumber: reader.readInteger(),
  paletteNumber: reader.readInteger(),
});

const readBadgePart = (reader: PacketReader): BadgePart => ({
  id: reader.readInteger(),
  firstImage: reader.readString(),
  secondImage: reader.readString(),
});

const readGroupBadge = (reader: PacketReader): GroupBadge => ({
  groupId: reader.readInteger(),
  badge: reader.readString(),
});

const readNumberedColor = (reader: PacketReader): NumberedColor => ({
  id: reader.readInteger(),
  hexCode: reader.readString(),
});

const readVideo = (reader: PacketReader): Video => ({
  id: reader.readString(),
  title: reader.readString(),
  text: reader.readString(),
});

const readRecoloring = (reader: PacketReader): Recoloring => ({
  furnitureIds: reader.readList((entry) => entry.readInteger()),
  red: reader.readShort(),
  green: reader.readShort(),
  blue: reader.readShort(),
});

const readFurnitureStateChange = (reader: PacketReader): FurnitureStateChange => ({
  furnitureId: reader.readInteger(),
  state: readFurnitureState(reader),
});

const readRankingColumn = (reader: PacketReader): RankingColumn => ({
  type: reader.readInteger(),
  title: reader.readString(),
  width: reader.readInteger(),
});

const readRankingChoice = (reader: PacketReader): RankingChoice => ({
  variableId: reader.readString(),
  name: reader.readString(),
});

const readRanking = (reader: PacketReader): Ranking => ({
  id: reader.readInteger(),
  revision: reader.readInteger(),
  title: reader.readString(),
  description: reader.readString(),
  tileX: reader.readInteger(),
  tileY: reader.readInteger(),
  shiftX: reader.readInteger(),
  altitude: reader.readInteger(),
  order: reader.readInteger(),
  columns: reader.readList(readRankingColumn),
  choices: reader.readList(readRankingChoice),
  firstVariableId: reader.readString(),
  pageSize: reader.readInteger(),
});

const readRankingRow = (reader: PacketReader): RankingRow => ({
  rank: reader.readInteger(),
  accountId: reader.readInteger(),
  name: reader.readString(),
  figure: reader.readString(),
  value: reader.readString(),
  createdAt: reader.readLong(),
  changedAt: reader.readLong(),
  level: readOptionalText(reader),
  valueText: readOptionalText(reader),
});

const readLinkNetwork = (reader: PacketReader): LinkNetwork => ({
  id: reader.readString(),
  name: reader.readString(),
  connectionCount: reader.readInteger(),
  isUsedInRoom: reader.readBoolean(),
});

const readLinkConnection = (reader: PacketReader): LinkConnection => ({
  roomId: reader.readInteger(),
  roomName: reader.readString(),
  furnitureId: reader.readInteger(),
  isFromWarehouse: reader.readBoolean(),
  isHearingOwnRoom: reader.readBoolean(),
});

const readHolderMenuEntry = (reader: PacketReader): HolderMenuEntry => ({
  id: reader.readInteger(),
  text: reader.readString(),
  isEnabled: reader.readBoolean(),
});

const readVariablePicture = (reader: PacketReader): VariablePicture => ({
  id: reader.readInteger(),
  isForAvatars: reader.readBoolean(),
  moment: reader.readInteger(),
  changeKinds: reader.readInteger(),
  isShownWhenPointedAt: reader.readBoolean(),
  milliseconds: reader.readInteger(),
  category: reader.readInteger(),
  style: reader.readInteger(),
  color: reader.readInteger(),
  size: reader.readInteger(),
  shape: reader.readInteger(),
  lowest: readLongNumber(reader),
  highest: readLongNumber(reader),
  options: reader.readList(readPictureOption),
});

const readFurnitureLabel = (reader: PacketReader): FurnitureLabel => ({
  kind: reader.readInteger(),
  furnitureId: reader.readInteger(),
  text: reader.readString(),
  color: reader.readInteger(),
  audience: reader.readInteger(),
  isAlwaysOpen: reader.readBoolean(),
});

const readFadedHolder = (reader: PacketReader): FadedHolder => ({
  id: reader.readInteger(),
  transparency: reader.readInteger(),
  isClickThrough: reader.readBoolean(),
  easing: reader.readInteger(),
});

const readHighlightedHolder = (reader: PacketReader): HighlightedHolder => ({
  id: reader.readInteger(),
  style: reader.readInteger(),
  strength: reader.readInteger(),
  color: reader.readInteger(),
  animation: reader.readInteger(),
  easing: reader.readInteger(),
});

const readSong = (reader: PacketReader): Song => ({
  id: reader.readInteger(),
  code: reader.readString(),
  title: reader.readString(),
  arrangement: reader.readString(),
  milliseconds: reader.readInteger(),
  creator: reader.readString(),
});

const readMusicTrack = (reader: PacketReader): MusicTrack => ({
  discId: reader.readInteger(),
  songId: reader.readInteger(),
});

export const readAchievement = (reader: PacketReader): Achievement => ({
  id: reader.readInteger(),
  level: reader.readInteger(),
  badgeCode: reader.readString(),
  levelStart: reader.readInteger(),
  goal: reader.readInteger(),
  rewardAmount: reader.readInteger(),
  rewardPointsType: reader.readInteger(),
  progress: reader.readInteger(),
  isFinished: reader.readBoolean(),
  category: reader.readString(),
  subcategory: reader.readString(),
  levelCount: reader.readInteger(),
  displayMethod: reader.readInteger(),
  state: reader.readShort(),
});

const readSentReward = (reader: PacketReader): SentReward => ({
  productType: reader.readShort(),
  code: reader.readString(),
  detail: reader.readString(),
  amount: reader.readInteger(),
});

const readDailyTask = (reader: PacketReader): DailyTask => ({
  idHigh: reader.readInteger(),
  id: reader.readInteger(),
  code: reader.readString(),
  questType: reader.readString(),
  isBonus: reader.readBoolean(),
  imageVersion: reader.readString(),
  catalogueName: reader.readString(),
  goal: reader.readInteger(),
  progress: reader.readInteger(),
  status: reader.readByte(),
  secondsLeft: reader.readInteger(),
  rewards: reader.readList(readSentReward),
});

const readEarning = (reader: PacketReader): Earning => ({
  category: reader.readByte(),
  currency: reader.readByte(),
  amount: reader.readInteger(),
  productCode: reader.readString(),
});

const readReportTopic = (reader: PacketReader): ReportTopic => ({
  name: reader.readString(),
  id: reader.readInteger(),
  treatment: reader.readString(),
});

const readReportTopicGroup = (reader: PacketReader): ReportTopicGroup => ({
  name: reader.readString(),
  topics: reader.readList(readReportTopic),
});

const readOwnReport = (reader: PacketReader): OwnReport => ({
  id: reader.readString(),
  sentAt: reader.readString(),
  text: reader.readString(),
});

const readReportPattern = (reader: PacketReader): ReportPattern => ({
  text: reader.readString(),
  start: reader.readInteger(),
  end: reader.readInteger(),
});

const readStaffReport = (reader: PacketReader): StaffReport => ({
  id: reader.readInteger(),
  state: reader.readInteger(),
  sourceId: reader.readInteger(),
  topicId: reader.readInteger(),
  ageInMilliseconds: reader.readInteger(),
  priority: reader.readInteger(),
  groupingId: reader.readInteger(),
  senderId: reader.readInteger(),
  senderName: reader.readString(),
  reportedId: reader.readInteger(),
  reportedName: reader.readString(),
  handlerId: reader.readInteger(),
  handlerName: reader.readString(),
  text: reader.readString(),
  chatRecordId: reader.readInteger(),
  patterns: reader.readList(readReportPattern),
});

const readClubOffer = (reader: PacketReader): ClubOffer => ({
  id: reader.readInteger(),
  name: reader.readString(),
  isReserved: reader.readBoolean(),
  credits: reader.readInteger(),
  points: reader.readInteger(),
  pointsType: reader.readInteger(),
  isBest: reader.readBoolean(),
  months: reader.readInteger(),
  extraDays: reader.readInteger(),
  canGift: reader.readBoolean(),
  daysLeft: reader.readInteger(),
  endYear: reader.readInteger(),
  endMonth: reader.readInteger(),
  endDay: reader.readInteger(),
});

const readClubGiftRule = (reader: PacketReader): ClubGiftRule => ({
  offerId: reader.readInteger(),
  isForClub: reader.readBoolean(),
  neededDays: reader.readInteger(),
  isUnlocked: reader.readBoolean(),
});

const readPromotableRoom = (reader: PacketReader): PromotableRoom => ({
  id: reader.readInteger(),
  name: reader.readString(),
  isUnavailable: reader.readBoolean(),
});

const readHotelPromotion = (reader: PacketReader): HotelPromotion => ({
  id: reader.readInteger(),
  title: reader.readString(),
  text: reader.readString(),
  buttonText: reader.readString(),
  linkType: reader.readInteger(),
  link: reader.readString(),
  imagePath: reader.readString(),
});

const readEventCategory = (reader: PacketReader): EventCategory => ({
  id: reader.readInteger(),
  name: reader.readString(),
  canChoose: reader.readBoolean(),
});

const readNewThingsCategory = (reader: PacketReader): NewThingsCategory => ({
  category: reader.readInteger(),
  ids: reader.readList((entry) => entry.readInteger()),
});

const readOwnedEffect = (reader: PacketReader): OwnedEffect => ({
  effectId: reader.readInteger(),
  typeId: reader.readInteger(),
  duration: reader.readInteger(),
  quantity: reader.readInteger(),
  secondsLeft: reader.readInteger(),
  isPermanent: reader.readBoolean(),
});

const readPollChoice = (reader: PacketReader): PollChoice => ({
  value: reader.readString(),
  title: reader.readString(),
  category: reader.readInteger(),
});

const readPollQuestion = (reader: PacketReader): PollQuestion => ({
  id: reader.readInteger(),
  order: reader.readInteger(),
  type: reader.readInteger(),
  text: reader.readString(),
  category: reader.readInteger(),
  answerType: reader.readInteger(),
  choices: reader.readList(readPollChoice),
});

const readPollQuestionGroup = (reader: PacketReader): PollQuestionGroup => ({
  question: readPollQuestion(reader),
  followUps: reader.readList(readPollQuestion),
});

const readVoteCount = (reader: PacketReader): VoteCount => ({
  answer: reader.readString(),
  count: reader.readInteger(),
});

const readSavedSearch = (reader: PacketReader): SavedSearch => ({
  id: reader.readInteger(),
  category: reader.readString(),
  query: reader.readString(),
  unused: reader.readString(),
});

type IncomingPacketReader = (reader: PacketReader) => IncomingPacket;

export const INCOMING_PACKET_READERS: ReadonlyMap<number, IncomingPacketReader> = new Map<number, IncomingPacketReader>(
  [
    [
      3479,
      (reader) => ({
        kind: 'loginAccepted',
        accountId: reader.readInteger(),
        suggestedActions: reader.readList((entry) => entry.readShort()),
        identityId: reader.readInteger(),
      }),
    ],

    [4000, (reader) => ({ kind: 'loginRefused', reason: reader.readInteger() })],

    [2881, () => ({ kind: 'ping' })],

    [3697, (reader) => ({ kind: 'roomRefused', reason: reader.readInteger() })],

    [680, (reader) => ({ kind: 'hotelError', code: reader.readInteger() })],

    [
      251,
      (reader) => ({ kind: 'noticeShown', topic: reader.readString(), details: reader.readList(readNoticeDetail) }),
    ],

    [223, (reader) => ({ kind: 'alertShown', text: reader.readString() })],

    [
      1195,
      (reader) => ({
        kind: 'friendLimits',
        limit: reader.readInteger(),
        standardLimit: reader.readInteger(),
        clubLimit: reader.readInteger(),
        categories: reader.readList(readFriendCategory),
      }),
    ],

    [
      377,
      (reader) => ({
        kind: 'friendsListed',
        pageCount: reader.readInteger(),
        page: reader.readInteger(),
        friends: reader.readList(readFriend),
      }),
    ],

    [
      573,
      (reader) => ({
        kind: 'friendsChanged',
        categories: reader.readList(readFriendCategory),
        changes: reader.readList(readFriendChange),
      }),
    ],

    [
      1853,
      (reader) => ({
        kind: 'friendRequestsListed',
        requestCount: reader.readInteger(),
        requests: reader.readList(readFriendRequest),
      }),
    ],

    [
      1556,
      (reader) => ({
        kind: 'friendRequestReceived',
        playerId: reader.readInteger(),
        name: reader.readString(),
        figure: reader.readString(),
      }),
    ],

    [2992, (reader) => ({ kind: 'friendMeetingAnswered', isFound: reader.readBoolean() })],

    [
      1424,
      (reader) => ({
        kind: 'friendNewsReceived',
        friendId: reader.readString(),
        news: reader.readInteger(),
        subject: reader.readString(),
      }),
    ],

    [
      640,
      (reader) => ({ kind: 'friendRequestRefused', refusedHeader: reader.readInteger(), reason: reader.readInteger() }),
    ],

    [2454, (reader) => ({ kind: 'followRefused', reason: reader.readInteger() })],

    [
      2274,
      (reader) => ({
        kind: 'playersFound',
        friends: reader.readList(readFoundPlayer),
        strangers: reader.readList(readFoundPlayer),
      }),
    ],

    [
      275,
      (reader) => ({
        kind: 'privateMessageReceived',
        friendId: reader.readInteger(),
        content: readMessageContent(reader),
        secondsAgo: reader.readInteger(),
        id: reader.readString(),
        confirmationId: reader.readInteger(),
        senderId: reader.readInteger(),
        senderName: reader.readString(),
        senderFigure: reader.readString(),
      }),
    ],

    [
      3186,
      (reader) => ({
        kind: 'privateMessageRefused',
        reason: reader.readInteger(),
        friendId: reader.readInteger(),
        detail: reader.readString(),
      }),
    ],

    [
      3703,
      (reader) => ({
        kind: 'pastMessagesListed',
        friendId: reader.readInteger(),
        messages: reader.readList(readPastMessage),
      }),
    ],

    [3825, (reader) => ({ kind: 'invitationReceived', friendId: reader.readInteger(), text: reader.readString() })],

    [232, (reader) => ({ kind: 'doorbellRung', playerName: reader.readString() })],

    [3247, (reader) => ({ kind: 'doorOpened', roomId: reader.readInteger(), playerName: reader.readString() })],

    [3357, (reader) => ({ kind: 'doorKeptShut', roomId: reader.readInteger(), playerName: reader.readString() })],

    [3715, (reader) => ({ kind: 'roomForwarded', roomId: reader.readInteger() })],

    [
      3428,
      (reader) => ({
        kind: 'roomsFound',
        category: reader.readString(),
        query: reader.readString(),
        sections: reader.readList(readRoomSection),
      }),
    ],

    [3256, () => ({ kind: 'roomClosed' })],

    [366, (reader) => ({ kind: 'roomReady', modelName: reader.readString(), roomId: reader.readInteger() })],

    [
      2423,
      (reader) => ({
        kind: 'roomEntryTile',
        x: reader.readInteger(),
        y: reader.readInteger(),
        rotation: reader.readInteger(),
      }),
    ],

    [3968, (reader) => ({ kind: 'roomAppearance', part: reader.readString(), value: reader.readString() })],

    [
      3934,
      (reader) => ({
        kind: 'floorPlan',
        isZoomedIn: reader.readBoolean(),
        wallHeight: reader.readInteger(),
        heightmap: reader.readString(),
        hiddenAreas: reader.readList(readHiddenArea),
        cameraX: reader.readInteger(),
        cameraY: reader.readInteger(),
        cameraZ: reader.readFloat(),
      }),
    ],

    [
      3621,
      (reader) => ({
        kind: 'wallSettings',
        isHidden: reader.readBoolean(),
        wallThickness: reader.readInteger(),
        floorThickness: reader.readInteger(),
      }),
    ],

    [142, (reader) => ({ kind: 'buildingAllowed', roomId: reader.readInteger(), rightsLevel: reader.readInteger() })],

    [1279, (reader) => ({ kind: 'buildingForbidden', roomId: reader.readInteger() })],

    [
      3448,
      (reader) => ({
        kind: 'stackingListed',
        width: reader.readInteger(),
        stackingCodes: reader.readList((entry) => entry.readShort()),
      }),
    ],

    [
      289,
      (reader) => ({
        kind: 'objectsRolled',
        fromX: reader.readInteger(),
        fromY: reader.readInteger(),
        toX: reader.readInteger(),
        toY: reader.readInteger(),
        cargo: reader.readList(readRollerCargo),
        rollerId: reader.readInteger(),
        rider: readOptionalRider(reader),
      }),
    ],

    [361, (reader) => ({ kind: 'stackingChanged', changes: readStackingChanges(reader) })],

    [57, () => ({ kind: 'inventoryOutdated' })],

    [
      3852,
      (reader) => ({
        kind: 'floorFurnitureListed',
        owners: reader.readList(readFurnitureOwner),
        furniture: reader.readList(readFloorFurniture),
      }),
    ],

    [
      19,
      (reader) => ({
        kind: 'floorFurnitureAdded',
        furniture: readFloorFurniture(reader),
        ownerName: reader.readString(),
      }),
    ],

    [2981, (reader) => ({ kind: 'floorFurnitureUpdated', furniture: readFloorFurniture(reader) })],

    [
      1363,
      (reader) => ({
        kind: 'floorFurnitureStateChanged',
        furnitureId: reader.readDecimal(),
        state: readFurnitureState(reader),
      }),
    ],

    [
      1374,
      (reader) => ({
        kind: 'floorFurnitureRemoved',
        furnitureId: reader.readDecimal(),
        isExpired: reader.readBoolean(),
        playerId: reader.readInteger(),
        delay: reader.readInteger(),
        isHidden: reader.readBoolean(),
      }),
    ],

    [
      2354,
      (reader) => ({
        kind: 'wallFurnitureListed',
        owners: reader.readList(readFurnitureOwner),
        furniture: reader.readList(readWallFurniture),
      }),
    ],

    [
      100,
      (reader) => ({
        kind: 'wallFurnitureAdded',
        furniture: readWallFurniture(reader),
        ownerName: reader.readString(),
      }),
    ],

    [2552, (reader) => ({ kind: 'wallFurnitureUpdated', furniture: readWallFurniture(reader) })],

    [
      1190,
      (reader) => ({
        kind: 'wallFurnitureRemoved',
        furnitureId: reader.readDecimal(),
        playerId: reader.readInteger(),
        isHidden: reader.readBoolean(),
      }),
    ],

    [2379, (reader) => ({ kind: 'avatarsAdded', avatars: reader.readList(readAvatar) })],

    [3124, (reader) => ({ kind: 'avatarStatusesChanged', statuses: reader.readList(readAvatarStatus) })],

    [3806, (reader) => ({ kind: 'avatarRemoved', roomIndex: reader.readDecimal() })],

    [2567, (reader) => ({ kind: 'roomEntered', roomId: reader.readInteger(), isOwner: reader.readBoolean() })],

    [
      2261,
      (reader) => ({
        kind: 'avatarSpoke',
        roomIndex: reader.readInteger(),
        text: reader.readString(),
        gesture: reader.readInteger(),
        style: reader.readInteger(),
        links: reader.readInteger(),
        trackingId: reader.readInteger(),
        receiverRoomIndex: reader.readInteger(),
        bubbleWidth: reader.readInteger(),
        isNameHidden: reader.readBoolean(),
        x: reader.readInteger(),
        y: reader.readInteger(),
        speechColor: reader.readInteger(),
      }),
    ],

    [
      1263,
      (reader) => ({
        kind: 'avatarShouted',
        roomIndex: reader.readInteger(),
        text: reader.readString(),
        gesture: reader.readInteger(),
        style: reader.readInteger(),
        links: reader.readInteger(),
        trackingId: reader.readInteger(),
        receiverRoomIndex: reader.readInteger(),
        bubbleWidth: reader.readInteger(),
        isNameHidden: reader.readBoolean(),
        x: reader.readInteger(),
        y: reader.readInteger(),
        speechColor: reader.readInteger(),
      }),
    ],

    [
      1295,
      (reader) => ({
        kind: 'avatarWhispered',
        roomIndex: reader.readInteger(),
        text: reader.readString(),
        gesture: reader.readInteger(),
        style: reader.readInteger(),
        links: reader.readInteger(),
        trackingId: reader.readInteger(),
        receiverRoomIndex: reader.readInteger(),
        bubbleWidth: reader.readInteger(),
        isNameHidden: reader.readBoolean(),
        x: reader.readInteger(),
        y: reader.readInteger(),
        speechColor: reader.readInteger(),
      }),
    ],

    [970, (reader) => ({ kind: 'avatarExpressed', roomIndex: reader.readInteger(), expression: reader.readInteger() })],

    [3415, (reader) => ({ kind: 'avatarDanced', roomIndex: reader.readInteger(), dance: reader.readInteger() })],

    [
      2113,
      (reader) => ({
        kind: 'avatarGotEffect',
        roomIndex: reader.readInteger(),
        effect: reader.readInteger(),
        delay: reader.readInteger(),
      }),
    ],

    [922, (reader) => ({ kind: 'avatarNumberShown', roomIndex: reader.readInteger(), number: reader.readInteger() })],

    [3060, (reader) => ({ kind: 'avatarFellAsleep', roomIndex: reader.readInteger(), isAsleep: reader.readBoolean() })],

    [78, (reader) => ({ kind: 'avatarCarriedItem', roomIndex: reader.readInteger(), itemId: reader.readInteger() })],

    [3539, (reader) => ({ kind: 'avatarTyped', roomIndex: reader.readInteger(), typing: reader.readInteger() })],

    [
      3456,
      (reader) => ({
        kind: 'avatarChangedFigure',
        roomIndex: reader.readInteger(),
        figure: reader.readString(),
        gender: reader.readString(),
        motto: reader.readString(),
        achievementScore: reader.readInteger(),
        reservedText: reader.readString(),
        reservedNumber: reader.readInteger(),
        badgesRank: reader.readInteger(),
      }),
    ],

    [3110, (reader) => ({ kind: 'creditsCounted', credits: reader.readDecimal() })],

    [2782, (reader) => ({ kind: 'pointsCounted', balances: reader.readList(readPointsBalance) })],

    [
      119,
      (reader) => ({
        kind: 'pointsChanged',
        amount: reader.readInteger(),
        change: reader.readInteger(),
        pointsType: reader.readInteger(),
      }),
    ],

    [2574, () => ({ kind: 'catalogueChanged' })],

    [
      2319,
      (reader) => ({
        kind: 'playerDescribed',
        id: reader.readInteger(),
        name: reader.readString(),
        figure: reader.readString(),
        gender: reader.readString(),
        motto: reader.readString(),
        reservedText: reader.readString(),
        isReserved: reader.readBoolean(),
        respectsReceived: reader.readInteger(),
        respectsLeft: reader.readInteger(),
        scratchesLeft: reader.readInteger(),
        hasFriendStream: reader.readBoolean(),
        lastOnlineAt: reader.readString(),
        canChangeName: reader.readBoolean(),
      }),
    ],

    [
      3913,
      (reader) => ({
        kind: 'roomDescribed',
        isEntering: reader.readBoolean(),
        room: readRoomListing(reader),
        isForwarding: reader.readBoolean(),
        isStaffPick: reader.readBoolean(),
        isGroupMember: reader.readBoolean(),
        isMuted: reader.readBoolean(),
        mutePolicy: reader.readInteger(),
        kickPolicy: reader.readInteger(),
        banPolicy: reader.readInteger(),
      }),
    ],

    [883, (reader) => ({ kind: 'ignoredListed', accountIds: reader.readList((entry) => entry.readInteger()) })],

    [1026, (reader) => ({ kind: 'ignoredChanged', outcome: reader.readInteger(), accountId: reader.readInteger() })],

    [
      2465,
      (reader) => ({
        kind: 'badgesListed',
        pageCount: reader.readInteger(),
        page: reader.readInteger(),
        badges: reader.readList(readOwnedBadge),
      }),
    ],

    [
      3478,
      (reader) => ({
        kind: 'wornBadgesListed',
        accountId: reader.readInteger(),
        badges: reader.readList(readWornBadge),
      }),
    ],

    [658, (reader) => ({ kind: 'badgeRequirementsListed', requirements: reader.readList(readBadgeRequirements) })],

    [
      388,
      (reader) => ({
        kind: 'pickUpQuestioned',
        category: reader.readInteger(),
        furnitureId: reader.readInteger(),
        title: reader.readString(),
        body: reader.readString(),
      }),
    ],

    [1578, (reader) => ({ kind: 'messagesOfTheDayShown', texts: reader.readList((entry) => entry.readString()) })],

    [2508, (reader) => ({ kind: 'moderatorSpoke', text: reader.readString(), linkUrl: reader.readString() })],

    [385, (reader) => ({ kind: 'hotelCloses', minutes: reader.readInteger() })],

    [
      1597,
      (reader) => ({
        kind: 'maintenanceAnnounced',
        isUnderMaintenance: reader.readBoolean(),
        minutes: reader.readInteger(),
        duration: reader.readInteger(),
      }),
    ],

    [
      364,
      (reader) => ({ kind: 'playerRespected', accountId: reader.readInteger(), respectCount: reader.readInteger() }),
    ],

    [
      2888,
      (reader) => ({
        kind: 'achievementReached',
        id: reader.readInteger(),
        level: reader.readInteger(),
        badgeId: reader.readInteger(),
        badgeCode: reader.readString(),
        score: reader.readInteger(),
        points: reader.readInteger(),
        pointsType: reader.readInteger(),
        bonusPoints: reader.readInteger(),
        achievementId: reader.readInteger(),
        replacedBadgeCode: reader.readString(),
        category: reader.readString(),
        canShowDialog: reader.readBoolean(),
        ownerCount: reader.readInteger(),
        rarity: reader.readInteger(),
      }),
    ],

    [9341, (reader) => ({ kind: 'roomModelsListed', models: reader.readList(readRoomModel) })],

    [2875, (reader) => ({ kind: 'roomCategoriesListed', categories: reader.readList(readRoomCategory) })],

    [1953, (reader) => ({ kind: 'ownRoomLimitDescribed', refusal: reader.readInteger(), most: reader.readInteger() })],

    [455, (reader) => ({ kind: 'roomCreated', roomId: reader.readInteger(), name: reader.readString() })],

    [
      465,
      (reader) => ({
        kind: 'favouritesListed',
        most: reader.readInteger(),
        roomIds: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [2302, (reader) => ({ kind: 'favouriteChanged', roomId: reader.readInteger(), isFavourite: reader.readBoolean() })],

    [
      2371,
      (reader) => ({ kind: 'homeRoomChosen', homeRoomId: reader.readInteger(), roomIdToEnter: reader.readInteger() }),
    ],

    [247, (reader) => ({ kind: 'roomChanged', roomId: reader.readInteger() })],

    [1610, (reader) => ({ kind: 'perksListed', perks: reader.readList(readPerk) })],

    [
      2102,
      (reader) => ({
        kind: 'permissionsListed',
        clubLevel: reader.readInteger(),
        securityLevel: reader.readInteger(),
        isAmbassador: reader.readBoolean(),
        roleId: reader.readInteger(),
        roleName: reader.readString(),
        roleBadge: reader.readString(),
        permissions: reader.readList(readPermission),
      }),
    ],

    [
      1945,
      (reader) => ({
        kind: 'gateMoved',
        furnitureId: reader.readInteger(),
        isOpen: reader.readInteger(),
        roomIndex: reader.readInteger(),
      }),
    ],

    [2789, (reader) => ({ kind: 'playerChangedFigure', figure: reader.readString(), gender: reader.readString() })],

    [
      92,
      (reader) => ({
        kind: 'soldGarmentsListed',
        garmentIds: reader.readList((entry) => entry.readInteger()),
        furnitureNames: reader.readList((entry) => entry.readString()),
      }),
    ],

    [
      105,
      (reader) => ({
        kind: 'savedFiguresListed',
        reserved: reader.readInteger(),
        savedFigures: reader.readList(readSavedFigure),
      }),
    ],

    [3787, (reader) => ({ kind: 'petPlacementRefused', reason: reader.readInteger() })],

    [
      2932,
      (reader) => ({
        kind: 'petGainedExperience',
        petId: reader.readInteger(),
        roomIndex: reader.readInteger(),
        amount: reader.readInteger(),
      }),
    ],

    [
      4090,
      (reader) => ({
        kind: 'pluginMessageReceived',
        name: reader.readString(),
        questionNumber: reader.readInteger(),
        content: reader.readLongString(),
      }),
    ],

    [
      3896,
      (reader) => ({
        kind: 'warehouseLimitChanged',
        secondsLeft: reader.readInteger(),
        limit: reader.readInteger(),
        highestLimit: reader.readInteger(),
        secondsLeftWithGrace: reader.readInteger(),
      }),
    ],

    [3665, (reader) => ({ kind: 'warehousePlacedCounted', placedCount: reader.readInteger() })],

    [423, (reader) => ({ kind: 'warehousePlacementQuestioned', placement: readWarehousePlacement(reader) })],

    [
      2549,
      (reader) => ({
        kind: 'badgePartsListed',
        bases: reader.readList(readBadgePart),
        symbols: reader.readList(readBadgePart),
        partColors: reader.readList(readNumberedColor),
        firstColors: reader.readList(readNumberedColor),
        secondColors: reader.readList(readNumberedColor),
        baseCodeIds: reader.readList((entry) => entry.readInteger()),
        symbolCodeIds: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [129, (reader) => ({ kind: 'favouriteGroupChanged', accountId: reader.readInteger() })],

    [
      124,
      (reader) => ({
        kind: 'avatarChangedGroup',
        roomIndex: reader.readInteger(),
        groupId: reader.readInteger(),
        status: reader.readInteger(),
        groupName: reader.readString(),
      }),
    ],

    [3185, (reader) => ({ kind: 'groupInvitationsCounted', invitationCount: reader.readInteger() })],

    [1982, (reader) => ({ kind: 'groupBadgesListed', badges: reader.readList(readGroupBadge) })],

    [
      3804,
      (reader) => ({
        kind: 'floorFurnitureConcealed',
        furnitureIds: reader.readList((entry) => entry.readInteger()),
        playerId: reader.readInteger(),
        isHidden: reader.readBoolean(),
      }),
    ],

    [
      261,
      (reader) => ({
        kind: 'wallFurnitureConcealed',
        furnitureIds: reader.readList((entry) => entry.readInteger()),
        playerId: reader.readInteger(),
        isHidden: reader.readBoolean(),
      }),
    ],

    [
      664,
      (reader) => ({
        kind: 'areaHidden',
        furnitureId: reader.readInteger(),
        isOn: reader.readBoolean(),
        x: reader.readInteger(),
        y: reader.readInteger(),
        width: reader.readInteger(),
        length: reader.readInteger(),
        isInverted: reader.readBoolean(),
      }),
    ],

    [1059, (reader) => ({ kind: 'furnitureRecolored', recolorings: reader.readList(readRecoloring) })],

    [653, (reader) => ({ kind: 'mysteryKeysCounted', boxColor: reader.readString(), keyColor: reader.readString() })],

    [
      1350,
      (reader) => ({
        kind: 'videoStarted',
        furnitureId: reader.readInteger(),
        videoId: reader.readString(),
        startSeconds: reader.readInteger(),
        endSeconds: reader.readInteger(),
        playback: reader.readInteger(),
      }),
    ],

    [
      112,
      (reader) => ({
        kind: 'videosListed',
        furnitureId: reader.readInteger(),
        videos: reader.readList(readVideo),
        chosenVideoId: reader.readString(),
      }),
    ],

    [
      3800,
      (reader) => ({
        kind: 'roomFlagsChanged',
        isPassingBlocked: reader.readBoolean(),
        isChooserBlocked: reader.readBoolean(),
        canMoveFreely: reader.readBoolean(),
        isFurnitureHidden: reader.readBoolean(),
        isReserved: reader.readBoolean(),
        isCameraBlocked: reader.readBoolean(),
      }),
    ],

    [
      671,
      (reader) => ({
        kind: 'cameraPriced',
        posterCredits: reader.readInteger(),
        posterPoints: reader.readInteger(),
        publishingPoints: reader.readInteger(),
      }),
    ],

    [1577, (reader) => ({ kind: 'cameraReplied', details: reader.readString() })],

    [2864, () => ({ kind: 'posterBought' })],

    [
      947,
      (reader) => ({
        kind: 'publishingAnswered',
        isPublished: reader.readBoolean(),
        secondsToWait: reader.readInteger(),
      }),
    ],

    [
      1199,
      (reader) => ({
        kind: 'roomPictureAnswered',
        isSaved: reader.readBoolean(),
        isLimitReached: reader.readBoolean(),
      }),
    ],

    [63, (reader) => ({ kind: 'floorFurnitureStatesChanged', changes: reader.readList(readFurnitureStateChange) })],

    [629, (reader) => ({ kind: 'wiredPermissions', canChange: reader.readBoolean(), canRead: reader.readBoolean() })],

    [2401, (reader) => ({ kind: 'wiredMoved', moves: reader.readList(readWiredMove) })],

    [
      2517,
      (reader) => ({
        kind: 'furnitureFaded',
        ids: reader.readList((entry) => entry.readInteger()),
        transparency: reader.readInteger(),
        isClickThrough: reader.readBoolean(),
        easing: reader.readInteger(),
      }),
    ],

    [
      2693,
      (reader) => ({
        kind: 'avatarsFaded',
        ids: reader.readList((entry) => entry.readInteger()),
        transparency: reader.readInteger(),
        isClickThrough: reader.readBoolean(),
        easing: reader.readInteger(),
      }),
    ],

    [
      1476,
      (reader) => ({
        kind: 'furnitureHighlighted',
        ids: reader.readList((entry) => entry.readInteger()),
        style: reader.readInteger(),
        strength: reader.readInteger(),
        color: reader.readInteger(),
        animation: reader.readInteger(),
        easing: reader.readInteger(),
      }),
    ],

    [
      2073,
      (reader) => ({
        kind: 'avatarsHighlighted',
        ids: reader.readList((entry) => entry.readInteger()),
        style: reader.readInteger(),
        strength: reader.readInteger(),
        color: reader.readInteger(),
        animation: reader.readInteger(),
        easing: reader.readInteger(),
      }),
    ],

    [
      429,
      (reader) => ({
        kind: 'furnitureDisguisesListed',
        faded: reader.readList(readFadedHolder),
        highlighted: reader.readList(readHighlightedHolder),
      }),
    ],

    [
      3926,
      (reader) => ({
        kind: 'avatarDisguisesListed',
        faded: reader.readList(readFadedHolder),
        highlighted: reader.readList(readHighlightedHolder),
      }),
    ],

    [1889, (reader) => ({ kind: 'labelsListed', labels: reader.readList(readFurnitureLabel) })],

    [
      3965,
      (reader) => ({
        kind: 'labelsChanged',
        changed: reader.readList(readFurnitureLabel),
        removedIds: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [3007, (reader) => ({ kind: 'variablePicturesListed', pictures: reader.readList(readVariablePicture) })],

    [1178, (reader) => ({ kind: 'variablePicturesRemoved', ids: reader.readList((entry) => entry.readInteger()) })],

    [
      3951,
      (reader) => ({
        kind: 'pictureValuesChanged',
        isFirstList: reader.readBoolean(),
        values: reader.readList(readPictureValue),
      }),
    ],

    [1703, (reader) => ({ kind: 'pictureValuesRemoved', names: reader.readList((entry) => entry.readString()) })],

    [
      1164,
      (reader) => ({
        kind: 'wiredEnvironmentChanged',
        isAnsweringClicks: reader.readBoolean(),
        achievements: reader.readList((entry) => entry.readString()),
        screenInputs: reader.readList((entry) => entry.readString()),
        hasScreens: reader.readBoolean(),
      }),
    ],

    [
      2495,
      (reader) => ({
        kind: 'clickRulesChanged',
        avatarClicks: reader.readInteger(),
        furnitureClicks: reader.readInteger(),
      }),
    ],

    [2897, (reader) => ({ kind: 'teamGameChanged', isPlaying: reader.readBoolean() })],

    [
      3102,
      (reader) => ({
        kind: 'avatarClickAnswered',
        roomIndex: reader.readInteger(),
        canSelect: reader.readBoolean(),
        entries: reader.readList(readHolderMenuEntry),
      }),
    ],

    [
      670,
      (reader) => ({
        kind: 'furnitureClickAnswered',
        furnitureId: reader.readInteger(),
        entries: reader.readList(readHolderMenuEntry),
      }),
    ],

    [1148, (reader) => ({ kind: 'screenSetupOffered', furnitureId: reader.readInteger() })],

    [3878, (reader) => ({ kind: 'screenSetupOpened', screen: readWiredScreen(reader) })],

    [
      2001,
      (reader) => ({ kind: 'screenSetupAnswered', furnitureId: reader.readInteger(), problem: reader.readInteger() }),
    ],

    [3169, (reader) => ({ kind: 'screenShown', screen: readWiredScreen(reader) })],

    [1101, (reader) => ({ kind: 'screenClosed', furnitureId: reader.readInteger() })],

    [
      725,
      (reader) => ({
        kind: 'screenInputAnswered',
        furnitureId: reader.readInteger(),
        requestId: reader.readInteger(),
        input: reader.readString(),
        result: reader.readInteger(),
        value: reader.readString(),
      }),
    ],

    [
      891,
      (reader) => ({
        kind: 'cinematicOrdered',
        roomId: reader.readInteger(),
        orders: reader.readList(readCinematicOrder),
      }),
    ],

    [2590, (reader) => ({ kind: 'linkOpened', furnitureId: reader.readInteger() })],

    [
      1174,
      (reader) => ({
        kind: 'linkListed',
        roomId: reader.readInteger(),
        furnitureId: reader.readInteger(),
        networkId: reader.readString(),
        isHearingOwnRoom: reader.readBoolean(),
        networks: reader.readList(readLinkNetwork),
      }),
    ],

    [
      2915,
      (reader) => ({
        kind: 'linkAnswered',
        roomId: reader.readInteger(),
        furnitureId: reader.readInteger(),
        operation: reader.readInteger(),
        problem: reader.readInteger(),
        choice: readOptionalLinkChoice(reader),
        removedNetworkId: reader.readString(),
        networks: reader.readList(readLinkNetwork),
      }),
    ],

    [
      3118,
      (reader) => ({
        kind: 'linkConnectionsListed',
        roomId: reader.readInteger(),
        furnitureId: reader.readInteger(),
        networkId: reader.readString(),
        connections: reader.readList(readLinkConnection),
      }),
    ],

    [
      3679,
      (reader) => ({
        kind: 'linkNetworkRemoved',
        roomId: reader.readInteger(),
        furnitureId: reader.readInteger(),
        networkId: reader.readString(),
      }),
    ],

    [1559, (reader) => ({ kind: 'rankingsListed', rankings: reader.readList(readRanking) })],

    [
      3251,
      (reader) => ({
        kind: 'rankingRowsListed',
        rankingId: reader.readInteger(),
        revision: reader.readInteger(),
        variableId: reader.readString(),
        part: reader.readInteger(),
        rowCount: reader.readInteger(),
        rows: reader.readList(readRankingRow),
      }),
    ],

    [503, (reader) => ({ kind: 'wiredRewardGiven', result: reader.readInteger() })],

    [
      981,
      (reader) => ({
        kind: 'preferencesListed',
        hotelVolume: reader.readInteger(),
        furnitureVolume: reader.readInteger(),
        musicVolume: reader.readInteger(),
        hasOldChat: reader.readBoolean(),
        isIgnoringInvitations: reader.readBoolean(),
        isCameraStill: reader.readBoolean(),
        interfaceFlags: reader.readInteger(),
        reservedNumber: reader.readInteger(),
        hasWiredMenu: reader.readBoolean(),
        hasWiredInspector: reader.readBoolean(),
        isWiredPlayTest: reader.readBoolean(),
        reservedWiredNumber: reader.readInteger(),
        isWiredWhisperDisabled: reader.readBoolean(),
        hasEveryWiredNotice: reader.readBoolean(),
        wiredStyle: reader.readString(),
        chatSize: reader.readInteger(),
        chatMode: reader.readInteger(),
        bubbleWidth: reader.readInteger(),
        scrollSpeed: reader.readInteger(),
        onlineNotice: reader.readInteger(),
        keyboardLayout: reader.readInteger(),
        wiredVolume: reader.readInteger(),
      }),
    ],

    [2044, (reader) => ({ kind: 'songsDescribed', songs: reader.readList(readSong) })],

    [
      477,
      (reader) => ({ kind: 'playlistListed', capacity: reader.readInteger(), tracks: reader.readList(readMusicTrack) }),
    ],

    [1308, (reader) => ({ kind: 'discsListed', tracks: reader.readList(readMusicTrack) })],

    [1699, (reader) => ({ kind: 'officialSongFound', code: reader.readString(), songId: reader.readInteger() })],

    [
      2770,
      (reader) => ({
        kind: 'songStarted',
        songId: reader.readInteger(),
        position: reader.readInteger(),
        nextSongId: reader.readInteger(),
        nextPosition: reader.readInteger(),
        elapsedMilliseconds: reader.readInteger(),
      }),
    ],

    [3003, (reader) => ({ kind: 'wiredSamplePlayed', roomId: reader.readInteger(), sampleId: reader.readInteger() })],

    [3537, (reader) => ({ kind: 'achievementChanged', achievement: readAchievement(reader) })],

    [1931, (reader) => ({ kind: 'achievementScoreChanged', score: reader.readInteger() })],

    [3916, (reader) => ({ kind: 'questStarted', quest: readQuest(reader) })],

    [1896, (reader) => ({ kind: 'questCancelled', isExpired: reader.readBoolean(), quest: readQuest(reader) })],

    [4, (reader) => ({ kind: 'questCompleted', quest: readQuest(reader), canShowDialog: reader.readBoolean() })],

    [2395, (reader) => ({ kind: 'dailyTasksListed', tasks: reader.readList(readDailyTask) })],

    [2694, (reader) => ({ kind: 'dailyTasksAdded', tasks: reader.readList(readDailyTask) })],

    [
      201,
      (reader) => ({
        kind: 'dailyTaskChanged',
        idHigh: reader.readInteger(),
        id: reader.readInteger(),
        progress: reader.readInteger(),
        status: reader.readByte(),
        secondsLeft: reader.readInteger(),
      }),
    ],

    [
      110,
      (reader) => ({
        kind: 'rewardTracksListed',
        isDisabled: reader.readBoolean(),
        tracks: reader.readList(readRewardTrack),
        hasChanged: reader.readBoolean(),
      }),
    ],

    [
      2480,
      (reader) => ({
        kind: 'trackTaskAdvanced',
        trackId: reader.readString(),
        taskId: reader.readString(),
        progress: reader.readInteger(),
        trackPoints: reader.readInteger(),
      }),
    ],

    [2, (reader) => ({ kind: 'earningsListed', earnings: reader.readList(readEarning) })],

    [197, (reader) => ({ kind: 'earningsClaimed', category: reader.readByte(), isPaid: reader.readBoolean() })],

    [
      3142,
      (reader) => ({ kind: 'bubbleStyleChanged', isAdded: reader.readBoolean(), bubbleStyle: reader.readInteger() }),
    ],

    [505, (reader) => ({ kind: 'earningsAdded', category: reader.readByte() })],

    [9340, (reader) => ({ kind: 'bubbleStylesAllowed', styleIds: reader.readList((entry) => entry.readInteger()) })],

    [3176, (reader) => ({ kind: 'reportTopicsListed', groups: reader.readList(readReportTopicGroup) })],

    [3055, (reader) => ({ kind: 'ownReportsListed', reports: reader.readList(readOwnReport) })],

    [1797, (reader) => ({ kind: 'reportAnswered', verdict: reader.readInteger(), text: reader.readString() })],

    [3834, (reader) => ({ kind: 'blockedListed', accountIds: reader.readList((entry) => entry.readInteger()) })],

    [210, (reader) => ({ kind: 'blockedChanged', outcome: reader.readInteger(), accountId: reader.readInteger() })],

    [3177, (reader) => ({ kind: 'playerMuted', seconds: reader.readInteger() })],

    [468, (reader) => ({ kind: 'roomMuted', isMuted: reader.readBoolean() })],

    [3193, (reader) => ({ kind: 'chatPaused', seconds: reader.readInteger() })],

    [
      1066,
      (reader) => ({
        kind: 'staffDeskOpened',
        reports: reader.readList(readStaffReport),
        playerTexts: reader.readList((entry) => entry.readString()),
        reservedTexts: reader.readList((entry) => entry.readString()),
        canReadReports: reader.readBoolean(),
        canReadChat: reader.readBoolean(),
        canCaution: reader.readBoolean(),
        canKick: reader.readBoolean(),
        canBan: reader.readBoolean(),
        canCautionRoom: reader.readBoolean(),
        canKickRoom: reader.readBoolean(),
        roomTexts: reader.readList((entry) => entry.readString()),
      }),
    ],

    [2883, (reader) => ({ kind: 'staffReportChanged', report: readStaffReport(reader) })],

    [
      3305,
      (reader) => ({
        kind: 'clubDescribed',
        name: reader.readString(),
        daysLeft: reader.readInteger(),
        periodsElapsed: reader.readInteger(),
        monthsAhead: reader.readInteger(),
        reason: reader.readInteger(),
        hasEverJoined: reader.readBoolean(),
        isReserved: reader.readBoolean(),
        reservedDays: reader.readInteger(),
        elapsedDays: reader.readInteger(),
        minutesLeft: reader.readInteger(),
        minutesSinceChange: reader.readInteger(),
      }),
    ],

    [
      2876,
      (reader) => ({
        kind: 'clubOffersListed',
        offers: reader.readList(readClubOffer),
        windowId: reader.readInteger(),
      }),
    ],

    [
      1271,
      (reader) => ({
        kind: 'clubGiftsListed',
        daysUntilNext: reader.readInteger(),
        availableCount: reader.readInteger(),
        offers: reader.readList(readCatalogueOffer),
        rules: reader.readList(readClubGiftRule),
      }),
    ],

    [855, (reader) => ({ kind: 'clubGiftsCounted', giftCount: reader.readInteger() })],

    [
      2581,
      (reader) => ({
        kind: 'clubGiftTaken',
        name: reader.readString(),
        products: reader.readList(readCatalogueProduct),
      }),
    ],

    [
      3178,
      (reader) => ({
        kind: 'paydayDescribed',
        streakDays: reader.readInteger(),
        joinedOn: reader.readString(),
        rewardShare: reader.readDouble(),
        missedCredits: reader.readInteger(),
        rewardedCredits: reader.readInteger(),
        spentCredits: reader.readInteger(),
        streakBonus: reader.readInteger(),
        spendingBonus: reader.readInteger(),
        minutesUntilPayday: reader.readInteger(),
      }),
    ],

    [27, (reader) => ({ kind: 'hotelPromotionsListed', promotions: reader.readList(readHotelPromotion) })],

    [
      2031,
      (reader) => ({
        kind: 'bonusRareShown',
        className: reader.readString(),
        typeId: reader.readInteger(),
        credits: reader.readInteger(),
        creditsLeft: reader.readInteger(),
      }),
    ],

    [
      1087,
      (reader) => ({
        kind: 'targetedOfferShown',
        trackingState: reader.readInteger(),
        id: reader.readInteger(),
        identifier: reader.readString(),
        productCode: reader.readString(),
        credits: reader.readInteger(),
        points: reader.readInteger(),
        pointsType: reader.readInteger(),
        limit: reader.readInteger(),
        secondsLeft: reader.readInteger(),
        title: reader.readString(),
        text: reader.readString(),
        imagePath: reader.readString(),
        iconPath: reader.readString(),
        type: reader.readInteger(),
        productCodes: reader.readList((entry) => entry.readString()),
      }),
    ],

    [2394, () => ({ kind: 'targetedOfferMissing' })],

    [
      1538,
      (reader) => ({
        kind: 'promotableRoomsListed',
        isOpen: reader.readBoolean(),
        rooms: reader.readList(readPromotableRoom),
      }),
    ],

    [2569, (reader) => ({ kind: 'eventCategoriesListed', categories: reader.readList(readEventCategory) })],

    [1605, (reader) => ({ kind: 'unreadForumsCounted', unreadCount: reader.readInteger() })],

    [
      3163,
      (reader) => ({ kind: 'avatarUsedHabbicon', roomIndex: reader.readInteger(), habbiconId: reader.readInteger() }),
    ],

    [
      2270,
      (reader) => ({
        kind: 'horseChanged',
        roomIndex: reader.readInteger(),
        petId: reader.readInteger(),
        typeId: reader.readInteger(),
        paletteNumber: reader.readInteger(),
        color: reader.readString(),
        breedNumber: reader.readInteger(),
        parts: reader.readList(readPetPart),
        hasSaddle: reader.readBoolean(),
        isRidden: reader.readBoolean(),
      }),
    ],

    [
      2017,
      (reader) => ({
        kind: 'plantChanged',
        roomIndex: reader.readInteger(),
        petId: reader.readInteger(),
        canBreed: reader.readBoolean(),
        canHarvest: reader.readBoolean(),
        canRevive: reader.readBoolean(),
        hasBreedingPermission: reader.readBoolean(),
      }),
    ],

    [
      490,
      (reader) => ({
        kind: 'petTreated',
        petId: reader.readInteger(),
        accountId: reader.readInteger(),
        treatment: reader.readInteger(),
      }),
    ],

    [473, (reader) => ({ kind: 'nestRefused', reason: reader.readInteger() })],

    [2288, (reader) => ({ kind: 'newThingsArrived', categories: reader.readList(readNewThingsCategory) })],

    [522, (reader) => ({ kind: 'effectsListed', effects: reader.readList(readOwnedEffect) })],

    [
      3210,
      (reader) => ({
        kind: 'effectAdded',
        effectId: reader.readInteger(),
        typeId: reader.readInteger(),
        duration: reader.readInteger(),
        isPermanent: reader.readBoolean(),
      }),
    ],

    [
      2835,
      (reader) => ({
        kind: 'effectStarted',
        effectId: reader.readInteger(),
        duration: reader.readInteger(),
        isPermanent: reader.readBoolean(),
      }),
    ],

    [2145, (reader) => ({ kind: 'effectExpired', effectId: reader.readInteger() })],

    [2794, (reader) => ({ kind: 'roomRated', rating: reader.readInteger(), canRate: reader.readBoolean() })],

    [
      1530,
      (reader) => ({
        kind: 'roomEventDescribed',
        eventId: reader.readInteger(),
        ownerId: reader.readInteger(),
        ownerName: reader.readString(),
        roomId: reader.readInteger(),
        type: reader.readInteger(),
        name: reader.readString(),
        text: reader.readString(),
        minutesOld: reader.readInteger(),
        minutesLeft: reader.readInteger(),
        categoryId: reader.readInteger(),
      }),
    ],

    [
      44,
      (reader) => ({
        kind: 'pollOffered',
        pollId: reader.readInteger(),
        type: reader.readString(),
        title: reader.readString(),
        summary: reader.readString(),
      }),
    ],

    [
      881,
      (reader) => ({
        kind: 'pollDescribed',
        pollId: reader.readInteger(),
        title: reader.readString(),
        farewell: reader.readString(),
        questions: reader.readList(readPollQuestionGroup),
        isScored: reader.readBoolean(),
      }),
    ],

    [
      3261,
      (reader) => ({
        kind: 'quickPollStarted',
        type: reader.readString(),
        pollId: reader.readInteger(),
        questionId: reader.readInteger(),
        milliseconds: reader.readInteger(),
        repeatedId: reader.readInteger(),
        order: reader.readInteger(),
        answerType: reader.readInteger(),
        text: reader.readString(),
      }),
    ],

    [
      2210,
      (reader) => ({
        kind: 'quickPollAnswered',
        accountId: reader.readInteger(),
        answer: reader.readString(),
        counts: reader.readList(readVoteCount),
      }),
    ],

    [
      2895,
      (reader) => ({
        kind: 'quickPollFinished',
        questionId: reader.readInteger(),
        counts: reader.readList(readVoteCount),
      }),
    ],

    [
      3823,
      (reader) => ({ kind: 'carriedItemReceived', giverIndex: reader.readInteger(), itemId: reader.readInteger() }),
    ],

    [2575, (reader) => ({ kind: 'savedSearchesListed', searches: reader.readList(readSavedSearch) })],

    [
      1412,
      (reader) => ({
        kind: 'navigatorWindowRemembered',
        x: reader.readInteger(),
        y: reader.readInteger(),
        width: reader.readInteger(),
        height: reader.readInteger(),
        isPaneOpen: reader.readBoolean(),
        resultsMode: reader.readInteger(),
      }),
    ],

    [2253, (reader) => ({ kind: 'foldedSectionsListed', codes: reader.readList((entry) => entry.readString()) })],

    [
      2533,
      (reader) => ({
        kind: 'nameChecked',
        outcome: reader.readInteger(),
        name: reader.readString(),
        suggestions: reader.readList((entry) => entry.readString()),
      }),
    ],

    [1747, (reader) => ({ kind: 'nameChanged', outcome: reader.readInteger(), name: reader.readString() })],

    [
      3925,
      (reader) => ({
        kind: 'petLeveledUp',
        petId: reader.readInteger(),
        name: reader.readString(),
        level: reader.readInteger(),
        typeId: reader.readInteger(),
        paletteNumber: reader.readInteger(),
        color: reader.readString(),
        breedNumber: reader.readInteger(),
        parts: reader.readList(readPetPart),
      }),
    ],

    [
      521,
      (reader) => ({
        kind: 'plantLeveledUp',
        roomIndex: reader.readInteger(),
        petId: reader.readInteger(),
        level: reader.readInteger(),
      }),
    ],

    [
      497,
      (reader) => ({
        kind: 'petScratched',
        roomIndex: reader.readInteger(),
        repeatedIndex: reader.readInteger(),
        petId: reader.readInteger(),
        name: reader.readString(),
      }),
    ],

    [
      2381,
      (reader) => ({
        kind: 'quizStarted',
        code: reader.readString(),
        questionIds: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      3468,
      (reader) => ({
        kind: 'quizGraded',
        code: reader.readString(),
        wrongIds: reader.readList((entry) => entry.readInteger()),
      }),
    ],
  ],
);

export const PANEL_PACKET_HEADERS: ReadonlySet<number> = new Set([
  34, 1748, 2957, 1825, 2856, 1880, 3224, 3377, 1513, 3594, 2658, 3458, 2083, 1367, 2191, 1434, 1223, 2503, 2280, 3601,
  24, 1746, 1262, 139, 2699, 2153, 3979, 748, 462, 2282, 1462, 2667, 2545, 1949, 106, 3863, 1874, 700, 3725, 386, 903,
  3667, 2154, 1133, 3763, 2281, 2767, 15, 3872, 3616, 3071, 2317, 179, 869, 1806, 2593, 1487, 18, 1779, 1549, 2366,
  3181, 49, 3447, 2661, 2241, 2896, 3015, 2913, 2125, 2783, 3692, 2638, 3220, 1851, 2824, 321, 2444, 1584, 59, 1300,
  268, 3200, 615, 940, 1020, 799, 2242, 437, 1571, 1816, 3675, 3917, 847, 1091, 1309, 3153, 1788, 2730, 2729, 912, 2980,
  918, 1643, 634, 2680, 2526, 2404, 3760, 3793, 2086, 1483, 2243, 447, 599, 3658, 42, 3011, 734, 2295, 2626, 3977, 1711,
  10, 1075, 1496, 3299, 1127, 1690, 1122, 2228, 2936, 1292, 1987, 3940, 1323, 1929, 161, 2496, 291, 1269, 2488, 2246,
  3136, 389, 3866, 3099, 3008, 1511, 1319, 1915, 2315, 2013, 1228, 1732, 2478, 1873, 198, 3772, 2553, 2778, 116, 2466,
  1984, 569, 1719, 3240, 2732, 3488, 2353, 2968, 3222, 1710, 334, 1515, 2189, 3294, 3270, 3070, 1315, 2644, 827, 862,
  3628, 3882, 1048, 127, 1461, 3133,
]);
