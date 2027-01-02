import { readArenaEvent } from '../arena-event.ts';
import { readArenaRecord } from '../arena-record.ts';
import { readCatalogueProduct } from '../catalogue-product.ts';
import { readCataloguePromotion } from '../catalogue-promotion.ts';
import { readChatRecord } from '../chat-record.ts';
import { readCompletedTransaction } from '../completed-transaction.ts';
import { readCinematicOrder } from '../cinematic-order.ts';
import { readDailyQuest } from '../daily-quest.ts';
import { readFurnitureState } from '../furniture-state.ts';
import { readGroupInvitationAnswer } from '../group-invitation.ts';
import { readGroupInvitationChange } from '../group-invitation.ts';
import { readGroupList } from '../group-list.ts';
import { readGroupMember } from '../group-member.ts';
import { readHashedVariable } from '../wired-variable.ts';
import { readInspectedObject } from '../inspected-object.ts';
import { readMarketFurniture } from '../market-furniture.ts';
import { readMoodLightSettings } from '../mood-light-settings.ts';
import { readOptionalLinkChoice } from '../link-choice.ts';
import { readOptionalPackagedPet } from '../packaged-pet.ts';
import { readOwnMarketOffer } from '../own-market-offer.ts';
import { readOwnedFurniture } from '../owned-furniture.ts';
import { readPendingCaseAnswer } from '../pending-case.ts';
import { readQuest } from '../quest.ts';
import { readRoomListing } from '../room-listing.ts';
import { readStoredFurniture } from '../stored-furniture.ts';
import { readTradeSide } from '../trade-side.ts';
import { readWarehousePlacement } from '../warehouse-placement.ts';
import { readWiredContext } from '../wired-context.ts';
import { readWiredContract } from '../wired-contract.ts';
import { readWiredTradeTerms } from '../wired-trade-terms.ts';
import { readWiredVariable } from '../wired-variable.ts';
import { readWiredScreen } from '../wired-screen.ts';
import type { PacketReader } from '../packet-reader.ts';
import type {
  CatalogueNode,
  CatalogueOffer,
  BadgeRarityCount,
  RelationshipSummary,
  ProfileGroup,
  NamedPlayer,
  SavedFigure,
  OwnedPet,
  OwnedBot,
  Breed,
  BadgePiece,
  FoundingRoom,
  Craftable,
  Ingredient,
  Video,
  WiredRefusalDetail,
  WiredSources,
  WiredRules,
  WiredBox,
  LinkNetwork,
  LinkConnection,
  TalentTask,
  TalentReward,
  TalentLevel,
  RankedPlayer,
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
  PollChoice,
  PollQuestion,
  PollQuestionGroup,
  VoteCount,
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
  SentReportEntry,
  SanctionStep,
  OwnSanctionEntry,
  NestParent,
  BabyChance,
  PopularFigure,
  ClassifiedPlayer,
  NewcomerGiftProduct,
  NewcomerGift,
  NewcomerGiftStep,
  BotMenuChoice,
  HelpPartner,
  HallOfFamePlayer,
  ResolutionChoice,
  IncomingPacket,
} from './incoming-packets.ts';
import { readPetPart, readAchievement } from './incoming-readers.ts';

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

const readNamedPlayer = (reader: PacketReader): NamedPlayer => ({
  id: reader.readInteger(),
  name: reader.readString(),
});

const readSavedFigure = (reader: PacketReader): SavedFigure => ({
  slot: reader.readInteger(),
  figure: reader.readString(),
  gender: reader.readString(),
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

const readSentReportEntry = (reader: PacketReader): SentReportEntry => ({
  id: reader.readLong(),
  sentAt: reader.readLong(),
  text: reader.readString(),
  topicId: reader.readInteger(),
  subjectName: reader.readString(),
  decidedAt: reader.readLong(),
  hasAction: reader.readBoolean(),
  isDecidedByMachine: reader.readBoolean(),
  appealState: reader.readByte(),
  appealedAt: reader.readLong(),
  appealDecidedAt: reader.readLong(),
});

const readSanctionStep = (reader: PacketReader): SanctionStep => ({
  name: reader.readString(),
  hours: reader.readInteger(),
  probationDays: reader.readInteger(),
});

const readOwnSanctionEntry = (reader: PacketReader): OwnSanctionEntry => ({
  step: readSanctionStep(reader),
  reason: reader.readString(),
  isOnProbation: reader.readBoolean(),
  probationHours: reader.readInteger(),
  nextStep: readSanctionStep(reader),
});

const readNestParent = (reader: PacketReader): NestParent => ({
  petId: reader.readInteger(),
  name: reader.readString(),
  level: reader.readInteger(),
  figure: reader.readString(),
  ownerName: reader.readString(),
});

const readBabyChance = (reader: PacketReader): BabyChance => ({
  percentage: reader.readInteger(),
  paletteNumbers: reader.readList((entry) => entry.readInteger()),
});

const readPopularFigure = (reader: PacketReader): PopularFigure => ({
  gender: reader.readString(),
  figure: reader.readString(),
});

const readClassifiedPlayer = (reader: PacketReader): ClassifiedPlayer => ({
  accountId: reader.readInteger(),
  name: reader.readString(),
  className: reader.readString(),
});

const readNewcomerGiftProduct = (reader: PacketReader): NewcomerGiftProduct => ({
  code: reader.readString(),
  textKey: reader.readString(),
});

const readNewcomerGift = (reader: PacketReader): NewcomerGift => ({
  picture: reader.readString(),
  products: reader.readList(readNewcomerGiftProduct),
});

const readNewcomerGiftStep = (reader: PacketReader): NewcomerGiftStep => ({
  day: reader.readInteger(),
  step: reader.readInteger(),
  gifts: reader.readList(readNewcomerGift),
});

const readBotMenuChoice = (reader: PacketReader): BotMenuChoice => ({
  skill: reader.readInteger(),
  value: reader.readString(),
});

const readHelpPartner = (reader: PacketReader): HelpPartner => ({
  accountId: reader.readInteger(),
  name: reader.readString(),
  figure: reader.readString(),
});

const readHallOfFamePlayer = (reader: PacketReader): HallOfFamePlayer => ({
  accountId: reader.readInteger(),
  name: reader.readString(),
  figure: reader.readString(),
  rank: reader.readInteger(),
  score: reader.readInteger(),
});

const readResolutionChoice = (reader: PacketReader): ResolutionChoice => ({
  achievementId: reader.readInteger(),
  level: reader.readInteger(),
  badgeCode: reader.readString(),
  targetLevel: reader.readInteger(),
  state: reader.readInteger(),
});

type IncomingPacketReader = (reader: PacketReader) => IncomingPacket;

export const PANEL_PACKET_READERS: ReadonlyMap<number, IncomingPacketReader> = new Map<number, IncomingPacketReader>([
  [
    34,
    (reader) => ({
      kind: 'serverFailed',
      messageId: reader.readInteger(),
      errorCode: reader.readInteger(),
      time: reader.readString(),
    }),
  ],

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

  [
    1880,
    (reader) => ({
      kind: 'catalogueListed',
      root: readCatalogueNode(reader),
      hasNewPages: reader.readBoolean(),
      mode: reader.readString(),
    }),
  ],

  [3224, (reader) => ({ kind: 'catalogueOfferFound', offer: readCatalogueOffer(reader) })],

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

  [1513, (reader) => ({ kind: 'purchaseCompleted', offerId: reader.readInteger() })],

  [3594, (reader) => ({ kind: 'purchaseRefused', reason: reader.readInteger() })],

  [
    2658,
    (reader) => ({ kind: 'productClaimChecked', claimName: reader.readString(), isClaimed: reader.readBoolean() }),
  ],

  [3458, (reader) => ({ kind: 'productClaimAnswered', claimName: reader.readString(), answer: reader.readInteger() })],

  [2083, () => ({ kind: 'voucherAccepted' })],

  [1367, () => ({ kind: 'voucherRefused' })],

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

  [2154, (reader) => ({ kind: 'breedsListed', productCode: reader.readString(), breeds: reader.readList(readBreed) })],

  [1133, (reader) => ({ kind: 'petNameChecked', reason: reader.readInteger(), detail: reader.readString() })],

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
    2281,
    (reader) => ({
      kind: 'groupFurnitureDescribed',
      furnitureId: reader.readInteger(),
      groupId: reader.readInteger(),
      groupName: reader.readString(),
      roomId: reader.readInteger(),
      isMember: reader.readBoolean(),
      hasForum: reader.readBoolean(),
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

  [3071, (reader) => ({ kind: 'groupMemberRemoved', groupId: reader.readInteger(), accountId: reader.readInteger() })],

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

  [49, (reader) => ({ kind: 'groupInvitationChanged', change: readGroupInvitationChange(reader) })],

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
    (reader) => ({ kind: 'recipesCounted', otherRecipeCount: reader.readInteger(), isComplete: reader.readBoolean() }),
  ],

  [
    2783,
    (reader) => ({ kind: 'craftingFinished', isSuccessful: reader.readBoolean(), product: readCraftable(reader) }),
  ],

  [3692, () => ({ kind: 'mysteryBoxWaits' })],

  [2638, () => ({ kind: 'mysteryBoxReleased' })],

  [3220, (reader) => ({ kind: 'mysteryPrizeWon', productKind: reader.readString(), typeId: reader.readInteger() })],

  [
    112,
    (reader) => ({
      kind: 'videosListed',
      furnitureId: reader.readInteger(),
      videos: reader.readList(readVideo),
      chosenVideoId: reader.readString(),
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
    (reader) => ({ kind: 'roomPictureAnswered', isSaved: reader.readBoolean(), isLimitReached: reader.readBoolean() }),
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

  [940, (reader) => ({ kind: 'wiredVariablesHashed', hash: reader.readInteger() })],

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

  [3878, (reader) => ({ kind: 'screenSetupOpened', screen: readWiredScreen(reader) })],

  [
    2001,
    (reader) => ({ kind: 'screenSetupAnswered', furnitureId: reader.readInteger(), problem: reader.readInteger() }),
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

  [2242, () => ({ kind: 'discRefused' })],

  [
    437,
    (reader) => ({
      kind: 'achievementsListed',
      achievements: reader.readList(readAchievement),
      openCategory: reader.readString(),
    }),
  ],

  [1571, (reader) => ({ kind: 'questsListed', quests: reader.readList(readQuest), canOpen: reader.readBoolean() })],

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

  [197, (reader) => ({ kind: 'earningsClaimed', category: reader.readByte(), isPaid: reader.readBoolean() })],

  [1797, (reader) => ({ kind: 'reportAnswered', verdict: reader.readInteger(), text: reader.readString() })],

  [3695, (reader) => ({ kind: 'reportReceived', outcome: reader.readInteger(), text: reader.readString() })],

  [1813, (reader) => ({ kind: 'reportReplied', text: reader.readString() })],

  [1088, (reader) => ({ kind: 'reportingDisabled', linkUrl: reader.readString() })],

  [3476, () => ({ kind: 'waitingReportsDeleted' })],

  [701, (reader) => ({ kind: 'sentReportsListed', reports: reader.readList(readSentReportEntry) })],

  [2688, (reader) => ({ kind: 'ownSanctionsListed', sanctions: reader.readList(readOwnSanctionEntry) })],

  [1802, (reader) => ({ kind: 'playerCautioned', text: reader.readString(), linkUrl: reader.readString() })],

  [
    1401,
    (reader) => ({
      kind: 'nextSanctionShown',
      reportId: reader.readInteger(),
      accountId: reader.readInteger(),
      name: reader.readString(),
      hours: reader.readInteger(),
      probationDays: reader.readInteger(),
      isAvatarOnly: reader.readBoolean(),
      tradeLock: reader.readString(),
      machineBan: reader.readString(),
    }),
  ],

  [1419, (reader) => ({ kind: 'hiddenWordsListed', words: reader.readList((entry) => entry.readString()) })],

  [631, (reader) => ({ kind: 'hiddenWordChanged', outcome: reader.readInteger(), word: reader.readString() })],

  [1788, (reader) => ({ kind: 'bullyReportAnswered', outcome: reader.readInteger() })],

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
      lastSanction: reader.readString(),
      hoursSinceSanction: reader.readInteger(),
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
    2876,
    (reader) => ({ kind: 'clubOffersListed', offers: reader.readList(readClubOffer), windowId: reader.readInteger() }),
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

  [
    2581,
    (reader) => ({ kind: 'clubGiftTaken', name: reader.readString(), products: reader.readList(readCatalogueProduct) }),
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

  [447, (reader) => ({ kind: 'recyclerDescribed', status: reader.readInteger(), secondsToWait: reader.readInteger() })],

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

  [2626, (reader) => ({ kind: 'forumThreadChanged', groupId: reader.readInteger(), thread: readForumThread(reader) })],

  [3977, (reader) => ({ kind: 'forumThreadStarted', groupId: reader.readInteger(), thread: readForumThread(reader) })],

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

  [1496, (reader) => ({ kind: 'habbiconsListed', sets: reader.readList(readHabbiconSet) })],

  [
    3299,
    (reader) => ({
      kind: 'ownHabbiconsListed',
      habbicons: reader.readList(readOwnHabbicon),
      recentIds: reader.readList((entry) => entry.readInteger()),
    }),
  ],

  [1127, (reader) => ({ kind: 'petsBred', seed: readBredSeed(reader), secondSeed: readBredSeed(reader) })],

  [
    1690,
    (reader) => ({
      kind: 'breedingAnswered',
      state: reader.readInteger(),
      petId: reader.readInteger(),
      partnerId: reader.readInteger(),
    }),
  ],

  [473, (reader) => ({ kind: 'nestRefused', reason: reader.readInteger() })],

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
    1122,
    (reader) => ({ kind: 'petPackageOpened', furnitureId: reader.readInteger(), pet: readOptionalPackagedPet(reader) }),
  ],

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
    (reader) => ({ kind: 'chestSettingsSaved', furnitureId: reader.readInteger(), isNoticeForm: reader.readBoolean() }),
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
    (reader) => ({ kind: 'lobbyPlayerJoined', player: readLobbyPlayer(reader), hasSwitchedTeam: reader.readBoolean() }),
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

  [
    1939,
    (reader) => ({
      kind: 'marketOffersTakenBack',
      offerIds: reader.readList((entry) => entry.readInteger()),
      isTakenBack: reader.readBoolean(),
    }),
  ],

  [425, (reader) => ({ kind: 'teleportersPaired', outcome: reader.readShort() })],

  [
    3109,
    (reader) => ({ kind: 'scratchRefused', requiredDays: reader.readInteger(), accountDays: reader.readInteger() }),
  ],

  [3792, (reader) => ({ kind: 'popularFiguresListed', figures: reader.readList(readPopularFigure) })],

  [
    3961,
    (reader) => ({
      kind: 'badgeDescribed',
      badgeId: reader.readInteger(),
      code: reader.readString(),
      ownerCount: reader.readInteger(),
      rarity: reader.readInteger(),
    }),
  ],

  [
    614,
    (reader) => ({ kind: 'badgeRequestAnswered', requestCode: reader.readString(), isFulfilled: reader.readBoolean() }),
  ],

  [1287, (reader) => ({ kind: 'poleNoteWanted', furnitureId: reader.readInteger(), location: reader.readString() })],

  [
    1306,
    (reader) => ({
      kind: 'nestQuestionAsked',
      nestId: reader.readInteger(),
      firstParent: readNestParent(reader),
      secondParent: readNestParent(reader),
      chances: reader.readList(readBabyChance),
      babyTypeId: reader.readInteger(),
    }),
  ],

  [935, (reader) => ({ kind: 'nestAnswered', nestId: reader.readInteger(), outcome: reader.readInteger() })],

  [798, (reader) => ({ kind: 'babyBorn', petId: reader.readInteger(), rarity: reader.readInteger() })],

  [3372, (reader) => ({ kind: 'roomCategoryWanted', reservedNumber: reader.readInteger() })],

  [1898, (reader) => ({ kind: 'playersClassified', players: reader.readList(readClassifiedPlayer) })],

  [
    2828,
    (reader) => ({
      kind: 'raidProtectionDescribed',
      roomId: reader.readInteger(),
      isEnabled: reader.readBoolean(),
      sensitivity: reader.readInteger(),
      action: reader.readInteger(),
      banSeconds: reader.readInteger(),
      isGuardEnabled: reader.readBoolean(),
      guardSeconds: reader.readInteger(),
      guardSensitivity: reader.readInteger(),
      isRaidActive: reader.readBoolean(),
      lastRaidTime: reader.readInteger(),
    }),
  ],

  [
    1665,
    (reader) => ({
      kind: 'raidProtectionAnswered',
      roomId: reader.readInteger(),
      result: reader.readInteger(),
      isEnabled: reader.readBoolean(),
      sensitivity: reader.readInteger(),
      action: reader.readInteger(),
      banSeconds: reader.readInteger(),
      isGuardEnabled: reader.readBoolean(),
      guardSeconds: reader.readInteger(),
      guardSensitivity: reader.readInteger(),
      isRaidActive: reader.readBoolean(),
      lastRaidTime: reader.readInteger(),
    }),
  ],

  [632, (reader) => ({ kind: 'newcomerGiftsOffered', steps: reader.readList(readNewcomerGiftStep) })],

  [1254, () => ({ kind: 'missedGiftsOffered' })],

  [
    2700,
    (reader) => ({ kind: 'botMenuChanged', botId: reader.readInteger(), choices: reader.readList(readBotMenuChoice) }),
  ],

  [1536, (reader) => ({ kind: 'botMenuOpened', botId: reader.readInteger() })],

  [99, (reader) => ({ kind: 'landmarkPointed', name: reader.readString() })],

  [1744, (reader) => ({ kind: 'requirementMissed', requirement: reader.readInteger() })],

  [2414, (reader) => ({ kind: 'linkFollowed', link: reader.readString() })],

  [
    3922,
    (reader) => ({
      kind: 'talentTrackLevelChecked',
      name: reader.readString(),
      level: reader.readInteger(),
      highestLevel: reader.readInteger(),
    }),
  ],

  [
    225,
    (reader) => ({
      kind: 'dutyChanged',
      isOnDuty: reader.readBoolean(),
      tourGuideCount: reader.readInteger(),
      questionGuideCount: reader.readInteger(),
      guardianCount: reader.readInteger(),
    }),
  ],

  [
    706,
    (reader) => ({
      kind: 'helpAttached',
      isGuide: reader.readBoolean(),
      requestType: reader.readInteger(),
      text: reader.readString(),
      waitSeconds: reader.readInteger(),
    }),
  ],

  [3514, (reader) => ({ kind: 'helpStarted', asker: readHelpPartner(reader), guide: readHelpPartner(reader) })],

  [2964, (reader) => ({ kind: 'helpMessageReceived', text: reader.readString(), senderId: reader.readInteger() })],

  [529, (reader) => ({ kind: 'helpPartnerTyped', isTyping: reader.readBoolean() })],

  [3580, (reader) => ({ kind: 'askerRoomFound', roomId: reader.readInteger() })],

  [3875, (reader) => ({ kind: 'helpInvitationSent', roomId: reader.readInteger(), roomName: reader.readString() })],

  [3232, (reader) => ({ kind: 'helpEnded', endedBy: reader.readInteger() })],

  [3194, () => ({ kind: 'helpDetached' })],

  [2032, (reader) => ({ kind: 'helpFailed', reason: reader.readInteger() })],

  [3205, (reader) => ({ kind: 'bullyReportJudged', verdict: reader.readInteger() })],

  [162, (reader) => ({ kind: 'pendingCaseChecked', answer: readPendingCaseAnswer(reader) })],

  [904, (reader) => ({ kind: 'chatReviewOffered', answerSeconds: reader.readInteger() })],

  [3100, (reader) => ({ kind: 'chatReviewStarted', voteSeconds: reader.readInteger(), record: reader.readString() })],

  [2082, (reader) => ({ kind: 'chatReviewVotesCounted', votes: reader.readList((entry) => entry.readInteger()) })],

  [
    3378,
    (reader) => ({
      kind: 'chatReviewDecided',
      verdict: reader.readInteger(),
      ownVote: reader.readInteger(),
      votes: reader.readList((entry) => entry.readInteger()),
    }),
  ],

  [1776, () => ({ kind: 'chatReviewDetached' })],

  [
    2079,
    (reader) => ({
      kind: 'communityGoalShown',
      isExpired: reader.readBoolean(),
      ownScore: reader.readInteger(),
      ownRank: reader.readInteger(),
      total: reader.readInteger(),
      level: reader.readInteger(),
      scoreToNextLevel: reader.readInteger(),
      percentToNextLevel: reader.readInteger(),
      code: reader.readString(),
      secondsLeft: reader.readInteger(),
      winnerCounts: reader.readList((entry) => entry.readInteger()),
    }),
  ],

  [
    1397,
    (reader) => ({
      kind: 'hallOfFameShown',
      goalCode: reader.readString(),
      players: reader.readList(readHallOfFamePlayer),
    }),
  ],

  [3096, (reader) => ({ kind: 'communityVoteAnswered', isCounted: reader.readBoolean() })],

  [
    1804,
    (reader) => ({
      kind: 'onlineGoalShown',
      state: reader.readInteger(),
      playersOnline: reader.readInteger(),
      playersNeeded: reader.readInteger(),
    }),
  ],

  [
    1525,
    (reader) => ({
      kind: 'competitionEntryAnswered',
      competitionId: reader.readInteger(),
      code: reader.readString(),
      result: reader.readInteger(),
      requiredClassNames: reader.readList((entry) => entry.readString()),
      missingClassNames: reader.readList((entry) => entry.readString()),
    }),
  ],

  [
    2065,
    (reader) => ({
      kind: 'competitionVotingDescribed',
      competitionId: reader.readInteger(),
      code: reader.readString(),
      access: reader.readInteger(),
      votesLeft: reader.readInteger(),
    }),
  ],

  [
    2264,
    (reader) => ({
      kind: 'competitionRoomsCounted',
      competitionId: reader.readInteger(),
      page: reader.readInteger(),
      pageCount: reader.readInteger(),
    }),
  ],

  [
    2446,
    (reader) => ({ kind: 'competitionEntryDescribed', isEntered: reader.readBoolean(), roomId: reader.readInteger() }),
  ],

  [
    2884,
    (reader) => ({
      kind: 'roomsListed',
      searchType: reader.readInteger(),
      query: reader.readString(),
      rooms: reader.readList(readRoomListing),
      hasPromotedRoom: reader.readBoolean(),
    }),
  ],

  [696, (reader) => ({ kind: 'dailyQuestShown', offer: readDailyQuest(reader) })],

  [2519, (reader) => ({ kind: 'seasonalQuestsListed', quests: reader.readList(readQuest) })],

  [2901, (reader) => ({ kind: 'dailyOfferShown', pageId: reader.readInteger(), offer: readCatalogueOffer(reader) })],

  [
    1855,
    (reader) => ({
      kind: 'resolutionsListed',
      furnitureId: reader.readInteger(),
      choices: reader.readList(readResolutionChoice),
      secondsToFinish: reader.readInteger(),
    }),
  ],

  [
    2476,
    (reader) => ({
      kind: 'resolutionProgressed',
      furnitureId: reader.readInteger(),
      achievementId: reader.readInteger(),
      badgeCode: reader.readString(),
      progress: reader.readInteger(),
      goal: reader.readInteger(),
      secondsLeft: reader.readInteger(),
    }),
  ],

  [872, (reader) => ({ kind: 'resolutionCompleted', className: reader.readString(), badgeCode: reader.readString() })],

  [
    1383,
    (reader) => ({
      kind: 'treasureHuntAdvanced',
      huntName: reader.readString(),
      foundCount: reader.readInteger(),
      treasureCount: reader.readInteger(),
      isFinished: reader.readBoolean(),
    }),
  ],

  [
    1843,
    (reader) => ({
      kind: 'treasureHuntRefused',
      huntName: reader.readString(),
      requiredLevel: reader.readInteger(),
      requiredMemberLevel: reader.readInteger(),
    }),
  ],

  [
    3978,
    (reader) => ({
      kind: 'treasureHuntWon',
      huntName: reader.readString(),
      accountId: reader.readInteger(),
      name: reader.readString(),
      figure: reader.readString(),
      gender: reader.readString(),
    }),
  ],

  [
    3963,
    (reader) => ({
      kind: 'rentableSpaceDescribed',
      isRented: reader.readBoolean(),
      refusal: reader.readInteger(),
      renterId: reader.readInteger(),
      renterName: reader.readString(),
      secondsLeft: reader.readInteger(),
      price: reader.readInteger(),
      pointsType: reader.readInteger(),
    }),
  ],

  [3937, (reader) => ({ kind: 'rentableSpaceRented', expiresAt: reader.readInteger() })],

  [359, (reader) => ({ kind: 'rentableSpaceRefused', refusal: reader.readInteger() })],

  [
    3528,
    (reader) => ({
      kind: 'rentOfferDescribed',
      isWallFurniture: reader.readBoolean(),
      className: reader.readString(),
      isBuyout: reader.readBoolean(),
      credits: reader.readInteger(),
      points: reader.readInteger(),
      pointsType: reader.readInteger(),
    }),
  ],

  [
    3685,
    (reader) => ({
      kind: 'limitedReleaseAnnounced',
      seconds: reader.readInteger(),
      pageId: reader.readInteger(),
      offerId: reader.readInteger(),
      productCode: reader.readString(),
    }),
  ],

  [2610, (reader) => ({ kind: 'raffleEntered', className: reader.readString() })],

  [1207, (reader) => ({ kind: 'raffleDrawn', className: reader.readString(), outcome: reader.readByte() })],

  [3600, () => ({ kind: 'limitedEditionSoldOut' })],

  [1284, (reader) => ({ kind: 'purchaseForbidden', reason: reader.readInteger() })],
]);
