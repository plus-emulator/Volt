import { readArenaEvent } from '../arena-event.ts';
import { readArenaRecord } from '../arena-record.ts';
import { readAvatarDetails } from '../avatar-details.ts';
import { readCatalogueProduct } from '../catalogue-product.ts';
import { readCataloguePromotion } from '../catalogue-promotion.ts';
import { readChatRecord } from '../chat-record.ts';
import { readCompletedTransaction } from '../completed-transaction.ts';
import { readCinematicOrder } from '../cinematic-order.ts';
import { readFriend } from '../friend.ts';
import { readFriendChange } from '../friend-change.ts';
import { readFurnitureState } from '../furniture-state.ts';
import { readGroupInvitationAnswer } from '../group-invitation.ts';
import { readGroupInvitationChange } from '../group-invitation.ts';
import { readGroupList } from '../group-list.ts';
import { readGroupMember } from '../group-member.ts';
import { readHashedVariable } from '../wired-variable.ts';
import { readInspectedObject } from '../inspected-object.ts';
import { readMarketFurniture } from '../market-furniture.ts';
import { readMessageContent } from '../message-content.ts';
import { readLongNumber } from '../long-number.ts';
import { readMoodLightSettings } from '../mood-light-settings.ts';
import { readOptionalLinkChoice } from '../link-choice.ts';
import { readOptionalRider } from '../roller-rider.ts';
import { readOptionalText } from '../optional-text.ts';
import { readOwnMarketOffer } from '../own-market-offer.ts';
import { readOwnedFurniture } from '../owned-furniture.ts';
import { readPictureOption } from '../picture-value.ts';
import { readPictureValue } from '../picture-value.ts';
import { readQuest } from '../quest.ts';
import { readRewardTrack } from '../reward-track.ts';
import { readRoomListing } from '../room-listing.ts';
import { readStackingChanges } from '../stacking-changes.ts';
import { readStoredFurniture } from '../stored-furniture.ts';
import { readTradeSide } from '../trade-side.ts';
import { readWarehousePlacement } from '../warehouse-placement.ts';
import { readWiredContext } from '../wired-context.ts';
import { readWiredContract } from '../wired-contract.ts';
import { readWiredMove } from '../wired-move.ts';
import { readWiredTradeTerms } from '../wired-trade-terms.ts';
import { readWiredVariable } from '../wired-variable.ts';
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
  CatalogueNode,
  CatalogueOffer,
  PointsBalance,
  OwnedBadge,
  WornBadge,
  BadgeLevel,
  BadgeRequirements,
  BadgeRarityCount,
  RelationshipSummary,
  ProfileGroup,
  RoomModel,
  RoomCategory,
  NamedPlayer,
  Permission,
  SavedFigure,
  PetPart,
  OwnedPet,
  OwnedBot,
  Breed,
  BadgePiece,
  BadgePart,
  GroupBadge,
  NumberedColor,
  FoundingRoom,
  Craftable,
  Ingredient,
  Video,
  Recoloring,
  FurnitureStateChange,
  WiredRefusalDetail,
  WiredSources,
  WiredRules,
  WiredBox,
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
  TalentTask,
  TalentReward,
  TalentLevel,
  RankedPlayer,
  Earning,
  ReportTopic,
  ReportTopicGroup,
  OwnReport,
  ReportPattern,
  StaffReport,
  PastVisit,
  OccupiedTile,
  MarketOffer,
  MarketDay,
  ClubOffer,
  ClubGiftRule,
  RecyclerProduct,
  RecyclerLevel,
  PromotableRoom,
  HotelPromotion,
  EventCategory,
  Forum,
  ForumThread,
  ForumMessage,
  Habbicon,
  HabbiconSet,
  OwnHabbicon,
  BredSeed,
  NewThingsCategory,
  OwnedEffect,
  PollChoice,
  PollQuestion,
  PollQuestionGroup,
  VoteCount,
  SavedSearch,
  WiredFault,
  RoomLogLine,
  HolderValue,
  Holding,
  PlayerHolding,
  Transaction,
  LobbyPlayer,
  SnowstormLobby,
  ArenaPlayer,
  ArenaFurniture,
  Subturn,
  TurnReport,
  ContestantResult,
  TeamResult,
  RankedContestant,
  MatchOffer,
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

const readCatalogueNode = (reader: PacketReader): CatalogueNode => ({
  isVisible: reader.readBoolean(),
  iconNumber: reader.readInteger(),
  pageId: reader.readInteger(),
  link: reader.readString(),
  title: reader.readString(),
  offerIds: reader.readList((entry) => entry.readInteger()),
  children: reader.readList(readCatalogueNode),
});

const readCatalogueOffer = (reader: PacketReader): CatalogueOffer => ({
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

const readBadgeRarityCount = (reader: PacketReader): BadgeRarityCount => ({
  rarity: reader.readByte(),
  badgeCount: reader.readInteger(),
});

const readRelationshipSummary = (reader: PacketReader): RelationshipSummary => ({
  relationship: reader.readInteger(),
  friendCount: reader.readInteger(),
  friendId: reader.readInteger(),
  friendName: reader.readString(),
  friendFigure: reader.readString(),
});

const readProfileGroup = (reader: PacketReader): ProfileGroup => ({
  id: reader.readInteger(),
  name: reader.readString(),
  badge: reader.readString(),
  firstColor: reader.readString(),
  secondColor: reader.readString(),
  isFavourite: reader.readBoolean(),
  ownerId: reader.readInteger(),
  hasForum: reader.readBoolean(),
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

const readNamedPlayer = (reader: PacketReader): NamedPlayer => ({
  id: reader.readInteger(),
  name: reader.readString(),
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

const readPetPart = (reader: PacketReader): PetPart => ({
  layerNumber: reader.readInteger(),
  partNumber: reader.readInteger(),
  paletteNumber: reader.readInteger(),
});

const readOwnedPet = (reader: PacketReader): OwnedPet => ({
  id: reader.readInteger(),
  name: reader.readString(),
  typeId: reader.readInteger(),
  paletteNumber: reader.readInteger(),
  color: reader.readString(),
  breedNumber: reader.readInteger(),
  parts: reader.readList(readPetPart),
  level: reader.readInteger(),
  rarity: reader.readInteger(),
});

const readOwnedBot = (reader: PacketReader): OwnedBot => ({
  id: reader.readInteger(),
  name: reader.readString(),
  motto: reader.readString(),
  gender: reader.readString(),
  figure: reader.readString(),
});

const readBreed = (reader: PacketReader): Breed => ({
  typeId: reader.readInteger(),
  breedNumber: reader.readInteger(),
  paletteNumber: reader.readInteger(),
  isSellable: reader.readBoolean(),
  isRare: reader.readBoolean(),
});

const readBadgePiece = (reader: PacketReader): BadgePiece => ({
  partId: reader.readInteger(),
  colorId: reader.readInteger(),
  position: reader.readInteger(),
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

const readFoundingRoom = (reader: PacketReader): FoundingRoom => ({
  id: reader.readInteger(),
  name: reader.readString(),
  hasRightsHolders: reader.readBoolean(),
});

const readCraftable = (reader: PacketReader): Craftable => ({
  recipeCode: reader.readString(),
  productCode: reader.readString(),
  className: reader.readString(),
});

const readIngredient = (reader: PacketReader): Ingredient => ({
  amount: reader.readInteger(),
  className: reader.readString(),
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

const readWiredRefusalDetail = (reader: PacketReader): WiredRefusalDetail => ({
  name: reader.readString(),
  value: reader.readString(),
});

const readWiredSources = (reader: PacketReader): WiredSources => ({
  values: reader.readList((entry) => entry.readInteger()),
});

const readWiredRules = (reader: PacketReader): WiredRules => ({
  isSupported: reader.readBoolean(),
  furnitureSources: reader.readList(readWiredSources),
  playerSources: reader.readList(readWiredSources),
  usualFurnitureSources: reader.readList((entry) => entry.readInteger()),
  usualPlayerSources: reader.readList((entry) => entry.readInteger()),
  canPickWalls: reader.readBoolean(),
});

const readWiredBox = (reader: PacketReader): WiredBox => ({
  mostPicks: reader.readInteger(),
  picks: reader.readList((entry) => entry.readInteger()),
  secondPicks: reader.readList((entry) => entry.readInteger()),
  typeId: reader.readInteger(),
  furnitureId: reader.readInteger(),
  text: reader.readString(),
  numbers: reader.readList((entry) => entry.readInteger()),
  variableIds: reader.readList((entry) => entry.readString()),
  furnitureSources: reader.readList((entry) => entry.readInteger()),
  playerSources: reader.readList((entry) => entry.readInteger()),
  code: reader.readInteger(),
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
  createdAt: readLongNumber(reader),
  changedAt: readLongNumber(reader),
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

const readAchievement = (reader: PacketReader): Achievement => ({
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

const readTalentTask = (reader: PacketReader): TalentTask => ({
  achievementId: reader.readInteger(),
  level: reader.readInteger(),
  badgeCode: reader.readString(),
  status: reader.readInteger(),
  progress: reader.readInteger(),
  goal: reader.readInteger(),
});

const readTalentReward = (reader: PacketReader): TalentReward => ({
  productCode: reader.readString(),
  clubDays: reader.readInteger(),
});

const readTalentLevel = (reader: PacketReader): TalentLevel => ({
  level: reader.readInteger(),
  status: reader.readInteger(),
  tasks: reader.readList(readTalentTask),
  perks: reader.readList((entry) => entry.readString()),
  rewards: reader.readList(readTalentReward),
});

const readRankedPlayer = (reader: PacketReader): RankedPlayer => ({
  accountId: reader.readInteger(),
  name: reader.readString(),
  figure: reader.readString(),
  rank: reader.readInteger(),
  score: reader.readInteger(),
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
  subjectType: reader.readInteger(),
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

const readPastVisit = (reader: PacketReader): PastVisit => ({
  roomId: reader.readInteger(),
  roomName: reader.readString(),
  hour: reader.readInteger(),
  minute: reader.readInteger(),
});

const readOccupiedTile = (reader: PacketReader): OccupiedTile => ({ x: reader.readInteger(), y: reader.readInteger() });

const readMarketOffer = (reader: PacketReader): MarketOffer => ({
  id: reader.readInteger(),
  state: reader.readInteger(),
  furniture: readMarketFurniture(reader),
  price: reader.readInteger(),
  minutesLeft: reader.readInteger(),
  averagePrice: reader.readInteger(),
  offerCount: reader.readInteger(),
});

const readMarketDay = (reader: PacketReader): MarketDay => ({
  dayOffset: reader.readInteger(),
  averagePrice: reader.readInteger(),
  soldCount: reader.readInteger(),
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

const readRecyclerProduct = (reader: PacketReader): RecyclerProduct => ({
  code: reader.readString(),
  amount: reader.readInteger(),
  kind: reader.readString(),
  typeId: reader.readInteger(),
});

const readRecyclerLevel = (reader: PacketReader): RecyclerLevel => ({
  level: reader.readInteger(),
  odds: reader.readInteger(),
  products: reader.readList(readRecyclerProduct),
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

const readForum = (reader: PacketReader): Forum => ({
  groupId: reader.readInteger(),
  name: reader.readString(),
  description: reader.readString(),
  badge: reader.readString(),
  threadCount: reader.readInteger(),
  score: reader.readInteger(),
  messageCount: reader.readInteger(),
  unreadCount: reader.readInteger(),
  lastMessageId: reader.readInteger(),
  lastAuthorId: reader.readInteger(),
  lastAuthorName: reader.readString(),
  secondsSinceLast: reader.readInteger(),
});

const readForumThread = (reader: PacketReader): ForumThread => ({
  id: reader.readInteger(),
  authorId: reader.readInteger(),
  authorName: reader.readString(),
  title: reader.readString(),
  isPinned: reader.readBoolean(),
  isLocked: reader.readBoolean(),
  secondsSinceStart: reader.readInteger(),
  messageCount: reader.readInteger(),
  unreadCount: reader.readInteger(),
  lastMessageId: reader.readInteger(),
  lastAuthorId: reader.readInteger(),
  lastAuthorName: reader.readString(),
  secondsSinceLast: reader.readInteger(),
  visibility: reader.readByte(),
  moderatorId: reader.readInteger(),
  moderatorName: reader.readString(),
  secondsSinceModeration: reader.readInteger(),
});

const readForumMessage = (reader: PacketReader): ForumMessage => ({
  id: reader.readInteger(),
  position: reader.readInteger(),
  authorId: reader.readInteger(),
  authorName: reader.readString(),
  authorFigure: reader.readString(),
  secondsAgo: reader.readInteger(),
  text: reader.readString(),
  visibility: reader.readByte(),
  moderatorId: reader.readInteger(),
  moderatorName: reader.readString(),
  secondsSinceModeration: reader.readInteger(),
  authorMessageCount: reader.readInteger(),
});

const readHabbicon = (reader: PacketReader): Habbicon => ({
  id: reader.readInteger(),
  code: reader.readString(),
  setId: reader.readInteger(),
  state: reader.readInteger(),
  credits: reader.readInteger(),
  points: reader.readInteger(),
  pointsType: reader.readInteger(),
});

const readHabbiconSet = (reader: PacketReader): HabbiconSet => ({
  id: reader.readInteger(),
  code: reader.readString(),
  isComplete: reader.readBoolean(),
  rewardId: reader.readInteger(),
  rewardState: reader.readInteger(),
  credits: reader.readInteger(),
  points: reader.readInteger(),
  pointsType: reader.readInteger(),
  habbicons: reader.readList(readHabbicon),
});

const readOwnHabbicon = (reader: PacketReader): OwnHabbicon => ({
  id: reader.readInteger(),
  state: reader.readInteger(),
});

const readBredSeed = (reader: PacketReader): BredSeed => ({
  furnitureId: reader.readInteger(),
  typeId: reader.readInteger(),
  className: reader.readString(),
  ownerId: reader.readInteger(),
  ownerName: reader.readString(),
  rarity: reader.readInteger(),
  hasMutation: reader.readBoolean(),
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

const readWiredFault = (reader: PacketReader): WiredFault => ({
  id: reader.readInteger(),
  name: reader.readString(),
  category: reader.readString(),
  count: reader.readInteger(),
  millisecondsAgo: reader.readLong(),
});

const readRoomLogLine = (reader: PacketReader): RoomLogLine => ({
  id: reader.readLong(),
  level: reader.readByte(),
  origin: reader.readByte(),
  text: reader.readString(),
  writtenAt: reader.readLong(),
  writtenAtText: reader.readString(),
});

const readHolderValue = (reader: PacketReader): HolderValue => ({
  holderId: reader.readInteger(),
  value: reader.readInteger(),
});

const readHolding = (reader: PacketReader): Holding => ({
  holderType: reader.readInteger(),
  accountId: reader.readInteger(),
  name: reader.readString(),
  value: reader.readInteger(),
  createdAt: reader.readLong(),
  createdAtText: reader.readString(),
  changedAt: reader.readLong(),
  changedAtText: reader.readString(),
});

const readPlayerHolding = (reader: PacketReader): PlayerHolding => ({
  variableId: reader.readString(),
  value: reader.readInteger(),
  createdAt: reader.readLong(),
  createdAtText: reader.readString(),
  changedAt: reader.readLong(),
  changedAtText: reader.readString(),
});

const readTransaction = (reader: PacketReader): Transaction => ({
  id: reader.readLong(),
  roomId: reader.readInteger(),
  origin: reader.readInteger(),
  note: reader.readString(),
  accountId: reader.readInteger(),
  playerName: reader.readString(),
  happenedAt: reader.readLong(),
  time: reader.readString(),
  chestCount: reader.readInteger(),
  takenFurniture: reader.readInteger(),
  storedFurniture: reader.readInteger(),
  takenCredits: reader.readInteger(),
  storedCredits: reader.readInteger(),
});

const readLobbyPlayer = (reader: PacketReader): LobbyPlayer => ({
  playerId: reader.readInteger(),
  name: reader.readString(),
  figure: reader.readString(),
  gender: reader.readString(),
  team: reader.readInteger(),
  level: reader.readInteger(),
  totalScore: reader.readInteger(),
  scoreToNextLevel: reader.readInteger(),
});

const readSnowstormLobby = (reader: PacketReader): SnowstormLobby => ({
  matchId: reader.readInteger(),
  arenaName: reader.readString(),
  gameType: reader.readInteger(),
  arenaNumber: reader.readInteger(),
  teamCount: reader.readInteger(),
  capacity: reader.readInteger(),
  ownerName: reader.readString(),
  entryId: reader.readInteger(),
  players: reader.readList(readLobbyPlayer),
});

const readArenaPlayer = (reader: PacketReader): ArenaPlayer => ({
  playerId: reader.readInteger(),
  name: reader.readString(),
  figure: reader.readString(),
  gender: reader.readString(),
  team: reader.readInteger(),
});

const readArenaFurniture = (reader: PacketReader): ArenaFurniture => ({
  className: reader.readString(),
  id: reader.readInteger(),
  x: reader.readInteger(),
  y: reader.readInteger(),
  width: reader.readInteger(),
  length: reader.readInteger(),
  height: reader.readInteger(),
  rotation: reader.readInteger(),
  altitude: reader.readInteger(),
  canStandOn: reader.readBoolean(),
  state: readFurnitureState(reader),
});

const readSubturn = (reader: PacketReader): Subturn => ({ events: reader.readList(readArenaEvent) });

const readTurnReport = (reader: PacketReader): TurnReport => ({
  turn: reader.readInteger(),
  checksum: reader.readInteger(),
  subturns: reader.readList(readSubturn),
});

const readContestantResult = (reader: PacketReader): ContestantResult => ({
  name: reader.readString(),
  playerId: reader.readInteger(),
  figure: reader.readString(),
  gender: reader.readString(),
  score: reader.readInteger(),
  countedScore: reader.readInteger(),
  knockouts: reader.readInteger(),
  timesKnockedOut: reader.readInteger(),
  hits: reader.readInteger(),
  hitsTaken: reader.readInteger(),
  thrownSnowballs: reader.readInteger(),
  madeSnowballs: reader.readInteger(),
  takenSnowballs: reader.readInteger(),
  hitsOnTeammates: reader.readInteger(),
  knockoutsOfTeammates: reader.readInteger(),
});

const readTeamResult = (reader: PacketReader): TeamResult => ({
  team: reader.readInteger(),
  score: reader.readInteger(),
  players: reader.readList(readContestantResult),
});

const readRankedContestant = (reader: PacketReader): RankedContestant => ({
  id: reader.readInteger(),
  score: reader.readInteger(),
  rank: reader.readInteger(),
  name: reader.readString(),
  figure: reader.readString(),
  gender: reader.readString(),
});

const readMatchOffer = (reader: PacketReader): MatchOffer => ({
  id: reader.readInteger(),
  textKey: reader.readString(),
  credits: reader.readInteger(),
  points: reader.readInteger(),
  pointsType: reader.readInteger(),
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

    [
      1748,
      (reader) => ({
        kind: 'inventoryListed',
        pageCount: reader.readInteger(),
        pageNumber: reader.readInteger(),
        furniture: reader.readList(readOwnedFurniture),
      }),
    ],

    [2957, (reader) => ({ kind: 'inventoryAdded', furniture: reader.readList(readOwnedFurniture) })],

    [1825, (reader) => ({ kind: 'inventoryRemoved', furnitureId: reader.readInteger() })],

    [
      2856,
      (reader) => ({ kind: 'inventoryBatchRemoved', furnitureIds: reader.readList((entry) => entry.readInteger()) }),
    ],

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

    [
      1880,
      (reader) => ({
        kind: 'catalogueListed',
        root: readCatalogueNode(reader),
        hasNewPages: reader.readBoolean(),
        mode: reader.readString(),
      }),
    ],

    [
      3377,
      (reader) => ({
        kind: 'cataloguePageOpened',
        pageId: reader.readInteger(),
        mode: reader.readString(),
        layout: reader.readString(),
        images: reader.readList((entry) => entry.readString()),
        texts: reader.readList((entry) => entry.readString()),
        offers: reader.readList(readCatalogueOffer),
        chosenOfferId: reader.readInteger(),
        canUseSeasonalPoints: reader.readBoolean(),
        promotions: reader.readList(readCataloguePromotion),
      }),
    ],

    [2574, () => ({ kind: 'catalogueChanged' })],

    [1513, (reader) => ({ kind: 'purchaseCompleted', offerId: reader.readInteger() })],

    [3594, (reader) => ({ kind: 'purchaseRefused', reason: reader.readInteger() })],

    [
      2658,
      (reader) => ({ kind: 'productClaimChecked', claimName: reader.readString(), isClaimed: reader.readBoolean() }),
    ],

    [
      3458,
      (reader) => ({ kind: 'productClaimAnswered', claimName: reader.readString(), answer: reader.readInteger() }),
    ],

    [2083, () => ({ kind: 'voucherAccepted' })],

    [1367, () => ({ kind: 'voucherRefused' })],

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
      2191,
      (reader) => ({
        kind: 'tradeStarted',
        firstAccountId: reader.readInteger(),
        canFirstTrade: reader.readInteger(),
        secondAccountId: reader.readInteger(),
        canSecondTrade: reader.readInteger(),
      }),
    ],

    [1434, (reader) => ({ kind: 'tradeRefused', reason: reader.readInteger(), playerName: reader.readString() })],

    [1223, (reader) => ({ kind: 'tradeChanged', first: readTradeSide(reader), second: readTradeSide(reader) })],

    [2503, (reader) => ({ kind: 'tradeAccepted', accountId: reader.readInteger(), acceptance: reader.readInteger() })],

    [2280, () => ({ kind: 'tradeAwaitsConfirmation' })],

    [3601, () => ({ kind: 'tradeCompleted' })],

    [24, (reader) => ({ kind: 'tradeClosed', accountId: reader.readInteger(), reason: reader.readInteger() })],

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
      1746,
      (reader) => ({
        kind: 'relationshipsListed',
        accountId: reader.readInteger(),
        relationships: reader.readList(readRelationshipSummary),
      }),
    ],

    [
      1262,
      (reader) => ({
        kind: 'profileOpened',
        accountId: reader.readInteger(),
        name: reader.readString(),
        figure: reader.readString(),
        motto: reader.readString(),
        registeredOn: reader.readString(),
        achievementScore: reader.readInteger(),
        friendCount: reader.readInteger(),
        isFriend: reader.readBoolean(),
        hasAskedFriendship: reader.readBoolean(),
        presence: reader.readByte(),
        groups: reader.readList(readProfileGroup),
        secondsSinceVisit: reader.readInteger(),
        canOpen: reader.readBoolean(),
        isHidden: reader.readBoolean(),
        level: reader.readInteger(),
        levelProgress: reader.readInteger(),
        starGems: reader.readInteger(),
        canShowGames: reader.readBoolean(),
        canShowCollection: reader.readBoolean(),
        badgeCount: reader.readInteger(),
        achievementLevel: reader.readInteger(),
        rarityCounts: reader.readList(readBadgeRarityCount),
        badgeRank: reader.readInteger(),
      }),
    ],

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

    [
      139,
      (reader) => ({
        kind: 'roomSettingsDescribed',
        roomId: reader.readInteger(),
        name: reader.readString(),
        description: reader.readString(),
        access: reader.readInteger(),
        category: reader.readInteger(),
        capacity: reader.readInteger(),
        suggestedCapacity: reader.readInteger(),
        tags: reader.readList((entry) => entry.readString()),
        tradePolicy: reader.readInteger(),
        petEntry: reader.readInteger(),
        petEating: reader.readInteger(),
        walkingThrough: reader.readInteger(),
        wallHiding: reader.readInteger(),
        wallThickness: reader.readInteger(),
        floorThickness: reader.readInteger(),
        floodFilter: reader.readInteger(),
        isDoorTileExit: reader.readBoolean(),
        canFallAsleep: reader.readBoolean(),
        secondsToSleep: reader.readInteger(),
        hasIdleKick: reader.readBoolean(),
        secondsToIdleKick: reader.readInteger(),
        hasSilentPets: reader.readBoolean(),
        mutePolicy: reader.readInteger(),
        kickPolicy: reader.readInteger(),
        banPolicy: reader.readInteger(),
        isLocked: reader.readBoolean(),
      }),
    ],

    [2699, (reader) => ({ kind: 'roomSettingsSaved', roomId: reader.readInteger() })],

    [
      2153,
      (reader) => ({
        kind: 'roomSettingsRefused',
        roomId: reader.readInteger(),
        reason: reader.readInteger(),
        detail: reader.readString(),
      }),
    ],

    [
      3979,
      (reader) => ({
        kind: 'rightsHoldersListed',
        roomId: reader.readInteger(),
        players: reader.readList(readNamedPlayer),
      }),
    ],

    [748, (reader) => ({ kind: 'rightsGiven', roomId: reader.readInteger(), player: readNamedPlayer(reader) })],

    [462, (reader) => ({ kind: 'rightsRemoved', roomId: reader.readInteger(), accountId: reader.readInteger() })],

    [
      2282,
      (reader) => ({
        kind: 'bannedPlayersListed',
        roomId: reader.readInteger(),
        players: reader.readList(readNamedPlayer),
      }),
    ],

    [1462, (reader) => ({ kind: 'banLifted', roomId: reader.readInteger(), accountId: reader.readInteger() })],

    [2667, (reader) => ({ kind: 'filteredWordsListed', words: reader.readList((entry) => entry.readString()) })],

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

    [2545, (reader) => ({ kind: 'noteOpened', furnitureId: reader.readString(), content: reader.readString() })],

    [
      1949,
      (reader) => ({
        kind: 'moodLightOpened',
        settings: readMoodLightSettings(reader),
        isOn: reader.readBoolean(),
        furnitureId: reader.readInteger(),
      }),
    ],

    [
      106,
      (reader) => ({
        kind: 'giftOpened',
        productKind: reader.readString(),
        typeId: reader.readInteger(),
        productName: reader.readString(),
        furnitureId: reader.readInteger(),
        placedKind: reader.readString(),
        isInRoom: reader.readBoolean(),
        state: reader.readString(),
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

    [
      3863,
      (reader) => ({
        kind: 'petsListed',
        pageCount: reader.readInteger(),
        pageNumber: reader.readInteger(),
        pets: reader.readList(readOwnedPet),
      }),
    ],

    [1874, (reader) => ({ kind: 'petAdded', pet: readOwnedPet(reader), isNew: reader.readBoolean() })],

    [700, (reader) => ({ kind: 'petRemoved', petId: reader.readInteger() })],

    [3725, (reader) => ({ kind: 'botsListed', bots: reader.readList(readOwnedBot) })],

    [3787, (reader) => ({ kind: 'petPlacementRefused', reason: reader.readInteger() })],

    [
      386,
      (reader) => ({
        kind: 'petDescribed',
        id: reader.readInteger(),
        name: reader.readString(),
        level: reader.readInteger(),
        highestLevel: reader.readInteger(),
        experience: reader.readInteger(),
        experienceGoal: reader.readInteger(),
        energy: reader.readInteger(),
        fullEnergy: reader.readInteger(),
        happiness: reader.readInteger(),
        fullHappiness: reader.readInteger(),
        scratches: reader.readInteger(),
        ownerId: reader.readInteger(),
        ageInDays: reader.readInteger(),
        ownerName: reader.readString(),
        breedNumber: reader.readInteger(),
        hasSaddle: reader.readBoolean(),
        isRidden: reader.readBoolean(),
        skillLevels: reader.readList((entry) => entry.readInteger()),
        ridingPolicy: reader.readInteger(),
        canBreed: reader.readBoolean(),
        canHarvest: reader.readBoolean(),
        canRevive: reader.readBoolean(),
        rarity: reader.readInteger(),
        fullWellbeing: reader.readInteger(),
        wellbeing: reader.readInteger(),
        growth: reader.readInteger(),
        hasBreedingPermission: reader.readBoolean(),
      }),
    ],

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
      903,
      (reader) => ({
        kind: 'petTricksListed',
        petId: reader.readInteger(),
        tricks: reader.readList((entry) => entry.readInteger()),
        learnedTricks: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      3667,
      (reader) => ({
        kind: 'botSettingDescribed',
        botId: reader.readInteger(),
        setting: reader.readInteger(),
        value: reader.readString(),
      }),
    ],

    [
      2154,
      (reader) => ({ kind: 'breedsListed', productCode: reader.readString(), breeds: reader.readList(readBreed) }),
    ],

    [1133, (reader) => ({ kind: 'petNameChecked', reason: reader.readInteger(), detail: reader.readString() })],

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
      3763,
      (reader) => ({
        kind: 'groupDescribed',
        id: reader.readInteger(),
        isVisible: reader.readBoolean(),
        access: reader.readInteger(),
        name: reader.readString(),
        description: reader.readString(),
        badge: reader.readString(),
        roomId: reader.readInteger(),
        roomName: reader.readString(),
        membership: reader.readInteger(),
        memberCount: reader.readInteger(),
        isFavourite: reader.readBoolean(),
        foundedOn: reader.readString(),
        isOwner: reader.readBoolean(),
        isAdministrator: reader.readBoolean(),
        ownerName: reader.readString(),
        isOpening: reader.readBoolean(),
        canMembersDecorate: reader.readBoolean(),
        requestCount: reader.readInteger(),
        hasForum: reader.readBoolean(),
        capacity: reader.readInteger(),
        isInvitingOwnerOnly: reader.readBoolean(),
      }),
    ],

    [
      2767,
      (reader) => ({
        kind: 'foundingOptionsListed',
        price: reader.readInteger(),
        rooms: reader.readList(readFoundingRoom),
        badgePieces: reader.readList(readBadgePiece),
      }),
    ],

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

    [
      15,
      (reader) => ({
        kind: 'groupManagementOpened',
        rooms: reader.readList(readFoundingRoom),
        isOwner: reader.readBoolean(),
        groupId: reader.readInteger(),
        name: reader.readString(),
        description: reader.readString(),
        roomId: reader.readInteger(),
        firstColorId: reader.readInteger(),
        secondColorId: reader.readInteger(),
        access: reader.readInteger(),
        decorators: reader.readInteger(),
        isLocked: reader.readBoolean(),
        websiteUrl: reader.readString(),
        badgePieces: reader.readList(readBadgePiece),
        badge: reader.readString(),
        memberCount: reader.readInteger(),
        canAdministratorsInvite: reader.readBoolean(),
      }),
    ],

    [
      3872,
      (reader) => ({
        kind: 'groupMembersListed',
        groupId: reader.readInteger(),
        groupName: reader.readString(),
        roomId: reader.readInteger(),
        badge: reader.readString(),
        memberCount: reader.readInteger(),
        members: reader.readList(readGroupMember),
        canManage: reader.readBoolean(),
        pageSize: reader.readInteger(),
        pageNumber: reader.readInteger(),
        filter: reader.readInteger(),
        query: reader.readString(),
      }),
    ],

    [
      3616,
      (reader) => ({
        kind: 'groupMemberChanged',
        groupId: reader.readInteger(),
        role: reader.readInteger(),
        accountId: reader.readInteger(),
      }),
    ],

    [
      3071,
      (reader) => ({ kind: 'groupMemberRemoved', groupId: reader.readInteger(), accountId: reader.readInteger() }),
    ],

    [
      2317,
      (reader) => ({
        kind: 'groupMembershipRequested',
        groupId: reader.readInteger(),
        role: reader.readInteger(),
        accountId: reader.readInteger(),
        playerName: reader.readString(),
      }),
    ],

    [179, (reader) => ({ kind: 'groupMemberRefused', groupId: reader.readInteger(), reason: reader.readInteger() })],

    [869, (reader) => ({ kind: 'groupFounded', roomId: reader.readInteger(), groupId: reader.readInteger() })],

    [1806, (reader) => ({ kind: 'groupDeleted', groupId: reader.readInteger() })],

    [2593, (reader) => ({ kind: 'groupChanged', groupId: reader.readInteger() })],

    [1487, (reader) => ({ kind: 'groupJoinRefused', reason: reader.readInteger() })],

    [18, (reader) => ({ kind: 'groupEditRefused', reason: reader.readInteger() })],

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

    [
      1779,
      (reader) => ({
        kind: 'memberFurnitureCounted',
        accountId: reader.readInteger(),
        furnitureCount: reader.readInteger(),
      }),
    ],

    [1549, (reader) => ({ kind: 'ownGroupsListed', groups: reader.readList(readProfileGroup) })],

    [2366, (reader) => ({ kind: 'groupsListed', list: readGroupList(reader) })],

    [3181, (reader) => ({ kind: 'groupInvitationAnswered', answer: readGroupInvitationAnswer(reader) })],

    [3185, (reader) => ({ kind: 'groupInvitationsCounted', invitationCount: reader.readInteger() })],

    [49, (reader) => ({ kind: 'groupInvitationChanged', change: readGroupInvitationChange(reader) })],

    [1982, (reader) => ({ kind: 'groupBadgesListed', badges: reader.readList(readGroupBadge) })],

    [
      3447,
      (reader) => ({ kind: 'groupInvitationPolicyShown', result: reader.readInteger(), policy: reader.readInteger() }),
    ],

    [
      2661,
      (reader) => ({
        kind: 'groupInvitationSent',
        groupId: reader.readInteger(),
        accountId: reader.readInteger(),
        result: reader.readInteger(),
      }),
    ],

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

    [
      2241,
      (reader) => ({ kind: 'friendLockStarted', furnitureId: reader.readInteger(), isStarting: reader.readBoolean() }),
    ],

    [2896, (reader) => ({ kind: 'friendLockClosed', furnitureId: reader.readInteger() })],

    [
      3015,
      (reader) => ({
        kind: 'craftablesListed',
        craftables: reader.readList(readCraftable),
        ingredients: reader.readList((entry) => entry.readString()),
      }),
    ],

    [2913, (reader) => ({ kind: 'recipeDescribed', ingredients: reader.readList(readIngredient) })],

    [
      2125,
      (reader) => ({
        kind: 'recipesCounted',
        otherRecipeCount: reader.readInteger(),
        isComplete: reader.readBoolean(),
      }),
    ],

    [
      2783,
      (reader) => ({ kind: 'craftingFinished', isSuccessful: reader.readBoolean(), product: readCraftable(reader) }),
    ],

    [653, (reader) => ({ kind: 'mysteryKeysCounted', boxColor: reader.readString(), keyColor: reader.readString() })],

    [3692, () => ({ kind: 'mysteryBoxWaits' })],

    [2638, () => ({ kind: 'mysteryBoxReleased' })],

    [3220, (reader) => ({ kind: 'mysteryPrizeWon', productKind: reader.readString(), typeId: reader.readInteger() })],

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

    [1851, () => ({ kind: 'recipientUnknown' })],

    [
      2824,
      (reader) => ({
        kind: 'giftUnaffordable',
        isMissingCredits: reader.readBoolean(),
        isMissingPoints: reader.readBoolean(),
      }),
    ],

    [63, (reader) => ({ kind: 'floorFurnitureStatesChanged', changes: reader.readList(readFurnitureStateChange) })],

    [
      321,
      (reader) => ({
        kind: 'wiredTriggerOpened',
        box: readWiredBox(reader),
        rules: readWiredRules(reader),
        contexts: reader.readList(readWiredContext),
        usualNumbers: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      2444,
      (reader) => ({
        kind: 'wiredActionOpened',
        box: readWiredBox(reader),
        delay: reader.readInteger(),
        rules: readWiredRules(reader),
        contexts: reader.readList(readWiredContext),
        usualNumbers: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      1584,
      (reader) => ({
        kind: 'wiredConditionOpened',
        box: readWiredBox(reader),
        quantifier: reader.readInteger(),
        rules: readWiredRules(reader),
        quantified: reader.readByte(),
        isNegative: reader.readBoolean(),
        contexts: reader.readList(readWiredContext),
        usualNumbers: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      59,
      (reader) => ({
        kind: 'wiredSelectorOpened',
        box: readWiredBox(reader),
        isFilter: reader.readBoolean(),
        isInverted: reader.readBoolean(),
        rules: readWiredRules(reader),
        contexts: reader.readList(readWiredContext),
        usualNumbers: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      1300,
      (reader) => ({
        kind: 'wiredAddonOpened',
        box: readWiredBox(reader),
        rules: readWiredRules(reader),
        contexts: reader.readList(readWiredContext),
        usualNumbers: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      268,
      (reader) => ({
        kind: 'wiredVariableOpened',
        box: readWiredBox(reader),
        rules: readWiredRules(reader),
        contexts: reader.readList(readWiredContext),
        usualNumbers: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [3200, () => ({ kind: 'wiredSaved' })],

    [
      615,
      (reader) => ({
        kind: 'wiredRefused',
        reason: reader.readString(),
        details: reader.readList(readWiredRefusalDetail),
      }),
    ],

    [629, (reader) => ({ kind: 'wiredPermissions', canChange: reader.readBoolean(), canRead: reader.readBoolean() })],

    [
      1020,
      (reader) => ({
        kind: 'wiredVariablesChanged',
        hash: reader.readInteger(),
        isLast: reader.readBoolean(),
        removedIds: reader.readList((entry) => entry.readString()),
        changed: reader.readList(readHashedVariable),
      }),
    ],

    [
      799,
      (reader) => ({
        kind: 'wiredKeyCreated',
        furnitureId: reader.readInteger(),
        isReadKey: reader.readBoolean(),
        key: reader.readString(),
      }),
    ],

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

    [
      437,
      (reader) => ({
        kind: 'achievementsListed',
        achievements: reader.readList(readAchievement),
        openCategory: reader.readString(),
      }),
    ],

    [3537, (reader) => ({ kind: 'achievementChanged', achievement: readAchievement(reader) })],

    [1931, (reader) => ({ kind: 'achievementScoreChanged', score: reader.readInteger() })],

    [1571, (reader) => ({ kind: 'questsListed', quests: reader.readList(readQuest), canOpen: reader.readBoolean() })],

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

    [
      1816,
      (reader) => ({
        kind: 'trackRewardClaimed',
        trackId: reader.readString(),
        rewardId: reader.readString(),
        result: reader.readInteger(),
      }),
    ],

    [
      3675,
      (reader) => ({
        kind: 'premiumBought',
        trackId: reader.readString(),
        result: reader.readInteger(),
        trackPoints: reader.readInteger(),
      }),
    ],

    [
      3917,
      (reader) => ({ kind: 'talentTrackListed', name: reader.readString(), levels: reader.readList(readTalentLevel) }),
    ],

    [
      847,
      (reader) => ({
        kind: 'talentLevelReached',
        name: reader.readString(),
        level: reader.readInteger(),
        perks: reader.readList((entry) => entry.readString()),
        rewards: reader.readList(readTalentReward),
      }),
    ],

    [
      1091,
      (reader) => ({
        kind: 'calendarShown',
        name: reader.readString(),
        image: reader.readString(),
        today: reader.readInteger(),
        dayCount: reader.readInteger(),
        openedDays: reader.readList((entry) => entry.readInteger()),
        missedDays: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      1309,
      (reader) => ({
        kind: 'calendarDoorOpened',
        isOpened: reader.readBoolean(),
        productCode: reader.readString(),
        image: reader.readString(),
        className: reader.readString(),
      }),
    ],

    [
      3153,
      (reader) => ({
        kind: 'badgeRankingListed',
        scope: reader.readInteger(),
        rarity: reader.readInteger(),
        page: reader.readInteger(),
        pageSize: reader.readInteger(),
        playerCount: reader.readInteger(),
        players: reader.readList(readRankedPlayer),
        hasOwnRank: reader.readBoolean(),
        ownRank: readRankedPlayer(reader),
      }),
    ],

    [2, (reader) => ({ kind: 'earningsListed', earnings: reader.readList(readEarning) })],

    [197, (reader) => ({ kind: 'earningsClaimed', category: reader.readByte(), isPaid: reader.readBoolean() })],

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

    [2730, (reader) => ({ kind: 'occupiedTilesListed', tiles: reader.readList(readOccupiedTile) })],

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
      2729,
      (reader) => ({
        kind: 'reportChatListed',
        reportId: reader.readInteger(),
        senderId: reader.readInteger(),
        reportedId: reader.readInteger(),
        chatRecordId: reader.readInteger(),
        chat: readChatRecord(reader),
      }),
    ],

    [912, (reader) => ({ kind: 'roomChatListed', chat: readChatRecord(reader) })],

    [
      2980,
      (reader) => ({
        kind: 'playerChatListed',
        accountId: reader.readInteger(),
        playerName: reader.readString(),
        chats: reader.readList(readChatRecord),
      }),
    ],

    [
      918,
      (reader) => ({
        kind: 'playerInspected',
        accountId: reader.readInteger(),
        name: reader.readString(),
        figure: reader.readString(),
        minutesSinceRegistration: reader.readInteger(),
        minutesSinceVisit: reader.readInteger(),
        isOnline: reader.readBoolean(),
        reportCount: reader.readInteger(),
        abusiveReportCount: reader.readInteger(),
        cautionCount: reader.readInteger(),
        banCount: reader.readInteger(),
        tradeLockCount: reader.readInteger(),
        tradeLockEnd: reader.readString(),
        lastPurchase: reader.readString(),
        identityId: reader.readInteger(),
        identityBanCount: reader.readInteger(),
        email: reader.readString(),
        classification: reader.readString(),
      }),
    ],

    [
      1643,
      (reader) => ({
        kind: 'roomInspected',
        roomId: reader.readInteger(),
        visitorCount: reader.readInteger(),
        isOwnerInside: reader.readBoolean(),
        ownerId: reader.readInteger(),
        ownerName: reader.readString(),
        isExisting: reader.readBoolean(),
        name: reader.readString(),
        description: reader.readString(),
        tags: reader.readList((entry) => entry.readString()),
        hasEvent: reader.readBoolean(),
      }),
    ],

    [
      634,
      (reader) => ({
        kind: 'pastVisitsListed',
        accountId: reader.readInteger(),
        playerName: reader.readString(),
        visits: reader.readList(readPastVisit),
      }),
    ],

    [
      2680,
      (reader) => ({
        kind: 'marketplaceDescribed',
        isOpen: reader.readBoolean(),
        commission: reader.readInteger(),
        tokenCredits: reader.readInteger(),
        tokens: reader.readInteger(),
        lowestPrice: reader.readInteger(),
        highestPrice: reader.readInteger(),
        offerHours: reader.readInteger(),
        averageDays: reader.readInteger(),
        feePercent: reader.readInteger(),
        revenueLimit: reader.readInteger(),
        halfFeePrice: reader.readInteger(),
      }),
    ],

    [
      2526,
      (reader) => ({
        kind: 'marketOffersFound',
        offers: reader.readList(readMarketOffer),
        offerCount: reader.readInteger(),
      }),
    ],

    [
      2404,
      (reader) => ({
        kind: 'ownMarketOffersListed',
        proceeds: reader.readInteger(),
        offers: reader.readList(readOwnMarketOffer),
      }),
    ],

    [
      3760,
      (reader) => ({
        kind: 'marketHistoryDescribed',
        averagePrice: reader.readInteger(),
        offerCount: reader.readInteger(),
        dayCount: reader.readInteger(),
        days: reader.readList(readMarketDay),
        furnitureKind: reader.readInteger(),
        typeId: reader.readInteger(),
        lowestPrice: reader.readInteger(),
        suggestedPrice: reader.readInteger(),
      }),
    ],

    [
      3793,
      (reader) => ({
        kind: 'marketPurchaseAnswered',
        answer: reader.readInteger(),
        newOfferId: reader.readInteger(),
        newPrice: reader.readInteger(),
        offerId: reader.readInteger(),
      }),
    ],

    [
      2086,
      (reader) => ({ kind: 'marketOfferCancelled', offerId: reader.readInteger(), isCancelled: reader.readBoolean() }),
    ],

    [1483, (reader) => ({ kind: 'sellingChecked', answer: reader.readInteger(), tokens: reader.readInteger() })],

    [2243, (reader) => ({ kind: 'marketOfferAnswered', answer: reader.readInteger() })],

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

    [2581, () => ({ kind: 'clubGiftTaken' })],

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

    [
      447,
      (reader) => ({ kind: 'recyclerDescribed', status: reader.readInteger(), secondsToWait: reader.readInteger() }),
    ],

    [599, (reader) => ({ kind: 'recyclingFinished', answer: reader.readInteger(), boxId: reader.readInteger() })],

    [3658, (reader) => ({ kind: 'recyclerPrizesListed', levels: reader.readList(readRecyclerLevel) })],

    [
      42,
      (reader) => ({
        kind: 'wrappingsListed',
        isOpen: reader.readBoolean(),
        price: reader.readInteger(),
        paidBoxTypeIds: reader.readList((entry) => entry.readInteger()),
        boxNumbers: reader.readList((entry) => entry.readInteger()),
        ribbonNumbers: reader.readList((entry) => entry.readInteger()),
        freeBoxTypeIds: reader.readList((entry) => entry.readInteger()),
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

    [
      3011,
      (reader) => ({
        kind: 'forumsListed',
        listNumber: reader.readInteger(),
        forumCount: reader.readInteger(),
        start: reader.readInteger(),
        forums: reader.readList(readForum),
      }),
    ],

    [
      734,
      (reader) => ({
        kind: 'forumOpened',
        forum: readForum(reader),
        readers: reader.readInteger(),
        repliers: reader.readInteger(),
        starters: reader.readInteger(),
        moderators: reader.readInteger(),
        readRefusal: reader.readString(),
        replyRefusal: reader.readString(),
        startRefusal: reader.readString(),
        moderateRefusal: reader.readString(),
        reportRefusal: reader.readString(),
        canChangeSettings: reader.readBoolean(),
        isStaff: reader.readBoolean(),
      }),
    ],

    [
      2295,
      (reader) => ({
        kind: 'forumThreadsListed',
        groupId: reader.readInteger(),
        start: reader.readInteger(),
        threads: reader.readList(readForumThread),
      }),
    ],

    [
      2626,
      (reader) => ({ kind: 'forumThreadChanged', groupId: reader.readInteger(), thread: readForumThread(reader) }),
    ],

    [
      3977,
      (reader) => ({ kind: 'forumThreadStarted', groupId: reader.readInteger(), thread: readForumThread(reader) }),
    ],

    [
      1711,
      (reader) => ({
        kind: 'forumMessagesListed',
        groupId: reader.readInteger(),
        threadId: reader.readInteger(),
        start: reader.readInteger(),
        messages: reader.readList(readForumMessage),
      }),
    ],

    [
      10,
      (reader) => ({
        kind: 'forumReplySent',
        groupId: reader.readInteger(),
        threadId: reader.readInteger(),
        message: readForumMessage(reader),
      }),
    ],

    [
      1075,
      (reader) => ({
        kind: 'forumMessageChanged',
        groupId: reader.readInteger(),
        threadId: reader.readInteger(),
        message: readForumMessage(reader),
      }),
    ],

    [1605, (reader) => ({ kind: 'unreadForumsCounted', unreadCount: reader.readInteger() })],

    [1496, (reader) => ({ kind: 'habbiconsListed', sets: reader.readList(readHabbiconSet) })],

    [
      3299,
      (reader) => ({
        kind: 'ownHabbiconsListed',
        habbicons: reader.readList(readOwnHabbicon),
        recentIds: reader.readList((entry) => entry.readInteger()),
      }),
    ],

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

    [1127, (reader) => ({ kind: 'petsBred', seed: readBredSeed(reader), secondSeed: readBredSeed(reader) })],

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

    [1122, (reader) => ({ kind: 'petPackageOpened', furnitureId: reader.readInteger() })],

    [
      2228,
      (reader) => ({
        kind: 'petPackageAnswered',
        furnitureId: reader.readInteger(),
        reason: reader.readInteger(),
        detail: reader.readString(),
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

    [
      2936,
      (reader) => ({
        kind: 'wiredLoadMeasured',
        cost: reader.readDouble(),
        mostCost: reader.readDouble(),
        isHeavy: reader.readBoolean(),
        floorFurniture: reader.readInteger(),
        mostFloorFurniture: reader.readInteger(),
        wallFurniture: reader.readInteger(),
        mostWallFurniture: reader.readInteger(),
        furnitureVariables: reader.readInteger(),
        mostFurnitureVariables: reader.readInteger(),
        playerVariables: reader.readInteger(),
        mostPlayerVariables: reader.readInteger(),
        roomVariables: reader.readInteger(),
        mostRoomVariables: reader.readInteger(),
      }),
    ],

    [1292, (reader) => ({ kind: 'wiredFaultsListed', faults: reader.readList(readWiredFault) })],

    [
      1987,
      (reader) => ({
        kind: 'roomLogListed',
        lineCount: reader.readInteger(),
        pageNumber: reader.readInteger(),
        pageSize: reader.readInteger(),
        lines: reader.readList(readRoomLogLine),
      }),
    ],

    [
      3940,
      (reader) => ({
        kind: 'wiredSettingsShown',
        changers: reader.readInteger(),
        readers: reader.readInteger(),
        timeZone: reader.readString(),
      }),
    ],

    [
      1323,
      (reader) => ({
        kind: 'wiredHoldersListed',
        holderKind: reader.readInteger(),
        variable: readWiredVariable(reader),
        holders: reader.readList(readHolderValue),
      }),
    ],

    [
      1929,
      (reader) => ({
        kind: 'holdingsListed',
        variableId: reader.readString(),
        holdingCount: reader.readInteger(),
        pageNumber: reader.readInteger(),
        pageSize: reader.readInteger(),
        holdings: reader.readList(readHolding),
        holderType: reader.readInteger(),
        order: reader.readInteger(),
      }),
    ],

    [
      161,
      (reader) => ({
        kind: 'playerHoldingsListed',
        holderType: reader.readInteger(),
        accountId: reader.readInteger(),
        name: reader.readString(),
        figure: reader.readString(),
        holdings: reader.readList(readPlayerHolding),
      }),
    ],

    [2496, (reader) => ({ kind: 'wiredObjectInspected', inspected: readInspectedObject(reader) })],

    [291, (reader) => ({ kind: 'wiredMenuRefused', reason: reader.readShort() })],

    [1269, (reader) => ({ kind: 'chestOffered', furnitureId: reader.readInteger() })],

    [
      2488,
      (reader) => ({
        kind: 'chestSettingsSaved',
        furnitureId: reader.readInteger(),
        isNoticeForm: reader.readBoolean(),
      }),
    ],

    [2246, (reader) => ({ kind: 'chestUpgraded', furnitureId: reader.readInteger(), result: reader.readInteger() })],

    [
      3136,
      (reader) => ({
        kind: 'chestCreditsCounted',
        furnitureId: reader.readInteger(),
        credits: reader.readInteger(),
        isUpdate: reader.readBoolean(),
      }),
    ],

    [
      389,
      (reader) => ({
        kind: 'chestFurnitureListed',
        furnitureId: reader.readInteger(),
        pageCount: reader.readInteger(),
        pageNumber: reader.readInteger(),
        furniture: reader.readList(readStoredFurniture),
      }),
    ],

    [
      3866,
      (reader) => ({
        kind: 'chestFurnitureChanged',
        furnitureId: reader.readInteger(),
        removedIds: reader.readList((entry) => entry.readInteger()),
        added: reader.readList(readStoredFurniture),
      }),
    ],

    [3099, (reader) => ({ kind: 'transactionFailed', reason: reader.readInteger() })],

    [3008, (reader) => ({ kind: 'transactionCompleted', transaction: readCompletedTransaction(reader) })],

    [
      1511,
      (reader) => ({
        kind: 'wiredTradeStarted',
        terms: readWiredTradeTerms(reader),
        hasOpenTerms: reader.readBoolean(),
        isReplacement: reader.readBoolean(),
        secondsLeft: reader.readInteger(),
      }),
    ],

    [
      1319,
      (reader) => ({
        kind: 'wiredTradeChanged',
        given: readTradeSide(reader),
        received: readTradeSide(reader),
        canAccept: reader.readBoolean(),
        times: reader.readInteger(),
      }),
    ],

    [1915, (reader) => ({ kind: 'wiredTradeCancelled', reason: reader.readInteger() })],

    [2315, () => ({ kind: 'wiredTradeCompleted' })],

    [2013, (reader) => ({ kind: 'wiredOfferRefused', reason: reader.readInteger() })],

    [1228, (reader) => ({ kind: 'contractOffered', furnitureId: reader.readInteger() })],

    [1732, (reader) => ({ kind: 'contractShown', contract: readWiredContract(reader) })],

    [
      2478,
      (reader) => ({
        kind: 'contractAnswered',
        furnitureId: reader.readInteger(),
        isSaved: reader.readBoolean(),
        problem: reader.readString(),
      }),
    ],

    [
      1873,
      (reader) => ({
        kind: 'transactionsListed',
        scope: reader.readInteger(),
        scopeId: reader.readLong(),
        total: reader.readInteger(),
        pageNumber: reader.readInteger(),
        pageSize: reader.readInteger(),
        transactions: reader.readList(readTransaction),
      }),
    ],

    [198, (reader) => ({ kind: 'sandboxFurnitureAnswered', result: reader.readInteger() })],

    [
      3772,
      (reader) => ({
        kind: 'snowstormDescribed',
        status: reader.readInteger(),
        blockedSeconds: reader.readInteger(),
        playedMatches: reader.readInteger(),
        matchesLeft: reader.readInteger(),
      }),
    ],

    [
      2553,
      (reader) => ({
        kind: 'matchesCounted',
        gameType: reader.readInteger(),
        matchesLeft: reader.readInteger(),
        playedMatches: reader.readInteger(),
      }),
    ],

    [2778, (reader) => ({ kind: 'lobbyOpened', lobby: readSnowstormLobby(reader) })],

    [116, (reader) => ({ kind: 'lobbyJoined', lobby: readSnowstormLobby(reader) })],

    [
      2466,
      (reader) => ({
        kind: 'lobbyPlayerJoined',
        player: readLobbyPlayer(reader),
        hasSwitchedTeam: reader.readBoolean(),
      }),
    ],

    [1984, (reader) => ({ kind: 'lobbyPlayerLeft', playerId: reader.readInteger() })],

    [569, (reader) => ({ kind: 'arenaQueued', position: reader.readInteger() })],

    [1719, (reader) => ({ kind: 'lobbyCountdownStarted', seconds: reader.readInteger() })],

    [3240, () => ({ kind: 'lobbyCountdownStopped' })],

    [2732, (reader) => ({ kind: 'joiningRefused', reason: reader.readInteger() })],

    [3488, (reader) => ({ kind: 'startingFailed', reason: reader.readInteger() })],

    [2353, (reader) => ({ kind: 'joiningBlocked', seconds: reader.readInteger() })],

    [2968, (reader) => ({ kind: 'matchPrepared', lobby: readSnowstormLobby(reader) })],

    [
      3222,
      (reader) => ({
        kind: 'arenaEntered',
        gameType: reader.readInteger(),
        arenaNumber: reader.readInteger(),
        teamCount: reader.readInteger(),
        players: reader.readList(readArenaPlayer),
        width: reader.readInteger(),
        length: reader.readInteger(),
        heightmap: reader.readString(),
        furniture: reader.readList(readArenaFurniture),
      }),
    ],

    [1710, (reader) => ({ kind: 'arenaLoadingRequested', gameType: reader.readInteger() })],

    [
      334,
      (reader) => ({
        kind: 'arenaLoadingCounted',
        percentage: reader.readInteger(),
        readyPlayerIds: reader.readList((entry) => entry.readInteger()),
      }),
    ],

    [
      1515,
      (reader) => ({
        kind: 'matchCountdownStarted',
        gameType: reader.readInteger(),
        roomType: reader.readString(),
        seconds: reader.readInteger(),
        objects: reader.readList(readArenaRecord),
      }),
    ],

    [2189, (reader) => ({ kind: 'matchStarted', seconds: reader.readInteger() })],

    [3294, (reader) => ({ kind: 'turnReported', report: readTurnReport(reader) })],

    [
      3270,
      (reader) => ({
        kind: 'arenaRestored',
        header: reader.readInteger(),
        secondsLeft: reader.readInteger(),
        totalSeconds: reader.readInteger(),
        objects: reader.readList(readArenaRecord),
        footer: reader.readInteger(),
        teamCount: reader.readInteger(),
        report: readTurnReport(reader),
      }),
    ],

    [
      3070,
      (reader) => ({
        kind: 'matchEnded',
        rematchSeconds: reader.readInteger(),
        isDeathMatch: reader.readBoolean(),
        outcome: reader.readInteger(),
        winningTeam: reader.readInteger(),
        teams: reader.readList(readTeamResult),
        mostKnockoutsId: reader.readInteger(),
        mostHitsId: reader.readInteger(),
      }),
    ],

    [1315, (reader) => ({ kind: 'previousRoomReturned', roomId: reader.readInteger() })],

    [2644, (reader) => ({ kind: 'rematchAccepted', playerId: reader.readInteger() })],

    [827, (reader) => ({ kind: 'arenaSpeechHeard', playerId: reader.readInteger(), text: reader.readString() })],

    [
      862,
      (reader) => ({
        kind: 'totalScoresListed',
        entries: reader.readList(readRankedContestant),
        entryCount: reader.readInteger(),
        gameType: reader.readInteger(),
      }),
    ],

    [
      3628,
      (reader) => ({
        kind: 'friendScoresListed',
        entries: reader.readList(readRankedContestant),
        entryCount: reader.readInteger(),
        gameType: reader.readInteger(),
      }),
    ],

    [
      3882,
      (reader) => ({
        kind: 'weeklyScoresListed',
        year: reader.readInteger(),
        week: reader.readInteger(),
        oldestWeek: reader.readInteger(),
        weeksAgo: reader.readInteger(),
        minutesToReset: reader.readInteger(),
        entries: reader.readList(readRankedContestant),
        entryCount: reader.readInteger(),
        gameType: reader.readInteger(),
      }),
    ],

    [
      1048,
      (reader) => ({
        kind: 'weeklyFriendScoresListed',
        year: reader.readInteger(),
        week: reader.readInteger(),
        oldestWeek: reader.readInteger(),
        weeksAgo: reader.readInteger(),
        minutesToReset: reader.readInteger(),
        entries: reader.readList(readRankedContestant),
        entryCount: reader.readInteger(),
        gameType: reader.readInteger(),
      }),
    ],

    [
      127,
      (reader) => ({
        kind: 'groupScoresListed',
        entries: reader.readList(readRankedContestant),
        entryCount: reader.readInteger(),
        gameType: reader.readInteger(),
        ownGroupId: reader.readInteger(),
      }),
    ],

    [
      1461,
      (reader) => ({
        kind: 'weeklyGroupScoresListed',
        year: reader.readInteger(),
        week: reader.readInteger(),
        oldestWeek: reader.readInteger(),
        weeksAgo: reader.readInteger(),
        minutesToReset: reader.readInteger(),
        entries: reader.readList(readRankedContestant),
        entryCount: reader.readInteger(),
        gameType: reader.readInteger(),
        ownGroupId: reader.readInteger(),
      }),
    ],

    [3133, (reader) => ({ kind: 'matchOffersListed', offers: reader.readList(readMatchOffer) })],
  ],
);
