import type { ArenaEvent } from '../arena-event.ts';
import type { ArenaRecord } from '../arena-record.ts';
import type { AvatarDetails } from '../avatar-details.ts';
import type { CatalogueProduct } from '../catalogue-product.ts';
import type { CataloguePromotion } from '../catalogue-promotion.ts';
import type { ChatRecord } from '../chat-record.ts';
import type { CompletedTransaction } from '../completed-transaction.ts';
import type { CinematicOrder } from '../cinematic-order.ts';
import type { DailyQuest } from '../daily-quest.ts';
import type { Friend } from '../friend.ts';
import type { FriendChange } from '../friend-change.ts';
import type { FurnitureState } from '../furniture-state.ts';
import type { GroupInvitationAnswer } from '../group-invitation.ts';
import type { GroupInvitationChange } from '../group-invitation.ts';
import type { GroupList } from '../group-list.ts';
import type { GroupMember } from '../group-member.ts';
import type { HashedVariable } from '../wired-variable.ts';
import type { InspectedObject } from '../inspected-object.ts';
import type { MarketFurniture } from '../market-furniture.ts';
import type { MessageContent } from '../message-content.ts';
import type { LongNumber } from '../long-number.ts';
import type { MoodLightSettings } from '../mood-light-settings.ts';
import type { OptionalLinkChoice } from '../link-choice.ts';
import type { OptionalPackagedPet } from '../packaged-pet.ts';
import type { OptionalRider } from '../roller-rider.ts';
import type { OptionalText } from '../optional-text.ts';
import type { OwnMarketOffer } from '../own-market-offer.ts';
import type { OwnedFurniture } from '../owned-furniture.ts';
import type { PendingCaseAnswer } from '../pending-case.ts';
import type { PictureOption } from '../picture-value.ts';
import type { PictureValue } from '../picture-value.ts';
import type { Quest } from '../quest.ts';
import type { RewardTrack } from '../reward-track.ts';
import type { RoomListing } from '../room-listing.ts';
import type { StackingChanges } from '../stacking-changes.ts';
import type { StoredFurniture } from '../stored-furniture.ts';
import type { TradeSide } from '../trade-side.ts';
import type { TrailingText } from '../trailing-text.ts';
import type { WarehousePlacement } from '../warehouse-placement.ts';
import type { WiredContext } from '../wired-context.ts';
import type { WiredContract } from '../wired-contract.ts';
import type { WiredMove } from '../wired-move.ts';
import type { WiredTradeTerms } from '../wired-trade-terms.ts';
import type { WiredVariable } from '../wired-variable.ts';
import type { WiredScreen } from '../wired-screen.ts';

export interface FurnitureOwner {
  readonly ownerId: number;
  readonly ownerName: string;
}

export interface FloorFurniture {
  readonly id: number;
  readonly typeId: number;
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
  readonly z: number;
  readonly height: number;
  readonly extra: number;
  readonly state: FurnitureState;
  readonly secondsToExpiration: number;
  readonly usagePolicy: number;
  readonly ownerId: number;
}

export interface WallFurniture {
  readonly id: number;
  readonly typeId: number;
  readonly wallPosition: string;
  readonly state: string;
  readonly secondsToExpiration: number;
  readonly usagePolicy: number;
  readonly ownerId: number;
}

export interface NoticeDetail {
  readonly name: string;
  readonly text: string;
}

export interface FriendCategory {
  readonly id: number;
  readonly name: string;
}

export interface FriendRequest {
  readonly playerId: number;
  readonly name: string;
  readonly figure: string;
}

export interface FoundPlayer {
  readonly id: number;
  readonly name: string;
  readonly motto: string;
  readonly isOnline: boolean;
  readonly canFollow: boolean;
  readonly externalName: string;
  readonly gender: number;
  readonly figure: string;
  readonly lastVisitAt: string;
}

export interface PastMessage {
  readonly senderId: number;
  readonly senderName: string;
  readonly senderFigure: string;
  readonly content: MessageContent;
  readonly secondsAgo: number;
  readonly id: string;
}

export interface RollerCargo {
  readonly furnitureId: number;
  readonly fromZ: number;
  readonly toZ: number;
}

export interface HiddenArea {
  readonly furnitureId: number;
  readonly isOn: boolean;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly length: number;
  readonly isInverted: boolean;
}

export interface Avatar {
  readonly accountId: number;
  readonly name: string;
  readonly motto: string;
  readonly figure: string;
  readonly roomIndex: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly rotation: number;
  readonly details: AvatarDetails;
}

export interface AvatarStatus {
  readonly roomIndex: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly headRotation: number;
  readonly bodyRotation: number;
  readonly reserved: number;
  readonly status: string;
  readonly roomGroupRole: number;
}

export interface RoomSection {
  readonly code: string;
  readonly title: string;
  readonly action: number;
  readonly isCollapsed: boolean;
  readonly viewMode: number;
  readonly rooms: readonly RoomListing[];
}

export interface CatalogueNode {
  readonly isVisible: boolean;
  readonly iconNumber: number;
  readonly pageId: number;
  readonly link: string;
  readonly title: string;
  readonly offerIds: readonly number[];
  readonly children: readonly CatalogueNode[];
}

export interface CatalogueOffer {
  readonly id: number;
  readonly productCode: string;
  readonly isRental: boolean;
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
  readonly silver: number;
  readonly canGift: boolean;
  readonly products: readonly CatalogueProduct[];
  readonly clubLevel: number;
  readonly canChooseQuantity: boolean;
  readonly isPet: boolean;
  readonly imagePath: string;
}

export interface PointsBalance {
  readonly pointsType: number;
  readonly amount: number;
}

export interface OwnedBadge {
  readonly id: number;
  readonly code: string;
  readonly ownerCount: number;
  readonly rarity: number;
}

export interface WornBadge {
  readonly slot: number;
  readonly code: string;
  readonly ownerCount: number;
  readonly rarity: number;
}

export interface BadgeLevel {
  readonly level: number;
  readonly requirement: number;
}

export interface BadgeRequirements {
  readonly name: string;
  readonly levels: readonly BadgeLevel[];
}

export interface BadgeRarityCount {
  readonly rarity: number;
  readonly badgeCount: number;
}

export interface RelationshipSummary {
  readonly relationship: number;
  readonly friendCount: number;
  readonly friendId: number;
  readonly friendName: string;
  readonly friendFigure: string;
}

export interface ProfileGroup {
  readonly id: number;
  readonly name: string;
  readonly badge: string;
  readonly firstColor: string;
  readonly secondColor: string;
  readonly isFavourite: boolean;
  readonly ownerId: number;
  readonly hasForum: boolean;
}

export interface RoomModel {
  readonly name: string;
  readonly tileCount: number;
  readonly width: number;
  readonly length: number;
  readonly requiredClubLevel: number;
}

export interface RoomCategory {
  readonly id: number;
  readonly name: string;
  readonly canChoose: boolean;
  readonly isAutomatic: boolean;
  readonly automaticKey: string;
  readonly globalKey: string;
  readonly isStaffOnly: boolean;
}

export interface NamedPlayer {
  readonly id: number;
  readonly name: string;
}

export interface Perk {
  readonly code: string;
  readonly denialKey: string;
  readonly isAllowed: boolean;
}

export interface Permission {
  readonly key: string;
  readonly level: number;
}

export interface SavedFigure {
  readonly slot: number;
  readonly figure: string;
  readonly gender: string;
}

export interface PetPart {
  readonly layerNumber: number;
  readonly partNumber: number;
  readonly paletteNumber: number;
}

export interface OwnedPet {
  readonly id: number;
  readonly name: string;
  readonly typeId: number;
  readonly paletteNumber: number;
  readonly color: string;
  readonly breedNumber: number;
  readonly parts: readonly PetPart[];
  readonly level: number;
  readonly rarity: number;
}

export interface OwnedBot {
  readonly id: number;
  readonly name: string;
  readonly motto: string;
  readonly gender: string;
  readonly figure: string;
}

export interface Breed {
  readonly typeId: number;
  readonly breedNumber: number;
  readonly paletteNumber: number;
  readonly isSellable: boolean;
  readonly isRare: boolean;
}

export interface BadgePiece {
  readonly partId: number;
  readonly colorId: number;
  readonly position: number;
}

export interface BadgePart {
  readonly id: number;
  readonly firstImage: string;
  readonly secondImage: string;
}

export interface GroupBadge {
  readonly groupId: number;
  readonly badge: string;
}

export interface NumberedColor {
  readonly id: number;
  readonly hexCode: string;
}

export interface FoundingRoom {
  readonly id: number;
  readonly name: string;
  readonly hasRightsHolders: boolean;
}

export interface Craftable {
  readonly recipeCode: string;
  readonly productCode: string;
  readonly className: string;
}

export interface Ingredient {
  readonly amount: number;
  readonly className: string;
}

export interface Video {
  readonly id: string;
  readonly title: string;
  readonly text: string;
}

export interface Recoloring {
  readonly furnitureIds: readonly number[];
  readonly red: number;
  readonly green: number;
  readonly blue: number;
}

export interface FurnitureStateChange {
  readonly furnitureId: number;
  readonly state: FurnitureState;
}

export interface WiredRefusalDetail {
  readonly name: string;
  readonly value: string;
}

export interface WiredSources {
  readonly values: readonly number[];
}

export interface WiredRules {
  readonly isSupported: boolean;
  readonly furnitureSources: readonly WiredSources[];
  readonly playerSources: readonly WiredSources[];
  readonly usualFurnitureSources: readonly number[];
  readonly usualPlayerSources: readonly number[];
  readonly canPickWalls: boolean;
}

export interface WiredBox {
  readonly mostPicks: number;
  readonly picks: readonly number[];
  readonly secondPicks: readonly number[];
  readonly typeId: number;
  readonly furnitureId: number;
  readonly text: string;
  readonly numbers: readonly number[];
  readonly variableIds: readonly string[];
  readonly furnitureSources: readonly number[];
  readonly playerSources: readonly number[];
  readonly code: number;
}

export interface RankingColumn {
  readonly type: number;
  readonly title: string;
  readonly width: number;
}

export interface RankingChoice {
  readonly variableId: string;
  readonly name: string;
}

export interface Ranking {
  readonly id: number;
  readonly revision: number;
  readonly title: string;
  readonly description: string;
  readonly tileX: number;
  readonly tileY: number;
  readonly shiftX: number;
  readonly altitude: number;
  readonly order: number;
  readonly columns: readonly RankingColumn[];
  readonly choices: readonly RankingChoice[];
  readonly firstVariableId: string;
  readonly pageSize: number;
}

export interface RankingRow {
  readonly rank: number;
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly value: string;
  readonly createdAt: number;
  readonly changedAt: number;
  readonly level: OptionalText;
  readonly valueText: OptionalText;
}

export interface LinkNetwork {
  readonly id: string;
  readonly name: string;
  readonly connectionCount: number;
  readonly isUsedInRoom: boolean;
}

export interface LinkConnection {
  readonly roomId: number;
  readonly roomName: string;
  readonly furnitureId: number;
  readonly isFromWarehouse: boolean;
  readonly isHearingOwnRoom: boolean;
}

export interface HolderMenuEntry {
  readonly id: number;
  readonly text: string;
  readonly isEnabled: boolean;
}

export interface VariablePicture {
  readonly id: number;
  readonly isForAvatars: boolean;
  readonly moment: number;
  readonly changeKinds: number;
  readonly isShownWhenPointedAt: boolean;
  readonly milliseconds: number;
  readonly category: number;
  readonly style: number;
  readonly color: number;
  readonly size: number;
  readonly shape: number;
  readonly lowest: LongNumber;
  readonly highest: LongNumber;
  readonly options: readonly PictureOption[];
}

export interface FurnitureLabel {
  readonly kind: number;
  readonly furnitureId: number;
  readonly text: string;
  readonly color: number;
  readonly audience: number;
  readonly isAlwaysOpen: boolean;
}

export interface FadedHolder {
  readonly id: number;
  readonly transparency: number;
  readonly isClickThrough: boolean;
  readonly easing: number;
}

export interface HighlightedHolder {
  readonly id: number;
  readonly style: number;
  readonly strength: number;
  readonly color: number;
  readonly animation: number;
  readonly easing: number;
}

export interface Song {
  readonly id: number;
  readonly code: string;
  readonly title: string;
  readonly arrangement: string;
  readonly milliseconds: number;
  readonly creator: string;
}

export interface MusicTrack {
  readonly discId: number;
  readonly songId: number;
}

export interface Achievement {
  readonly id: number;
  readonly level: number;
  readonly badgeCode: string;
  readonly levelStart: number;
  readonly goal: number;
  readonly rewardAmount: number;
  readonly rewardPointsType: number;
  readonly progress: number;
  readonly isFinished: boolean;
  readonly category: string;
  readonly subcategory: string;
  readonly levelCount: number;
  readonly displayMethod: number;
  readonly state: number;
}

export interface SentReward {
  readonly productType: number;
  readonly code: string;
  readonly detail: string;
  readonly amount: number;
}

export interface DailyTask {
  readonly idHigh: number;
  readonly id: number;
  readonly code: string;
  readonly questType: string;
  readonly isBonus: boolean;
  readonly imageVersion: string;
  readonly catalogueName: string;
  readonly goal: number;
  readonly progress: number;
  readonly status: number;
  readonly secondsLeft: number;
  readonly rewards: readonly SentReward[];
}

export interface TalentTask {
  readonly achievementId: number;
  readonly level: number;
  readonly badgeCode: string;
  readonly status: number;
  readonly progress: number;
  readonly goal: number;
}

export interface TalentReward {
  readonly productCode: string;
  readonly clubDays: number;
}

export interface TalentLevel {
  readonly level: number;
  readonly status: number;
  readonly tasks: readonly TalentTask[];
  readonly perks: readonly string[];
  readonly rewards: readonly TalentReward[];
}

export interface RankedPlayer {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly rank: number;
  readonly score: number;
}

export interface Earning {
  readonly category: number;
  readonly currency: number;
  readonly amount: number;
  readonly productCode: string;
}

export interface ReportTopic {
  readonly name: string;
  readonly id: number;
  readonly treatment: string;
}

export interface ReportTopicGroup {
  readonly name: string;
  readonly topics: readonly ReportTopic[];
}

export interface OwnReport {
  readonly id: string;
  readonly sentAt: string;
  readonly text: string;
}

export interface ReportPattern {
  readonly text: string;
  readonly start: number;
  readonly end: number;
}

export interface StaffReport {
  readonly id: number;
  readonly state: number;
  readonly sourceId: number;
  readonly topicId: number;
  readonly ageInMilliseconds: number;
  readonly priority: number;
  readonly groupingId: number;
  readonly senderId: number;
  readonly senderName: string;
  readonly reportedId: number;
  readonly reportedName: string;
  readonly handlerId: number;
  readonly handlerName: string;
  readonly text: string;
  readonly chatRecordId: number;
  readonly patterns: readonly ReportPattern[];
}

export interface PastVisit {
  readonly roomId: number;
  readonly roomName: string;
  readonly hour: number;
  readonly minute: number;
}

export interface OccupiedTile {
  readonly x: number;
  readonly y: number;
}

export interface MarketOffer {
  readonly id: number;
  readonly state: number;
  readonly furniture: MarketFurniture;
  readonly price: number;
  readonly minutesLeft: number;
  readonly averagePrice: number;
  readonly offerCount: number;
}

export interface MarketDay {
  readonly dayOffset: number;
  readonly averagePrice: number;
  readonly soldCount: number;
}

export interface ClubOffer {
  readonly id: number;
  readonly name: string;
  readonly isReserved: boolean;
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
  readonly isBest: boolean;
  readonly months: number;
  readonly extraDays: number;
  readonly canGift: boolean;
  readonly daysLeft: number;
  readonly endYear: number;
  readonly endMonth: number;
  readonly endDay: number;
}

export interface ClubGiftRule {
  readonly offerId: number;
  readonly isForClub: boolean;
  readonly neededDays: number;
  readonly isUnlocked: boolean;
}

export interface RecyclerProduct {
  readonly code: string;
  readonly amount: number;
  readonly kind: string;
  readonly typeId: number;
}

export interface RecyclerLevel {
  readonly level: number;
  readonly odds: number;
  readonly products: readonly RecyclerProduct[];
}

export interface PromotableRoom {
  readonly id: number;
  readonly name: string;
  readonly isUnavailable: boolean;
}

export interface HotelPromotion {
  readonly id: number;
  readonly title: string;
  readonly text: string;
  readonly buttonText: string;
  readonly linkType: number;
  readonly link: string;
  readonly imagePath: string;
}

export interface EventCategory {
  readonly id: number;
  readonly name: string;
  readonly canChoose: boolean;
}

export interface Forum {
  readonly groupId: number;
  readonly name: string;
  readonly description: string;
  readonly badge: string;
  readonly threadCount: number;
  readonly score: number;
  readonly messageCount: number;
  readonly unreadCount: number;
  readonly lastMessageId: number;
  readonly lastAuthorId: number;
  readonly lastAuthorName: string;
  readonly secondsSinceLast: number;
}

export interface ForumThread {
  readonly id: number;
  readonly authorId: number;
  readonly authorName: string;
  readonly title: string;
  readonly isPinned: boolean;
  readonly isLocked: boolean;
  readonly secondsSinceStart: number;
  readonly messageCount: number;
  readonly unreadCount: number;
  readonly lastMessageId: number;
  readonly lastAuthorId: number;
  readonly lastAuthorName: string;
  readonly secondsSinceLast: number;
  readonly visibility: number;
  readonly moderatorId: number;
  readonly moderatorName: string;
  readonly secondsSinceModeration: number;
}

export interface ForumMessage {
  readonly id: number;
  readonly position: number;
  readonly authorId: number;
  readonly authorName: string;
  readonly authorFigure: string;
  readonly secondsAgo: number;
  readonly text: string;
  readonly visibility: number;
  readonly moderatorId: number;
  readonly moderatorName: string;
  readonly secondsSinceModeration: number;
  readonly authorMessageCount: number;
}

export interface Habbicon {
  readonly id: number;
  readonly code: string;
  readonly setId: number;
  readonly state: number;
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
}

export interface HabbiconSet {
  readonly id: number;
  readonly code: string;
  readonly isComplete: boolean;
  readonly rewardId: number;
  readonly rewardState: number;
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
  readonly habbicons: readonly Habbicon[];
}

export interface OwnHabbicon {
  readonly id: number;
  readonly state: number;
}

export interface BredSeed {
  readonly furnitureId: number;
  readonly typeId: number;
  readonly className: string;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly rarity: number;
  readonly hasMutation: boolean;
}

export interface NewThingsCategory {
  readonly category: number;
  readonly ids: readonly number[];
}

export interface OwnedEffect {
  readonly effectId: number;
  readonly typeId: number;
  readonly duration: number;
  readonly quantity: number;
  readonly secondsLeft: number;
  readonly isPermanent: boolean;
}

export interface PollChoice {
  readonly value: string;
  readonly title: string;
  readonly category: number;
}

export interface PollQuestion {
  readonly id: number;
  readonly order: number;
  readonly type: number;
  readonly text: string;
  readonly category: number;
  readonly answerType: number;
  readonly choices: readonly PollChoice[];
}

export interface PollQuestionGroup {
  readonly question: PollQuestion;
  readonly followUps: readonly PollQuestion[];
}

export interface VoteCount {
  readonly answer: string;
  readonly count: number;
}

export interface SavedSearch {
  readonly id: number;
  readonly category: string;
  readonly query: string;
  readonly unused: string;
}

export interface WiredFault {
  readonly id: number;
  readonly name: string;
  readonly category: string;
  readonly count: number;
  readonly millisecondsAgo: number;
}

export interface RoomLogLine {
  readonly id: number;
  readonly level: number;
  readonly origin: number;
  readonly text: string;
  readonly writtenAt: number;
  readonly writtenAtText: string;
}

export interface HolderValue {
  readonly holderId: number;
  readonly value: number;
}

export interface Holding {
  readonly holderType: number;
  readonly accountId: number;
  readonly name: string;
  readonly value: number;
  readonly createdAt: number;
  readonly createdAtText: string;
  readonly changedAt: number;
  readonly changedAtText: string;
}

export interface PlayerHolding {
  readonly variableId: string;
  readonly value: number;
  readonly createdAt: number;
  readonly createdAtText: string;
  readonly changedAt: number;
  readonly changedAtText: string;
}

export interface Transaction {
  readonly id: number;
  readonly roomId: number;
  readonly origin: number;
  readonly note: string;
  readonly accountId: number;
  readonly playerName: string;
  readonly happenedAt: number;
  readonly time: string;
  readonly chestCount: number;
  readonly takenFurniture: number;
  readonly storedFurniture: number;
  readonly takenCredits: number;
  readonly storedCredits: number;
}

export interface LobbyPlayer {
  readonly playerId: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly team: number;
  readonly level: number;
  readonly totalScore: number;
  readonly scoreToNextLevel: number;
}

export interface SnowstormLobby {
  readonly matchId: number;
  readonly arenaName: string;
  readonly gameType: number;
  readonly arenaNumber: number;
  readonly teamCount: number;
  readonly capacity: number;
  readonly ownerName: string;
  readonly entryId: number;
  readonly players: readonly LobbyPlayer[];
}

export interface ArenaPlayer {
  readonly playerId: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly team: number;
}

export interface ArenaFurniture {
  readonly className: string;
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly length: number;
  readonly height: number;
  readonly rotation: number;
  readonly altitude: number;
  readonly canStandOn: boolean;
  readonly state: FurnitureState;
}

export interface Subturn {
  readonly events: readonly ArenaEvent[];
}

export interface TurnReport {
  readonly turn: number;
  readonly checksum: number;
  readonly subturns: readonly Subturn[];
}

export interface ContestantResult {
  readonly name: string;
  readonly playerId: number;
  readonly figure: string;
  readonly gender: string;
  readonly score: number;
  readonly countedScore: number;
  readonly knockouts: number;
  readonly timesKnockedOut: number;
  readonly hits: number;
  readonly hitsTaken: number;
  readonly thrownSnowballs: number;
  readonly madeSnowballs: number;
  readonly takenSnowballs: number;
  readonly hitsOnTeammates: number;
  readonly knockoutsOfTeammates: number;
}

export interface TeamResult {
  readonly team: number;
  readonly score: number;
  readonly players: readonly ContestantResult[];
}

export interface RankedContestant {
  readonly id: number;
  readonly score: number;
  readonly rank: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
}

export interface MatchOffer {
  readonly id: number;
  readonly textKey: string;
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
}

export interface SentReportEntry {
  readonly id: number;
  readonly sentAt: number;
  readonly text: string;
  readonly topicId: number;
  readonly subjectName: string;
  readonly decidedAt: number;
  readonly hasAction: boolean;
  readonly isDecidedByMachine: boolean;
  readonly appealState: number;
  readonly appealedAt: number;
  readonly appealDecidedAt: number;
}

export interface SanctionStep {
  readonly name: string;
  readonly hours: number;
  readonly probationDays: number;
}

export interface OwnSanctionEntry {
  readonly step: SanctionStep;
  readonly reason: string;
  readonly isOnProbation: boolean;
  readonly probationHours: number;
  readonly nextStep: SanctionStep;
}

export interface NestParent {
  readonly petId: number;
  readonly name: string;
  readonly level: number;
  readonly figure: string;
  readonly ownerName: string;
}

export interface BabyChance {
  readonly percentage: number;
  readonly paletteNumbers: readonly number[];
}

export interface PopularFigure {
  readonly gender: string;
  readonly figure: string;
}

export interface ClassifiedPlayer {
  readonly accountId: number;
  readonly name: string;
  readonly className: string;
}

export interface RoomQueuePlace {
  readonly name: string;
  readonly placesBefore: number;
}

export interface RoomQueueLine {
  readonly name: string;
  readonly target: number;
  readonly places: readonly RoomQueuePlace[];
}

export interface NewcomerGiftProduct {
  readonly code: string;
  readonly textKey: string;
}

export interface NewcomerGift {
  readonly picture: string;
  readonly products: readonly NewcomerGiftProduct[];
}

export interface NewcomerGiftStep {
  readonly day: number;
  readonly step: number;
  readonly gifts: readonly NewcomerGift[];
}

export interface BotMenuChoice {
  readonly skill: number;
  readonly value: string;
}

export interface HelpPartner {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
}

export interface HallOfFamePlayer {
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly rank: number;
  readonly score: number;
}

export interface ResolutionChoice {
  readonly achievementId: number;
  readonly level: number;
  readonly badgeCode: string;
  readonly targetLevel: number;
  readonly state: number;
}

export interface LoginAcceptedPacket {
  readonly kind: 'loginAccepted';
  readonly accountId: number;
  readonly suggestedActions: readonly number[];
  readonly identityId: number;
}

export interface LoginRefusedPacket {
  readonly kind: 'loginRefused';
  readonly reason: number;
}

export interface PingPacket {
  readonly kind: 'ping';
}

export interface RoomRefusedPacket {
  readonly kind: 'roomRefused';
  readonly reason: number;
  readonly detail: TrailingText;
}

export interface HotelErrorPacket {
  readonly kind: 'hotelError';
  readonly code: number;
}

export interface NoticeShownPacket {
  readonly kind: 'noticeShown';
  readonly topic: string;
  readonly details: readonly NoticeDetail[];
}

export interface ServerFailedPacket {
  readonly kind: 'serverFailed';
  readonly messageId: number;
  readonly errorCode: number;
  readonly time: string;
}

export interface AlertShownPacket {
  readonly kind: 'alertShown';
  readonly text: string;
}

export interface FriendLimitsPacket {
  readonly kind: 'friendLimits';
  readonly limit: number;
  readonly standardLimit: number;
  readonly clubLimit: number;
  readonly categories: readonly FriendCategory[];
}

export interface FriendsListedPacket {
  readonly kind: 'friendsListed';
  readonly pageCount: number;
  readonly page: number;
  readonly friends: readonly Friend[];
}

export interface FriendsChangedPacket {
  readonly kind: 'friendsChanged';
  readonly categories: readonly FriendCategory[];
  readonly changes: readonly FriendChange[];
}

export interface FriendRequestsListedPacket {
  readonly kind: 'friendRequestsListed';
  readonly requestCount: number;
  readonly requests: readonly FriendRequest[];
}

export interface FriendRequestReceivedPacket {
  readonly kind: 'friendRequestReceived';
  readonly playerId: number;
  readonly name: string;
  readonly figure: string;
}

export interface FriendMeetingAnsweredPacket {
  readonly kind: 'friendMeetingAnswered';
  readonly isFound: boolean;
}

export interface FriendNewsReceivedPacket {
  readonly kind: 'friendNewsReceived';
  readonly friendId: string;
  readonly news: number;
  readonly subject: string;
}

export interface FriendRequestRefusedPacket {
  readonly kind: 'friendRequestRefused';
  readonly refusedHeader: number;
  readonly reason: number;
}

export interface FollowRefusedPacket {
  readonly kind: 'followRefused';
  readonly reason: number;
}

export interface PlayersFoundPacket {
  readonly kind: 'playersFound';
  readonly friends: readonly FoundPlayer[];
  readonly strangers: readonly FoundPlayer[];
}

export interface PrivateMessageReceivedPacket {
  readonly kind: 'privateMessageReceived';
  readonly friendId: number;
  readonly content: MessageContent;
  readonly secondsAgo: number;
  readonly id: string;
  readonly confirmationId: number;
  readonly senderId: number;
  readonly senderName: string;
  readonly senderFigure: string;
}

export interface PrivateMessageRefusedPacket {
  readonly kind: 'privateMessageRefused';
  readonly reason: number;
  readonly friendId: number;
  readonly detail: string;
}

export interface PastMessagesListedPacket {
  readonly kind: 'pastMessagesListed';
  readonly friendId: number;
  readonly messages: readonly PastMessage[];
}

export interface InvitationReceivedPacket {
  readonly kind: 'invitationReceived';
  readonly friendId: number;
  readonly text: string;
}

export interface DoorbellRungPacket {
  readonly kind: 'doorbellRung';
  readonly playerName: string;
}

export interface DoorOpenedPacket {
  readonly kind: 'doorOpened';
  readonly roomId: number;
  readonly playerName: string;
}

export interface DoorKeptShutPacket {
  readonly kind: 'doorKeptShut';
  readonly roomId: number;
  readonly playerName: string;
}

export interface RoomForwardedPacket {
  readonly kind: 'roomForwarded';
  readonly roomId: number;
}

export interface RoomsFoundPacket {
  readonly kind: 'roomsFound';
  readonly category: string;
  readonly query: string;
  readonly sections: readonly RoomSection[];
}

export interface RoomClosedPacket {
  readonly kind: 'roomClosed';
}

export interface RoomReadyPacket {
  readonly kind: 'roomReady';
  readonly modelName: string;
  readonly roomId: number;
}

export interface RoomEntryTilePacket {
  readonly kind: 'roomEntryTile';
  readonly x: number;
  readonly y: number;
  readonly rotation: number;
}

export interface RoomAppearancePacket {
  readonly kind: 'roomAppearance';
  readonly part: string;
  readonly value: string;
}

export interface FloorPlanPacket {
  readonly kind: 'floorPlan';
  readonly isZoomedIn: boolean;
  readonly wallHeight: number;
  readonly heightmap: string;
  readonly hiddenAreas: readonly HiddenArea[];
  readonly cameraX: number;
  readonly cameraY: number;
  readonly cameraZ: number;
}

export interface WallSettingsPacket {
  readonly kind: 'wallSettings';
  readonly isHidden: boolean;
  readonly wallThickness: number;
  readonly floorThickness: number;
}

export interface BuildingAllowedPacket {
  readonly kind: 'buildingAllowed';
  readonly roomId: number;
  readonly rightsLevel: number;
}

export interface BuildingForbiddenPacket {
  readonly kind: 'buildingForbidden';
  readonly roomId: number;
}

export interface StackingListedPacket {
  readonly kind: 'stackingListed';
  readonly width: number;
  readonly stackingCodes: readonly number[];
}

export interface ObjectsRolledPacket {
  readonly kind: 'objectsRolled';
  readonly fromX: number;
  readonly fromY: number;
  readonly toX: number;
  readonly toY: number;
  readonly cargo: readonly RollerCargo[];
  readonly rollerId: number;
  readonly rider: OptionalRider;
}

export interface StackingChangedPacket {
  readonly kind: 'stackingChanged';
  readonly changes: StackingChanges;
}

export interface InventoryListedPacket {
  readonly kind: 'inventoryListed';
  readonly pageCount: number;
  readonly pageNumber: number;
  readonly furniture: readonly OwnedFurniture[];
}

export interface InventoryAddedPacket {
  readonly kind: 'inventoryAdded';
  readonly furniture: readonly OwnedFurniture[];
}

export interface InventoryRemovedPacket {
  readonly kind: 'inventoryRemoved';
  readonly furnitureId: number;
}

export interface InventoryBatchRemovedPacket {
  readonly kind: 'inventoryBatchRemoved';
  readonly furnitureIds: readonly number[];
}

export interface InventoryOutdatedPacket {
  readonly kind: 'inventoryOutdated';
}

export interface FloorFurnitureListedPacket {
  readonly kind: 'floorFurnitureListed';
  readonly owners: readonly FurnitureOwner[];
  readonly furniture: readonly FloorFurniture[];
}

export interface FloorFurnitureAddedPacket {
  readonly kind: 'floorFurnitureAdded';
  readonly furniture: FloorFurniture;
  readonly ownerName: string;
}

export interface FloorFurnitureUpdatedPacket {
  readonly kind: 'floorFurnitureUpdated';
  readonly furniture: FloorFurniture;
}

export interface FloorFurnitureStateChangedPacket {
  readonly kind: 'floorFurnitureStateChanged';
  readonly furnitureId: number;
  readonly state: FurnitureState;
}

export interface FloorFurnitureRemovedPacket {
  readonly kind: 'floorFurnitureRemoved';
  readonly furnitureId: number;
  readonly isExpired: boolean;
  readonly playerId: number;
  readonly delay: number;
  readonly isHidden: boolean;
}

export interface WallFurnitureListedPacket {
  readonly kind: 'wallFurnitureListed';
  readonly owners: readonly FurnitureOwner[];
  readonly furniture: readonly WallFurniture[];
}

export interface WallFurnitureAddedPacket {
  readonly kind: 'wallFurnitureAdded';
  readonly furniture: WallFurniture;
  readonly ownerName: string;
}

export interface WallFurnitureUpdatedPacket {
  readonly kind: 'wallFurnitureUpdated';
  readonly furniture: WallFurniture;
}

export interface WallFurnitureRemovedPacket {
  readonly kind: 'wallFurnitureRemoved';
  readonly furnitureId: number;
  readonly playerId: number;
  readonly isHidden: boolean;
}

export interface AvatarsAddedPacket {
  readonly kind: 'avatarsAdded';
  readonly avatars: readonly Avatar[];
}

export interface AvatarStatusesChangedPacket {
  readonly kind: 'avatarStatusesChanged';
  readonly statuses: readonly AvatarStatus[];
}

export interface AvatarRemovedPacket {
  readonly kind: 'avatarRemoved';
  readonly roomIndex: number;
}

export interface RoomEnteredPacket {
  readonly kind: 'roomEntered';
  readonly roomId: number;
  readonly isOwner: boolean;
}

export interface AvatarSpokePacket {
  readonly kind: 'avatarSpoke';
  readonly roomIndex: number;
  readonly text: string;
  readonly gesture: number;
  readonly style: number;
  readonly links: number;
  readonly trackingId: number;
  readonly receiverRoomIndex: number;
  readonly bubbleWidth: number;
  readonly isNameHidden: boolean;
  readonly x: number;
  readonly y: number;
  readonly speechColor: number;
}

export interface AvatarShoutedPacket {
  readonly kind: 'avatarShouted';
  readonly roomIndex: number;
  readonly text: string;
  readonly gesture: number;
  readonly style: number;
  readonly links: number;
  readonly trackingId: number;
  readonly receiverRoomIndex: number;
  readonly bubbleWidth: number;
  readonly isNameHidden: boolean;
  readonly x: number;
  readonly y: number;
  readonly speechColor: number;
}

export interface AvatarWhisperedPacket {
  readonly kind: 'avatarWhispered';
  readonly roomIndex: number;
  readonly text: string;
  readonly gesture: number;
  readonly style: number;
  readonly links: number;
  readonly trackingId: number;
  readonly receiverRoomIndex: number;
  readonly bubbleWidth: number;
  readonly isNameHidden: boolean;
  readonly x: number;
  readonly y: number;
  readonly speechColor: number;
}

export interface AvatarExpressedPacket {
  readonly kind: 'avatarExpressed';
  readonly roomIndex: number;
  readonly expression: number;
}

export interface AvatarDancedPacket {
  readonly kind: 'avatarDanced';
  readonly roomIndex: number;
  readonly dance: number;
}

export interface AvatarGotEffectPacket {
  readonly kind: 'avatarGotEffect';
  readonly roomIndex: number;
  readonly effect: number;
  readonly delay: number;
}

export interface AvatarNumberShownPacket {
  readonly kind: 'avatarNumberShown';
  readonly roomIndex: number;
  readonly number: number;
}

export interface AvatarFellAsleepPacket {
  readonly kind: 'avatarFellAsleep';
  readonly roomIndex: number;
  readonly isAsleep: boolean;
}

export interface AvatarCarriedItemPacket {
  readonly kind: 'avatarCarriedItem';
  readonly roomIndex: number;
  readonly itemId: number;
}

export interface AvatarTypedPacket {
  readonly kind: 'avatarTyped';
  readonly roomIndex: number;
  readonly typing: number;
}

export interface AvatarChangedFigurePacket {
  readonly kind: 'avatarChangedFigure';
  readonly roomIndex: number;
  readonly figure: string;
  readonly gender: string;
  readonly motto: string;
  readonly achievementScore: number;
  readonly reservedText: string;
  readonly reservedNumber: number;
  readonly badgesRank: number;
}

export interface CreditsCountedPacket {
  readonly kind: 'creditsCounted';
  readonly credits: number;
}

export interface PointsCountedPacket {
  readonly kind: 'pointsCounted';
  readonly balances: readonly PointsBalance[];
}

export interface PointsChangedPacket {
  readonly kind: 'pointsChanged';
  readonly amount: number;
  readonly change: number;
  readonly pointsType: number;
}

export interface CatalogueListedPacket {
  readonly kind: 'catalogueListed';
  readonly root: CatalogueNode;
  readonly hasNewPages: boolean;
  readonly mode: string;
}

export interface CatalogueOfferFoundPacket {
  readonly kind: 'catalogueOfferFound';
  readonly offer: CatalogueOffer;
}

export interface CataloguePageOpenedPacket {
  readonly kind: 'cataloguePageOpened';
  readonly pageId: number;
  readonly mode: string;
  readonly layout: string;
  readonly images: readonly string[];
  readonly texts: readonly string[];
  readonly offers: readonly CatalogueOffer[];
  readonly chosenOfferId: number;
  readonly canUseSeasonalPoints: boolean;
  readonly promotions: readonly CataloguePromotion[];
}

export interface CatalogueChangedPacket {
  readonly kind: 'catalogueChanged';
}

export interface PurchaseCompletedPacket {
  readonly kind: 'purchaseCompleted';
  readonly offerId: number;
}

export interface PurchaseRefusedPacket {
  readonly kind: 'purchaseRefused';
  readonly reason: number;
}

export interface ProductClaimCheckedPacket {
  readonly kind: 'productClaimChecked';
  readonly claimName: string;
  readonly isClaimed: boolean;
}

export interface ProductClaimAnsweredPacket {
  readonly kind: 'productClaimAnswered';
  readonly claimName: string;
  readonly answer: number;
}

export interface VoucherAcceptedPacket {
  readonly kind: 'voucherAccepted';
}

export interface VoucherRefusedPacket {
  readonly kind: 'voucherRefused';
}

export interface PlayerDescribedPacket {
  readonly kind: 'playerDescribed';
  readonly id: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
  readonly motto: string;
  readonly reservedText: string;
  readonly isReserved: boolean;
  readonly respectsReceived: number;
  readonly respectsLeft: number;
  readonly scratchesLeft: number;
  readonly hasFriendStream: boolean;
  readonly lastOnlineAt: string;
  readonly canChangeName: boolean;
  readonly isLocked: boolean;
  readonly reservedNote: string;
  readonly respectRefillsLeft: number;
  readonly dailyRespects: number;
}

export interface RoomDescribedPacket {
  readonly kind: 'roomDescribed';
  readonly isEntering: boolean;
  readonly room: RoomListing;
  readonly isForwarding: boolean;
  readonly isStaffPick: boolean;
  readonly isGroupMember: boolean;
  readonly isMuted: boolean;
  readonly mutePolicy: number;
  readonly kickPolicy: number;
  readonly banPolicy: number;
}

export interface IgnoredListedPacket {
  readonly kind: 'ignoredListed';
  readonly accountIds: readonly number[];
}

export interface IgnoredChangedPacket {
  readonly kind: 'ignoredChanged';
  readonly outcome: number;
  readonly accountId: number;
}

export interface TradeStartedPacket {
  readonly kind: 'tradeStarted';
  readonly firstAccountId: number;
  readonly canFirstTrade: number;
  readonly secondAccountId: number;
  readonly canSecondTrade: number;
}

export interface TradeRefusedPacket {
  readonly kind: 'tradeRefused';
  readonly reason: number;
  readonly playerName: string;
}

export interface TradeChangedPacket {
  readonly kind: 'tradeChanged';
  readonly first: TradeSide;
  readonly second: TradeSide;
}

export interface TradeAcceptedPacket {
  readonly kind: 'tradeAccepted';
  readonly accountId: number;
  readonly acceptance: number;
}

export interface TradeAwaitsConfirmationPacket {
  readonly kind: 'tradeAwaitsConfirmation';
}

export interface TradeCompletedPacket {
  readonly kind: 'tradeCompleted';
}

export interface TradeClosedPacket {
  readonly kind: 'tradeClosed';
  readonly accountId: number;
  readonly reason: number;
}

export interface BadgesListedPacket {
  readonly kind: 'badgesListed';
  readonly pageCount: number;
  readonly page: number;
  readonly badges: readonly OwnedBadge[];
}

export interface WornBadgesListedPacket {
  readonly kind: 'wornBadgesListed';
  readonly accountId: number;
  readonly badges: readonly WornBadge[];
}

export interface BadgeRequirementsListedPacket {
  readonly kind: 'badgeRequirementsListed';
  readonly requirements: readonly BadgeRequirements[];
}

export interface RelationshipsListedPacket {
  readonly kind: 'relationshipsListed';
  readonly accountId: number;
  readonly relationships: readonly RelationshipSummary[];
}

export interface ProfileOpenedPacket {
  readonly kind: 'profileOpened';
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly motto: string;
  readonly registeredOn: string;
  readonly achievementScore: number;
  readonly friendCount: number;
  readonly isFriend: boolean;
  readonly hasAskedFriendship: boolean;
  readonly presence: number;
  readonly groups: readonly ProfileGroup[];
  readonly secondsSinceVisit: number;
  readonly canOpen: boolean;
  readonly isHidden: boolean;
  readonly level: number;
  readonly levelProgress: number;
  readonly starGems: number;
  readonly canShowGames: boolean;
  readonly canShowCollection: boolean;
  readonly badgeCount: number;
  readonly achievementLevel: number;
  readonly rarityCounts: readonly BadgeRarityCount[];
  readonly badgeRank: number;
}

export interface PickUpQuestionedPacket {
  readonly kind: 'pickUpQuestioned';
  readonly category: number;
  readonly furnitureId: number;
  readonly title: string;
  readonly body: string;
}

export interface MessagesOfTheDayShownPacket {
  readonly kind: 'messagesOfTheDayShown';
  readonly texts: readonly string[];
}

export interface ModeratorSpokePacket {
  readonly kind: 'moderatorSpoke';
  readonly text: string;
  readonly linkUrl: string;
}

export interface HotelClosesPacket {
  readonly kind: 'hotelCloses';
  readonly minutes: number;
}

export interface MaintenanceAnnouncedPacket {
  readonly kind: 'maintenanceAnnounced';
  readonly isUnderMaintenance: boolean;
  readonly minutes: number;
  readonly duration: number;
}

export interface PlayerRespectedPacket {
  readonly kind: 'playerRespected';
  readonly accountId: number;
  readonly respectCount: number;
}

export interface AchievementReachedPacket {
  readonly kind: 'achievementReached';
  readonly id: number;
  readonly level: number;
  readonly badgeId: number;
  readonly badgeCode: string;
  readonly score: number;
  readonly points: number;
  readonly pointsType: number;
  readonly bonusPoints: number;
  readonly achievementId: number;
  readonly replacedBadgeCode: string;
  readonly category: string;
  readonly canShowDialog: boolean;
  readonly ownerCount: number;
  readonly rarity: number;
}

export interface RoomModelsListedPacket {
  readonly kind: 'roomModelsListed';
  readonly models: readonly RoomModel[];
}

export interface RoomCategoriesListedPacket {
  readonly kind: 'roomCategoriesListed';
  readonly categories: readonly RoomCategory[];
}

export interface OwnRoomLimitDescribedPacket {
  readonly kind: 'ownRoomLimitDescribed';
  readonly refusal: number;
  readonly most: number;
}

export interface RoomCreatedPacket {
  readonly kind: 'roomCreated';
  readonly roomId: number;
  readonly name: string;
}

export interface FavouritesListedPacket {
  readonly kind: 'favouritesListed';
  readonly most: number;
  readonly roomIds: readonly number[];
}

export interface FavouriteChangedPacket {
  readonly kind: 'favouriteChanged';
  readonly roomId: number;
  readonly isFavourite: boolean;
}

export interface HomeRoomChosenPacket {
  readonly kind: 'homeRoomChosen';
  readonly homeRoomId: number;
  readonly roomIdToEnter: number;
}

export interface RoomChangedPacket {
  readonly kind: 'roomChanged';
  readonly roomId: number;
}

export interface RoomSettingsDescribedPacket {
  readonly kind: 'roomSettingsDescribed';
  readonly roomId: number;
  readonly name: string;
  readonly description: string;
  readonly access: number;
  readonly category: number;
  readonly capacity: number;
  readonly suggestedCapacity: number;
  readonly tags: readonly string[];
  readonly tradePolicy: number;
  readonly petEntry: number;
  readonly petEating: number;
  readonly walkingThrough: number;
  readonly wallHiding: number;
  readonly wallThickness: number;
  readonly floorThickness: number;
  readonly floodFilter: number;
  readonly isDoorTileExit: boolean;
  readonly canFallAsleep: boolean;
  readonly secondsToSleep: number;
  readonly hasIdleKick: boolean;
  readonly secondsToIdleKick: number;
  readonly hasSilentPets: boolean;
  readonly mutePolicy: number;
  readonly kickPolicy: number;
  readonly banPolicy: number;
  readonly isLocked: boolean;
}

export interface RoomSettingsSavedPacket {
  readonly kind: 'roomSettingsSaved';
  readonly roomId: number;
}

export interface RoomSettingsRefusedPacket {
  readonly kind: 'roomSettingsRefused';
  readonly roomId: number;
  readonly reason: number;
  readonly detail: string;
}

export interface RightsHoldersListedPacket {
  readonly kind: 'rightsHoldersListed';
  readonly roomId: number;
  readonly players: readonly NamedPlayer[];
}

export interface RightsGivenPacket {
  readonly kind: 'rightsGiven';
  readonly roomId: number;
  readonly player: NamedPlayer;
}

export interface RightsRemovedPacket {
  readonly kind: 'rightsRemoved';
  readonly roomId: number;
  readonly accountId: number;
}

export interface BannedPlayersListedPacket {
  readonly kind: 'bannedPlayersListed';
  readonly roomId: number;
  readonly players: readonly NamedPlayer[];
}

export interface BanLiftedPacket {
  readonly kind: 'banLifted';
  readonly roomId: number;
  readonly accountId: number;
}

export interface FilteredWordsListedPacket {
  readonly kind: 'filteredWordsListed';
  readonly words: readonly string[];
}

export interface PerksListedPacket {
  readonly kind: 'perksListed';
  readonly perks: readonly Perk[];
}

export interface PermissionsListedPacket {
  readonly kind: 'permissionsListed';
  readonly clubLevel: number;
  readonly securityLevel: number;
  readonly isAmbassador: boolean;
  readonly roleId: number;
  readonly roleName: string;
  readonly roleBadge: string;
  readonly permissions: readonly Permission[];
}

export interface GateMovedPacket {
  readonly kind: 'gateMoved';
  readonly furnitureId: number;
  readonly isOpen: number;
  readonly roomIndex: number;
}

export interface NoteOpenedPacket {
  readonly kind: 'noteOpened';
  readonly furnitureId: string;
  readonly content: string;
}

export interface MoodLightOpenedPacket {
  readonly kind: 'moodLightOpened';
  readonly settings: MoodLightSettings;
  readonly isOn: boolean;
  readonly furnitureId: number;
}

export interface GiftOpenedPacket {
  readonly kind: 'giftOpened';
  readonly productKind: string;
  readonly typeId: number;
  readonly productName: string;
  readonly furnitureId: number;
  readonly placedKind: string;
  readonly isInRoom: boolean;
  readonly state: string;
}

export interface PlayerChangedFigurePacket {
  readonly kind: 'playerChangedFigure';
  readonly figure: string;
  readonly gender: string;
}

export interface SoldGarmentsListedPacket {
  readonly kind: 'soldGarmentsListed';
  readonly garmentIds: readonly number[];
  readonly furnitureNames: readonly string[];
}

export interface SavedFiguresListedPacket {
  readonly kind: 'savedFiguresListed';
  readonly reserved: number;
  readonly savedFigures: readonly SavedFigure[];
}

export interface PetsListedPacket {
  readonly kind: 'petsListed';
  readonly pageCount: number;
  readonly pageNumber: number;
  readonly pets: readonly OwnedPet[];
}

export interface PetAddedPacket {
  readonly kind: 'petAdded';
  readonly pet: OwnedPet;
  readonly isNew: boolean;
}

export interface PetRemovedPacket {
  readonly kind: 'petRemoved';
  readonly petId: number;
}

export interface BotsListedPacket {
  readonly kind: 'botsListed';
  readonly bots: readonly OwnedBot[];
}

export interface PetPlacementRefusedPacket {
  readonly kind: 'petPlacementRefused';
  readonly reason: number;
}

export interface PetDescribedPacket {
  readonly kind: 'petDescribed';
  readonly id: number;
  readonly name: string;
  readonly level: number;
  readonly highestLevel: number;
  readonly experience: number;
  readonly experienceGoal: number;
  readonly energy: number;
  readonly fullEnergy: number;
  readonly happiness: number;
  readonly fullHappiness: number;
  readonly scratches: number;
  readonly ownerId: number;
  readonly ageInDays: number;
  readonly ownerName: string;
  readonly breedNumber: number;
  readonly hasSaddle: boolean;
  readonly isRidden: boolean;
  readonly skillLevels: readonly number[];
  readonly ridingPolicy: number;
  readonly canBreed: boolean;
  readonly canHarvest: boolean;
  readonly canRevive: boolean;
  readonly rarity: number;
  readonly fullWellbeing: number;
  readonly wellbeing: number;
  readonly growth: number;
  readonly hasBreedingPermission: boolean;
}

export interface PetGainedExperiencePacket {
  readonly kind: 'petGainedExperience';
  readonly petId: number;
  readonly roomIndex: number;
  readonly amount: number;
}

export interface PetTricksListedPacket {
  readonly kind: 'petTricksListed';
  readonly petId: number;
  readonly tricks: readonly number[];
  readonly learnedTricks: readonly number[];
}

export interface BotSettingDescribedPacket {
  readonly kind: 'botSettingDescribed';
  readonly botId: number;
  readonly setting: number;
  readonly value: string;
}

export interface BreedsListedPacket {
  readonly kind: 'breedsListed';
  readonly productCode: string;
  readonly breeds: readonly Breed[];
}

export interface PetNameCheckedPacket {
  readonly kind: 'petNameChecked';
  readonly reason: number;
  readonly detail: string;
}

export interface PluginMessageReceivedPacket {
  readonly kind: 'pluginMessageReceived';
  readonly name: string;
  readonly questionNumber: number;
  readonly content: string;
}

export interface WarehouseLimitChangedPacket {
  readonly kind: 'warehouseLimitChanged';
  readonly secondsLeft: number;
  readonly limit: number;
  readonly highestLimit: number;
  readonly secondsLeftWithGrace: number;
}

export interface WarehousePlacedCountedPacket {
  readonly kind: 'warehousePlacedCounted';
  readonly placedCount: number;
}

export interface WarehousePlacementQuestionedPacket {
  readonly kind: 'warehousePlacementQuestioned';
  readonly placement: WarehousePlacement;
}

export interface GroupDescribedPacket {
  readonly kind: 'groupDescribed';
  readonly id: number;
  readonly isVisible: boolean;
  readonly access: number;
  readonly name: string;
  readonly description: string;
  readonly badge: string;
  readonly roomId: number;
  readonly roomName: string;
  readonly membership: number;
  readonly memberCount: number;
  readonly isFavourite: boolean;
  readonly foundedOn: string;
  readonly isOwner: boolean;
  readonly isAdministrator: boolean;
  readonly ownerName: string;
  readonly isOpening: boolean;
  readonly canMembersDecorate: boolean;
  readonly requestCount: number;
  readonly hasForum: boolean;
  readonly capacity: number;
  readonly isInvitingOwnerOnly: boolean;
}

export interface GroupFurnitureDescribedPacket {
  readonly kind: 'groupFurnitureDescribed';
  readonly furnitureId: number;
  readonly groupId: number;
  readonly groupName: string;
  readonly roomId: number;
  readonly isMember: boolean;
  readonly hasForum: boolean;
}

export interface FoundingOptionsListedPacket {
  readonly kind: 'foundingOptionsListed';
  readonly price: number;
  readonly rooms: readonly FoundingRoom[];
  readonly badgePieces: readonly BadgePiece[];
}

export interface BadgePartsListedPacket {
  readonly kind: 'badgePartsListed';
  readonly bases: readonly BadgePart[];
  readonly symbols: readonly BadgePart[];
  readonly partColors: readonly NumberedColor[];
  readonly firstColors: readonly NumberedColor[];
  readonly secondColors: readonly NumberedColor[];
  readonly baseCodeIds: readonly number[];
  readonly symbolCodeIds: readonly number[];
}

export interface GroupManagementOpenedPacket {
  readonly kind: 'groupManagementOpened';
  readonly rooms: readonly FoundingRoom[];
  readonly isOwner: boolean;
  readonly groupId: number;
  readonly name: string;
  readonly description: string;
  readonly roomId: number;
  readonly firstColorId: number;
  readonly secondColorId: number;
  readonly access: number;
  readonly decorators: number;
  readonly isLocked: boolean;
  readonly websiteUrl: string;
  readonly badgePieces: readonly BadgePiece[];
  readonly badge: string;
  readonly memberCount: number;
  readonly canAdministratorsInvite: boolean;
}

export interface GroupMembersListedPacket {
  readonly kind: 'groupMembersListed';
  readonly groupId: number;
  readonly groupName: string;
  readonly roomId: number;
  readonly badge: string;
  readonly memberCount: number;
  readonly members: readonly GroupMember[];
  readonly canManage: boolean;
  readonly pageSize: number;
  readonly pageNumber: number;
  readonly filter: number;
  readonly query: string;
}

export interface GroupMemberChangedPacket {
  readonly kind: 'groupMemberChanged';
  readonly groupId: number;
  readonly role: number;
  readonly accountId: number;
}

export interface GroupMemberRemovedPacket {
  readonly kind: 'groupMemberRemoved';
  readonly groupId: number;
  readonly accountId: number;
}

export interface GroupMembershipRequestedPacket {
  readonly kind: 'groupMembershipRequested';
  readonly groupId: number;
  readonly role: number;
  readonly accountId: number;
  readonly playerName: string;
}

export interface GroupMemberRefusedPacket {
  readonly kind: 'groupMemberRefused';
  readonly groupId: number;
  readonly reason: number;
}

export interface GroupFoundedPacket {
  readonly kind: 'groupFounded';
  readonly roomId: number;
  readonly groupId: number;
}

export interface GroupDeletedPacket {
  readonly kind: 'groupDeleted';
  readonly groupId: number;
}

export interface GroupChangedPacket {
  readonly kind: 'groupChanged';
  readonly groupId: number;
}

export interface GroupJoinRefusedPacket {
  readonly kind: 'groupJoinRefused';
  readonly reason: number;
}

export interface GroupEditRefusedPacket {
  readonly kind: 'groupEditRefused';
  readonly reason: number;
}

export interface FavouriteGroupChangedPacket {
  readonly kind: 'favouriteGroupChanged';
  readonly accountId: number;
}

export interface AvatarChangedGroupPacket {
  readonly kind: 'avatarChangedGroup';
  readonly roomIndex: number;
  readonly groupId: number;
  readonly status: number;
  readonly groupName: string;
}

export interface MemberFurnitureCountedPacket {
  readonly kind: 'memberFurnitureCounted';
  readonly accountId: number;
  readonly furnitureCount: number;
}

export interface OwnGroupsListedPacket {
  readonly kind: 'ownGroupsListed';
  readonly groups: readonly ProfileGroup[];
}

export interface GroupsListedPacket {
  readonly kind: 'groupsListed';
  readonly list: GroupList;
}

export interface GroupInvitationAnsweredPacket {
  readonly kind: 'groupInvitationAnswered';
  readonly answer: GroupInvitationAnswer;
}

export interface GroupInvitationsCountedPacket {
  readonly kind: 'groupInvitationsCounted';
  readonly invitationCount: number;
}

export interface GroupInvitationChangedPacket {
  readonly kind: 'groupInvitationChanged';
  readonly change: GroupInvitationChange;
}

export interface GroupBadgesListedPacket {
  readonly kind: 'groupBadgesListed';
  readonly badges: readonly GroupBadge[];
}

export interface GroupInvitationPolicyShownPacket {
  readonly kind: 'groupInvitationPolicyShown';
  readonly result: number;
  readonly policy: number;
}

export interface GroupInvitationSentPacket {
  readonly kind: 'groupInvitationSent';
  readonly groupId: number;
  readonly accountId: number;
  readonly result: number;
}

export interface FloorFurnitureConcealedPacket {
  readonly kind: 'floorFurnitureConcealed';
  readonly furnitureIds: readonly number[];
  readonly playerId: number;
  readonly isHidden: boolean;
}

export interface WallFurnitureConcealedPacket {
  readonly kind: 'wallFurnitureConcealed';
  readonly furnitureIds: readonly number[];
  readonly playerId: number;
  readonly isHidden: boolean;
}

export interface AreaHiddenPacket {
  readonly kind: 'areaHidden';
  readonly furnitureId: number;
  readonly isOn: boolean;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly length: number;
  readonly isInverted: boolean;
}

export interface FurnitureRecoloredPacket {
  readonly kind: 'furnitureRecolored';
  readonly recolorings: readonly Recoloring[];
}

export interface FriendLockStartedPacket {
  readonly kind: 'friendLockStarted';
  readonly furnitureId: number;
  readonly isStarting: boolean;
}

export interface FriendLockClosedPacket {
  readonly kind: 'friendLockClosed';
  readonly furnitureId: number;
}

export interface CraftablesListedPacket {
  readonly kind: 'craftablesListed';
  readonly craftables: readonly Craftable[];
  readonly ingredients: readonly string[];
}

export interface RecipeDescribedPacket {
  readonly kind: 'recipeDescribed';
  readonly ingredients: readonly Ingredient[];
}

export interface RecipesCountedPacket {
  readonly kind: 'recipesCounted';
  readonly otherRecipeCount: number;
  readonly isComplete: boolean;
}

export interface CraftingFinishedPacket {
  readonly kind: 'craftingFinished';
  readonly isSuccessful: boolean;
  readonly product: Craftable;
}

export interface MysteryKeysCountedPacket {
  readonly kind: 'mysteryKeysCounted';
  readonly boxColor: string;
  readonly keyColor: string;
}

export interface MysteryBoxWaitsPacket {
  readonly kind: 'mysteryBoxWaits';
}

export interface MysteryBoxReleasedPacket {
  readonly kind: 'mysteryBoxReleased';
}

export interface MysteryPrizeWonPacket {
  readonly kind: 'mysteryPrizeWon';
  readonly productKind: string;
  readonly typeId: number;
}

export interface VideoStartedPacket {
  readonly kind: 'videoStarted';
  readonly furnitureId: number;
  readonly videoId: string;
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly playback: number;
}

export interface VideosListedPacket {
  readonly kind: 'videosListed';
  readonly furnitureId: number;
  readonly videos: readonly Video[];
  readonly chosenVideoId: string;
}

export interface RoomFlagsChangedPacket {
  readonly kind: 'roomFlagsChanged';
  readonly isPassingBlocked: boolean;
  readonly isChooserBlocked: boolean;
  readonly canMoveFreely: boolean;
  readonly isFurnitureHidden: boolean;
  readonly isReserved: boolean;
  readonly isCameraBlocked: boolean;
}

export interface CameraPricedPacket {
  readonly kind: 'cameraPriced';
  readonly posterCredits: number;
  readonly posterPoints: number;
  readonly publishingPoints: number;
}

export interface CameraRepliedPacket {
  readonly kind: 'cameraReplied';
  readonly details: string;
}

export interface PosterBoughtPacket {
  readonly kind: 'posterBought';
}

export interface PublishingAnsweredPacket {
  readonly kind: 'publishingAnswered';
  readonly isPublished: boolean;
  readonly secondsToWait: number;
}

export interface RoomPictureAnsweredPacket {
  readonly kind: 'roomPictureAnswered';
  readonly isSaved: boolean;
  readonly isLimitReached: boolean;
}

export interface RecipientUnknownPacket {
  readonly kind: 'recipientUnknown';
}

export interface GiftUnaffordablePacket {
  readonly kind: 'giftUnaffordable';
  readonly isMissingCredits: boolean;
  readonly isMissingPoints: boolean;
}

export interface FloorFurnitureStatesChangedPacket {
  readonly kind: 'floorFurnitureStatesChanged';
  readonly changes: readonly FurnitureStateChange[];
}

export interface WiredTriggerOpenedPacket {
  readonly kind: 'wiredTriggerOpened';
  readonly box: WiredBox;
  readonly rules: WiredRules;
  readonly contexts: readonly WiredContext[];
  readonly usualNumbers: readonly number[];
}

export interface WiredActionOpenedPacket {
  readonly kind: 'wiredActionOpened';
  readonly box: WiredBox;
  readonly delay: number;
  readonly rules: WiredRules;
  readonly contexts: readonly WiredContext[];
  readonly usualNumbers: readonly number[];
}

export interface WiredConditionOpenedPacket {
  readonly kind: 'wiredConditionOpened';
  readonly box: WiredBox;
  readonly quantifier: number;
  readonly rules: WiredRules;
  readonly quantified: number;
  readonly isNegative: boolean;
  readonly contexts: readonly WiredContext[];
  readonly usualNumbers: readonly number[];
}

export interface WiredSelectorOpenedPacket {
  readonly kind: 'wiredSelectorOpened';
  readonly box: WiredBox;
  readonly isFilter: boolean;
  readonly isInverted: boolean;
  readonly rules: WiredRules;
  readonly contexts: readonly WiredContext[];
  readonly usualNumbers: readonly number[];
}

export interface WiredAddonOpenedPacket {
  readonly kind: 'wiredAddonOpened';
  readonly box: WiredBox;
  readonly rules: WiredRules;
  readonly contexts: readonly WiredContext[];
  readonly usualNumbers: readonly number[];
}

export interface WiredVariableOpenedPacket {
  readonly kind: 'wiredVariableOpened';
  readonly box: WiredBox;
  readonly rules: WiredRules;
  readonly contexts: readonly WiredContext[];
  readonly usualNumbers: readonly number[];
}

export interface WiredSavedPacket {
  readonly kind: 'wiredSaved';
}

export interface WiredRefusedPacket {
  readonly kind: 'wiredRefused';
  readonly reason: string;
  readonly details: readonly WiredRefusalDetail[];
}

export interface WiredPermissionsPacket {
  readonly kind: 'wiredPermissions';
  readonly canChange: boolean;
  readonly canRead: boolean;
}

export interface WiredVariablesHashedPacket {
  readonly kind: 'wiredVariablesHashed';
  readonly hash: number;
}

export interface WiredVariablesChangedPacket {
  readonly kind: 'wiredVariablesChanged';
  readonly hash: number;
  readonly isLast: boolean;
  readonly removedIds: readonly string[];
  readonly changed: readonly HashedVariable[];
}

export interface WiredKeyCreatedPacket {
  readonly kind: 'wiredKeyCreated';
  readonly furnitureId: number;
  readonly isReadKey: boolean;
  readonly key: string;
}

export interface WiredMovedPacket {
  readonly kind: 'wiredMoved';
  readonly moves: readonly WiredMove[];
}

export interface FurnitureFadedPacket {
  readonly kind: 'furnitureFaded';
  readonly ids: readonly number[];
  readonly transparency: number;
  readonly isClickThrough: boolean;
  readonly easing: number;
}

export interface AvatarsFadedPacket {
  readonly kind: 'avatarsFaded';
  readonly ids: readonly number[];
  readonly transparency: number;
  readonly isClickThrough: boolean;
  readonly easing: number;
}

export interface FurnitureHighlightedPacket {
  readonly kind: 'furnitureHighlighted';
  readonly ids: readonly number[];
  readonly style: number;
  readonly strength: number;
  readonly color: number;
  readonly animation: number;
  readonly easing: number;
}

export interface AvatarsHighlightedPacket {
  readonly kind: 'avatarsHighlighted';
  readonly ids: readonly number[];
  readonly style: number;
  readonly strength: number;
  readonly color: number;
  readonly animation: number;
  readonly easing: number;
}

export interface FurnitureDisguisesListedPacket {
  readonly kind: 'furnitureDisguisesListed';
  readonly faded: readonly FadedHolder[];
  readonly highlighted: readonly HighlightedHolder[];
}

export interface AvatarDisguisesListedPacket {
  readonly kind: 'avatarDisguisesListed';
  readonly faded: readonly FadedHolder[];
  readonly highlighted: readonly HighlightedHolder[];
}

export interface LabelsListedPacket {
  readonly kind: 'labelsListed';
  readonly labels: readonly FurnitureLabel[];
}

export interface LabelsChangedPacket {
  readonly kind: 'labelsChanged';
  readonly changed: readonly FurnitureLabel[];
  readonly removedIds: readonly number[];
}

export interface VariablePicturesListedPacket {
  readonly kind: 'variablePicturesListed';
  readonly pictures: readonly VariablePicture[];
}

export interface VariablePicturesRemovedPacket {
  readonly kind: 'variablePicturesRemoved';
  readonly ids: readonly number[];
}

export interface PictureValuesChangedPacket {
  readonly kind: 'pictureValuesChanged';
  readonly isFirstList: boolean;
  readonly values: readonly PictureValue[];
}

export interface PictureValuesRemovedPacket {
  readonly kind: 'pictureValuesRemoved';
  readonly names: readonly string[];
}

export interface WiredEnvironmentChangedPacket {
  readonly kind: 'wiredEnvironmentChanged';
  readonly isAnsweringClicks: boolean;
  readonly achievements: readonly string[];
  readonly screenInputs: readonly string[];
  readonly hasScreens: boolean;
}

export interface ClickRulesChangedPacket {
  readonly kind: 'clickRulesChanged';
  readonly avatarClicks: number;
  readonly furnitureClicks: number;
}

export interface TeamGameChangedPacket {
  readonly kind: 'teamGameChanged';
  readonly isPlaying: boolean;
}

export interface AvatarClickAnsweredPacket {
  readonly kind: 'avatarClickAnswered';
  readonly roomIndex: number;
  readonly canSelect: boolean;
  readonly entries: readonly HolderMenuEntry[];
}

export interface FurnitureClickAnsweredPacket {
  readonly kind: 'furnitureClickAnswered';
  readonly furnitureId: number;
  readonly entries: readonly HolderMenuEntry[];
}

export interface ScreenSetupOfferedPacket {
  readonly kind: 'screenSetupOffered';
  readonly furnitureId: number;
}

export interface ScreenSetupOpenedPacket {
  readonly kind: 'screenSetupOpened';
  readonly screen: WiredScreen;
}

export interface ScreenSetupAnsweredPacket {
  readonly kind: 'screenSetupAnswered';
  readonly furnitureId: number;
  readonly problem: number;
}

export interface ScreenShownPacket {
  readonly kind: 'screenShown';
  readonly screen: WiredScreen;
}

export interface ScreenClosedPacket {
  readonly kind: 'screenClosed';
  readonly furnitureId: number;
}

export interface ScreenInputAnsweredPacket {
  readonly kind: 'screenInputAnswered';
  readonly furnitureId: number;
  readonly requestId: number;
  readonly input: string;
  readonly result: number;
  readonly value: string;
}

export interface CinematicOrderedPacket {
  readonly kind: 'cinematicOrdered';
  readonly roomId: number;
  readonly orders: readonly CinematicOrder[];
}

export interface LinkOpenedPacket {
  readonly kind: 'linkOpened';
  readonly furnitureId: number;
}

export interface LinkListedPacket {
  readonly kind: 'linkListed';
  readonly roomId: number;
  readonly furnitureId: number;
  readonly networkId: string;
  readonly isHearingOwnRoom: boolean;
  readonly networks: readonly LinkNetwork[];
}

export interface LinkAnsweredPacket {
  readonly kind: 'linkAnswered';
  readonly roomId: number;
  readonly furnitureId: number;
  readonly operation: number;
  readonly problem: number;
  readonly choice: OptionalLinkChoice;
  readonly removedNetworkId: string;
  readonly networks: readonly LinkNetwork[];
}

export interface LinkConnectionsListedPacket {
  readonly kind: 'linkConnectionsListed';
  readonly roomId: number;
  readonly furnitureId: number;
  readonly networkId: string;
  readonly connections: readonly LinkConnection[];
}

export interface LinkNetworkRemovedPacket {
  readonly kind: 'linkNetworkRemoved';
  readonly roomId: number;
  readonly furnitureId: number;
  readonly networkId: string;
}

export interface RankingsListedPacket {
  readonly kind: 'rankingsListed';
  readonly rankings: readonly Ranking[];
}

export interface RankingRowsListedPacket {
  readonly kind: 'rankingRowsListed';
  readonly rankingId: number;
  readonly revision: number;
  readonly variableId: string;
  readonly part: number;
  readonly rowCount: number;
  readonly rows: readonly RankingRow[];
}

export interface WiredRewardGivenPacket {
  readonly kind: 'wiredRewardGiven';
  readonly result: number;
}

export interface PreferencesListedPacket {
  readonly kind: 'preferencesListed';
  readonly hotelVolume: number;
  readonly furnitureVolume: number;
  readonly musicVolume: number;
  readonly hasOldChat: boolean;
  readonly isIgnoringInvitations: boolean;
  readonly isCameraStill: boolean;
  readonly interfaceFlags: number;
  readonly reservedNumber: number;
  readonly hasWiredMenu: boolean;
  readonly hasWiredInspector: boolean;
  readonly isWiredPlayTest: boolean;
  readonly reservedWiredNumber: number;
  readonly isWiredWhisperDisabled: boolean;
  readonly hasEveryWiredNotice: boolean;
  readonly wiredStyle: string;
  readonly chatSize: number;
  readonly chatMode: number;
  readonly bubbleWidth: number;
  readonly scrollSpeed: number;
  readonly onlineNotice: number;
  readonly keyboardLayout: number;
  readonly wiredVolume: number;
}

export interface SongsDescribedPacket {
  readonly kind: 'songsDescribed';
  readonly songs: readonly Song[];
}

export interface DiscRefusedPacket {
  readonly kind: 'discRefused';
}

export interface PlaylistListedPacket {
  readonly kind: 'playlistListed';
  readonly capacity: number;
  readonly tracks: readonly MusicTrack[];
}

export interface DiscsListedPacket {
  readonly kind: 'discsListed';
  readonly tracks: readonly MusicTrack[];
}

export interface OfficialSongFoundPacket {
  readonly kind: 'officialSongFound';
  readonly code: string;
  readonly songId: number;
}

export interface SongStartedPacket {
  readonly kind: 'songStarted';
  readonly songId: number;
  readonly position: number;
  readonly nextSongId: number;
  readonly nextPosition: number;
  readonly elapsedMilliseconds: number;
}

export interface WiredSamplePlayedPacket {
  readonly kind: 'wiredSamplePlayed';
  readonly roomId: number;
  readonly sampleId: number;
}

export interface AchievementsListedPacket {
  readonly kind: 'achievementsListed';
  readonly achievements: readonly Achievement[];
  readonly openCategory: string;
}

export interface AchievementChangedPacket {
  readonly kind: 'achievementChanged';
  readonly achievement: Achievement;
}

export interface AchievementScoreChangedPacket {
  readonly kind: 'achievementScoreChanged';
  readonly score: number;
}

export interface QuestsListedPacket {
  readonly kind: 'questsListed';
  readonly quests: readonly Quest[];
  readonly canOpen: boolean;
}

export interface QuestStartedPacket {
  readonly kind: 'questStarted';
  readonly quest: Quest;
}

export interface QuestCancelledPacket {
  readonly kind: 'questCancelled';
  readonly isExpired: boolean;
  readonly quest: Quest;
}

export interface QuestCompletedPacket {
  readonly kind: 'questCompleted';
  readonly quest: Quest;
  readonly canShowDialog: boolean;
}

export interface DailyTasksListedPacket {
  readonly kind: 'dailyTasksListed';
  readonly tasks: readonly DailyTask[];
}

export interface DailyTasksAddedPacket {
  readonly kind: 'dailyTasksAdded';
  readonly tasks: readonly DailyTask[];
}

export interface DailyTaskChangedPacket {
  readonly kind: 'dailyTaskChanged';
  readonly idHigh: number;
  readonly id: number;
  readonly progress: number;
  readonly status: number;
  readonly secondsLeft: number;
}

export interface RewardTracksListedPacket {
  readonly kind: 'rewardTracksListed';
  readonly isDisabled: boolean;
  readonly tracks: readonly RewardTrack[];
  readonly hasChanged: boolean;
}

export interface TrackTaskAdvancedPacket {
  readonly kind: 'trackTaskAdvanced';
  readonly trackId: string;
  readonly taskId: string;
  readonly progress: number;
  readonly trackPoints: number;
}

export interface TrackRewardClaimedPacket {
  readonly kind: 'trackRewardClaimed';
  readonly trackId: string;
  readonly rewardId: string;
  readonly result: number;
}

export interface PremiumBoughtPacket {
  readonly kind: 'premiumBought';
  readonly trackId: string;
  readonly result: number;
  readonly trackPoints: number;
}

export interface TalentTrackListedPacket {
  readonly kind: 'talentTrackListed';
  readonly name: string;
  readonly levels: readonly TalentLevel[];
}

export interface TalentLevelReachedPacket {
  readonly kind: 'talentLevelReached';
  readonly name: string;
  readonly level: number;
  readonly perks: readonly string[];
  readonly rewards: readonly TalentReward[];
}

export interface CalendarShownPacket {
  readonly kind: 'calendarShown';
  readonly name: string;
  readonly image: string;
  readonly today: number;
  readonly dayCount: number;
  readonly openedDays: readonly number[];
  readonly missedDays: readonly number[];
}

export interface CalendarDoorOpenedPacket {
  readonly kind: 'calendarDoorOpened';
  readonly isOpened: boolean;
  readonly productCode: string;
  readonly image: string;
  readonly className: string;
}

export interface BadgeRankingListedPacket {
  readonly kind: 'badgeRankingListed';
  readonly scope: number;
  readonly rarity: number;
  readonly page: number;
  readonly pageSize: number;
  readonly playerCount: number;
  readonly players: readonly RankedPlayer[];
  readonly hasOwnRank: boolean;
  readonly ownRank: RankedPlayer;
}

export interface EarningsListedPacket {
  readonly kind: 'earningsListed';
  readonly earnings: readonly Earning[];
}

export interface EarningsClaimedPacket {
  readonly kind: 'earningsClaimed';
  readonly category: number;
  readonly isPaid: boolean;
}

export interface BubbleStyleChangedPacket {
  readonly kind: 'bubbleStyleChanged';
  readonly isAdded: boolean;
  readonly bubbleStyle: number;
}

export interface EarningsAddedPacket {
  readonly kind: 'earningsAdded';
  readonly category: number;
}

export interface BubbleStylesAllowedPacket {
  readonly kind: 'bubbleStylesAllowed';
  readonly styleIds: readonly number[];
}

export interface ReportTopicsListedPacket {
  readonly kind: 'reportTopicsListed';
  readonly groups: readonly ReportTopicGroup[];
}

export interface OwnReportsListedPacket {
  readonly kind: 'ownReportsListed';
  readonly reports: readonly OwnReport[];
}

export interface ReportAnsweredPacket {
  readonly kind: 'reportAnswered';
  readonly verdict: number;
  readonly text: string;
}

export interface ReportReceivedPacket {
  readonly kind: 'reportReceived';
  readonly outcome: number;
  readonly text: string;
}

export interface ReportRepliedPacket {
  readonly kind: 'reportReplied';
  readonly text: string;
}

export interface ReportingDisabledPacket {
  readonly kind: 'reportingDisabled';
  readonly linkUrl: string;
}

export interface WaitingReportsDeletedPacket {
  readonly kind: 'waitingReportsDeleted';
}

export interface SentReportsListedPacket {
  readonly kind: 'sentReportsListed';
  readonly reports: readonly SentReportEntry[];
}

export interface OwnSanctionsListedPacket {
  readonly kind: 'ownSanctionsListed';
  readonly sanctions: readonly OwnSanctionEntry[];
}

export interface PlayerCautionedPacket {
  readonly kind: 'playerCautioned';
  readonly text: string;
  readonly linkUrl: string;
}

export interface EntryBannedPacket {
  readonly kind: 'entryBanned';
  readonly text: string;
}

export interface BanExplainedPacket {
  readonly kind: 'banExplained';
  readonly banType: number;
  readonly reason: string;
  readonly secondsLeft: number;
  readonly source: string;
}

export interface NextSanctionShownPacket {
  readonly kind: 'nextSanctionShown';
  readonly reportId: number;
  readonly accountId: number;
  readonly name: string;
  readonly hours: number;
  readonly probationDays: number;
  readonly isAvatarOnly: boolean;
  readonly tradeLock: string;
  readonly machineBan: string;
}

export interface HiddenWordsListedPacket {
  readonly kind: 'hiddenWordsListed';
  readonly words: readonly string[];
}

export interface HiddenWordChangedPacket {
  readonly kind: 'hiddenWordChanged';
  readonly outcome: number;
  readonly word: string;
}

export interface BullyReportAnsweredPacket {
  readonly kind: 'bullyReportAnswered';
  readonly outcome: number;
}

export interface BlockedListedPacket {
  readonly kind: 'blockedListed';
  readonly accountIds: readonly number[];
}

export interface BlockedChangedPacket {
  readonly kind: 'blockedChanged';
  readonly outcome: number;
  readonly accountId: number;
}

export interface PlayerMutedPacket {
  readonly kind: 'playerMuted';
  readonly seconds: number;
}

export interface RoomMutedPacket {
  readonly kind: 'roomMuted';
  readonly isMuted: boolean;
}

export interface ChatPausedPacket {
  readonly kind: 'chatPaused';
  readonly seconds: number;
}

export interface OccupiedTilesListedPacket {
  readonly kind: 'occupiedTilesListed';
  readonly tiles: readonly OccupiedTile[];
}

export interface StaffDeskOpenedPacket {
  readonly kind: 'staffDeskOpened';
  readonly reports: readonly StaffReport[];
  readonly playerTexts: readonly string[];
  readonly reservedTexts: readonly string[];
  readonly canReadReports: boolean;
  readonly canReadChat: boolean;
  readonly canCaution: boolean;
  readonly canKick: boolean;
  readonly canBan: boolean;
  readonly canCautionRoom: boolean;
  readonly canKickRoom: boolean;
  readonly roomTexts: readonly string[];
}

export interface StaffReportChangedPacket {
  readonly kind: 'staffReportChanged';
  readonly report: StaffReport;
}

export interface ReportChatListedPacket {
  readonly kind: 'reportChatListed';
  readonly reportId: number;
  readonly senderId: number;
  readonly reportedId: number;
  readonly chatRecordId: number;
  readonly chat: ChatRecord;
}

export interface RoomChatListedPacket {
  readonly kind: 'roomChatListed';
  readonly chat: ChatRecord;
}

export interface PlayerChatListedPacket {
  readonly kind: 'playerChatListed';
  readonly accountId: number;
  readonly playerName: string;
  readonly chats: readonly ChatRecord[];
}

export interface PlayerInspectedPacket {
  readonly kind: 'playerInspected';
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly minutesSinceRegistration: number;
  readonly minutesSinceVisit: number;
  readonly isOnline: boolean;
  readonly reportCount: number;
  readonly abusiveReportCount: number;
  readonly cautionCount: number;
  readonly banCount: number;
  readonly tradeLockCount: number;
  readonly tradeLockEnd: string;
  readonly lastPurchase: string;
  readonly identityId: number;
  readonly identityBanCount: number;
  readonly email: string;
  readonly classification: string;
  readonly lastSanction: string;
  readonly hoursSinceSanction: number;
}

export interface RoomInspectedPacket {
  readonly kind: 'roomInspected';
  readonly roomId: number;
  readonly visitorCount: number;
  readonly isOwnerInside: boolean;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly isExisting: boolean;
  readonly name: string;
  readonly description: string;
  readonly tags: readonly string[];
  readonly hasEvent: boolean;
}

export interface PastVisitsListedPacket {
  readonly kind: 'pastVisitsListed';
  readonly accountId: number;
  readonly playerName: string;
  readonly visits: readonly PastVisit[];
}

export interface MarketplaceDescribedPacket {
  readonly kind: 'marketplaceDescribed';
  readonly isOpen: boolean;
  readonly commission: number;
  readonly tokenCredits: number;
  readonly tokens: number;
  readonly lowestPrice: number;
  readonly highestPrice: number;
  readonly offerHours: number;
  readonly averageDays: number;
  readonly feePercent: number;
  readonly revenueLimit: number;
  readonly halfFeePrice: number;
}

export interface MarketOffersFoundPacket {
  readonly kind: 'marketOffersFound';
  readonly offers: readonly MarketOffer[];
  readonly offerCount: number;
}

export interface OwnMarketOffersListedPacket {
  readonly kind: 'ownMarketOffersListed';
  readonly proceeds: number;
  readonly offers: readonly OwnMarketOffer[];
}

export interface MarketHistoryDescribedPacket {
  readonly kind: 'marketHistoryDescribed';
  readonly averagePrice: number;
  readonly offerCount: number;
  readonly dayCount: number;
  readonly days: readonly MarketDay[];
  readonly furnitureKind: number;
  readonly typeId: number;
  readonly lowestPrice: number;
  readonly suggestedPrice: number;
}

export interface MarketPurchaseAnsweredPacket {
  readonly kind: 'marketPurchaseAnswered';
  readonly answer: number;
  readonly newOfferId: number;
  readonly newPrice: number;
  readonly offerId: number;
}

export interface MarketOfferCancelledPacket {
  readonly kind: 'marketOfferCancelled';
  readonly offerId: number;
  readonly isCancelled: boolean;
}

export interface SellingCheckedPacket {
  readonly kind: 'sellingChecked';
  readonly answer: number;
  readonly tokens: number;
}

export interface MarketOfferAnsweredPacket {
  readonly kind: 'marketOfferAnswered';
  readonly answer: number;
}

export interface ClubDescribedPacket {
  readonly kind: 'clubDescribed';
  readonly name: string;
  readonly daysLeft: number;
  readonly periodsElapsed: number;
  readonly monthsAhead: number;
  readonly reason: number;
  readonly hasEverJoined: boolean;
  readonly isReserved: boolean;
  readonly reservedDays: number;
  readonly elapsedDays: number;
  readonly minutesLeft: number;
  readonly minutesSinceChange: number;
}

export interface ClubOffersListedPacket {
  readonly kind: 'clubOffersListed';
  readonly offers: readonly ClubOffer[];
  readonly windowId: number;
}

export interface ClubGiftsListedPacket {
  readonly kind: 'clubGiftsListed';
  readonly daysUntilNext: number;
  readonly availableCount: number;
  readonly offers: readonly CatalogueOffer[];
  readonly rules: readonly ClubGiftRule[];
}

export interface ClubGiftsCountedPacket {
  readonly kind: 'clubGiftsCounted';
  readonly giftCount: number;
}

export interface ClubGiftTakenPacket {
  readonly kind: 'clubGiftTaken';
  readonly name: string;
  readonly products: readonly CatalogueProduct[];
}

export interface PaydayDescribedPacket {
  readonly kind: 'paydayDescribed';
  readonly streakDays: number;
  readonly joinedOn: string;
  readonly rewardShare: number;
  readonly missedCredits: number;
  readonly rewardedCredits: number;
  readonly spentCredits: number;
  readonly streakBonus: number;
  readonly spendingBonus: number;
  readonly minutesUntilPayday: number;
}

export interface RecyclerDescribedPacket {
  readonly kind: 'recyclerDescribed';
  readonly status: number;
  readonly secondsToWait: number;
}

export interface RecyclingFinishedPacket {
  readonly kind: 'recyclingFinished';
  readonly answer: number;
  readonly boxId: number;
}

export interface RecyclerPrizesListedPacket {
  readonly kind: 'recyclerPrizesListed';
  readonly levels: readonly RecyclerLevel[];
}

export interface WrappingsListedPacket {
  readonly kind: 'wrappingsListed';
  readonly isOpen: boolean;
  readonly price: number;
  readonly paidBoxTypeIds: readonly number[];
  readonly boxNumbers: readonly number[];
  readonly ribbonNumbers: readonly number[];
  readonly freeBoxTypeIds: readonly number[];
}

export interface HotelPromotionsListedPacket {
  readonly kind: 'hotelPromotionsListed';
  readonly promotions: readonly HotelPromotion[];
}

export interface BonusRareShownPacket {
  readonly kind: 'bonusRareShown';
  readonly className: string;
  readonly typeId: number;
  readonly credits: number;
  readonly creditsLeft: number;
}

export interface TargetedOfferShownPacket {
  readonly kind: 'targetedOfferShown';
  readonly trackingState: number;
  readonly id: number;
  readonly identifier: string;
  readonly productCode: string;
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
  readonly limit: number;
  readonly secondsLeft: number;
  readonly title: string;
  readonly text: string;
  readonly imagePath: string;
  readonly iconPath: string;
  readonly type: number;
  readonly productCodes: readonly string[];
}

export interface TargetedOfferMissingPacket {
  readonly kind: 'targetedOfferMissing';
}

export interface PromotableRoomsListedPacket {
  readonly kind: 'promotableRoomsListed';
  readonly isOpen: boolean;
  readonly rooms: readonly PromotableRoom[];
}

export interface EventCategoriesListedPacket {
  readonly kind: 'eventCategoriesListed';
  readonly categories: readonly EventCategory[];
}

export interface ForumsListedPacket {
  readonly kind: 'forumsListed';
  readonly listNumber: number;
  readonly forumCount: number;
  readonly start: number;
  readonly forums: readonly Forum[];
}

export interface ForumOpenedPacket {
  readonly kind: 'forumOpened';
  readonly forum: Forum;
  readonly readers: number;
  readonly repliers: number;
  readonly starters: number;
  readonly moderators: number;
  readonly readRefusal: string;
  readonly replyRefusal: string;
  readonly startRefusal: string;
  readonly moderateRefusal: string;
  readonly reportRefusal: string;
  readonly canChangeSettings: boolean;
  readonly isStaff: boolean;
}

export interface ForumThreadsListedPacket {
  readonly kind: 'forumThreadsListed';
  readonly groupId: number;
  readonly start: number;
  readonly threads: readonly ForumThread[];
}

export interface ForumThreadChangedPacket {
  readonly kind: 'forumThreadChanged';
  readonly groupId: number;
  readonly thread: ForumThread;
}

export interface ForumThreadStartedPacket {
  readonly kind: 'forumThreadStarted';
  readonly groupId: number;
  readonly thread: ForumThread;
}

export interface ForumMessagesListedPacket {
  readonly kind: 'forumMessagesListed';
  readonly groupId: number;
  readonly threadId: number;
  readonly start: number;
  readonly messages: readonly ForumMessage[];
}

export interface ForumReplySentPacket {
  readonly kind: 'forumReplySent';
  readonly groupId: number;
  readonly threadId: number;
  readonly message: ForumMessage;
}

export interface ForumMessageChangedPacket {
  readonly kind: 'forumMessageChanged';
  readonly groupId: number;
  readonly threadId: number;
  readonly message: ForumMessage;
}

export interface UnreadForumsCountedPacket {
  readonly kind: 'unreadForumsCounted';
  readonly unreadCount: number;
}

export interface HabbiconsListedPacket {
  readonly kind: 'habbiconsListed';
  readonly sets: readonly HabbiconSet[];
}

export interface OwnHabbiconsListedPacket {
  readonly kind: 'ownHabbiconsListed';
  readonly habbicons: readonly OwnHabbicon[];
  readonly recentIds: readonly number[];
}

export interface AvatarUsedHabbiconPacket {
  readonly kind: 'avatarUsedHabbicon';
  readonly roomIndex: number;
  readonly habbiconId: number;
}

export interface HorseChangedPacket {
  readonly kind: 'horseChanged';
  readonly roomIndex: number;
  readonly petId: number;
  readonly typeId: number;
  readonly paletteNumber: number;
  readonly color: string;
  readonly breedNumber: number;
  readonly parts: readonly PetPart[];
  readonly hasSaddle: boolean;
  readonly isRidden: boolean;
}

export interface PlantChangedPacket {
  readonly kind: 'plantChanged';
  readonly roomIndex: number;
  readonly petId: number;
  readonly canBreed: boolean;
  readonly canHarvest: boolean;
  readonly canRevive: boolean;
  readonly hasBreedingPermission: boolean;
}

export interface PetTreatedPacket {
  readonly kind: 'petTreated';
  readonly petId: number;
  readonly accountId: number;
  readonly treatment: number;
}

export interface PetsBredPacket {
  readonly kind: 'petsBred';
  readonly seed: BredSeed;
  readonly secondSeed: BredSeed;
}

export interface BreedingAnsweredPacket {
  readonly kind: 'breedingAnswered';
  readonly state: number;
  readonly petId: number;
  readonly partnerId: number;
}

export interface NestRefusedPacket {
  readonly kind: 'nestRefused';
  readonly reason: number;
}

export interface NewThingsArrivedPacket {
  readonly kind: 'newThingsArrived';
  readonly categories: readonly NewThingsCategory[];
}

export interface EffectsListedPacket {
  readonly kind: 'effectsListed';
  readonly effects: readonly OwnedEffect[];
}

export interface EffectAddedPacket {
  readonly kind: 'effectAdded';
  readonly effectId: number;
  readonly typeId: number;
  readonly duration: number;
  readonly isPermanent: boolean;
}

export interface EffectStartedPacket {
  readonly kind: 'effectStarted';
  readonly effectId: number;
  readonly duration: number;
  readonly isPermanent: boolean;
}

export interface EffectExpiredPacket {
  readonly kind: 'effectExpired';
  readonly effectId: number;
}

export interface RoomRatedPacket {
  readonly kind: 'roomRated';
  readonly rating: number;
  readonly canRate: boolean;
}

export interface RoomEventDescribedPacket {
  readonly kind: 'roomEventDescribed';
  readonly eventId: number;
  readonly ownerId: number;
  readonly ownerName: string;
  readonly roomId: number;
  readonly type: number;
  readonly name: string;
  readonly text: string;
  readonly minutesOld: number;
  readonly minutesLeft: number;
  readonly categoryId: number;
}

export interface PollOfferedPacket {
  readonly kind: 'pollOffered';
  readonly pollId: number;
  readonly type: string;
  readonly title: string;
  readonly summary: string;
}

export interface PollDescribedPacket {
  readonly kind: 'pollDescribed';
  readonly pollId: number;
  readonly title: string;
  readonly farewell: string;
  readonly questions: readonly PollQuestionGroup[];
  readonly isScored: boolean;
}

export interface QuickPollStartedPacket {
  readonly kind: 'quickPollStarted';
  readonly type: string;
  readonly pollId: number;
  readonly questionId: number;
  readonly milliseconds: number;
  readonly repeatedId: number;
  readonly order: number;
  readonly answerType: number;
  readonly text: string;
}

export interface QuickPollAnsweredPacket {
  readonly kind: 'quickPollAnswered';
  readonly accountId: number;
  readonly answer: string;
  readonly counts: readonly VoteCount[];
}

export interface QuickPollFinishedPacket {
  readonly kind: 'quickPollFinished';
  readonly questionId: number;
  readonly counts: readonly VoteCount[];
}

export interface CarriedItemReceivedPacket {
  readonly kind: 'carriedItemReceived';
  readonly giverIndex: number;
  readonly itemId: number;
}

export interface SavedSearchesListedPacket {
  readonly kind: 'savedSearchesListed';
  readonly searches: readonly SavedSearch[];
}

export interface NavigatorWindowRememberedPacket {
  readonly kind: 'navigatorWindowRemembered';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly isPaneOpen: boolean;
  readonly resultsMode: number;
}

export interface FoldedSectionsListedPacket {
  readonly kind: 'foldedSectionsListed';
  readonly codes: readonly string[];
}

export interface NameCheckedPacket {
  readonly kind: 'nameChecked';
  readonly outcome: number;
  readonly name: string;
  readonly suggestions: readonly string[];
}

export interface NameChangedPacket {
  readonly kind: 'nameChanged';
  readonly outcome: number;
  readonly name: string;
}

export interface PetLeveledUpPacket {
  readonly kind: 'petLeveledUp';
  readonly petId: number;
  readonly name: string;
  readonly level: number;
  readonly typeId: number;
  readonly paletteNumber: number;
  readonly color: string;
  readonly breedNumber: number;
  readonly parts: readonly PetPart[];
}

export interface PlantLeveledUpPacket {
  readonly kind: 'plantLeveledUp';
  readonly roomIndex: number;
  readonly petId: number;
  readonly level: number;
}

export interface PetScratchedPacket {
  readonly kind: 'petScratched';
  readonly roomIndex: number;
  readonly repeatedIndex: number;
  readonly petId: number;
  readonly name: string;
}

export interface PetPackageOpenedPacket {
  readonly kind: 'petPackageOpened';
  readonly furnitureId: number;
  readonly pet: OptionalPackagedPet;
}

export interface PetPackageAnsweredPacket {
  readonly kind: 'petPackageAnswered';
  readonly furnitureId: number;
  readonly reason: number;
  readonly detail: string;
}

export interface QuizStartedPacket {
  readonly kind: 'quizStarted';
  readonly code: string;
  readonly questionIds: readonly number[];
}

export interface QuizGradedPacket {
  readonly kind: 'quizGraded';
  readonly code: string;
  readonly wrongIds: readonly number[];
}

export interface WiredLoadMeasuredPacket {
  readonly kind: 'wiredLoadMeasured';
  readonly cost: number;
  readonly mostCost: number;
  readonly isHeavy: boolean;
  readonly floorFurniture: number;
  readonly mostFloorFurniture: number;
  readonly wallFurniture: number;
  readonly mostWallFurniture: number;
  readonly furnitureVariables: number;
  readonly mostFurnitureVariables: number;
  readonly playerVariables: number;
  readonly mostPlayerVariables: number;
  readonly roomVariables: number;
  readonly mostRoomVariables: number;
}

export interface WiredFaultsListedPacket {
  readonly kind: 'wiredFaultsListed';
  readonly faults: readonly WiredFault[];
}

export interface RoomLogListedPacket {
  readonly kind: 'roomLogListed';
  readonly lineCount: number;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly lines: readonly RoomLogLine[];
}

export interface WiredSettingsShownPacket {
  readonly kind: 'wiredSettingsShown';
  readonly changers: number;
  readonly readers: number;
  readonly timeZone: string;
}

export interface WiredHoldersListedPacket {
  readonly kind: 'wiredHoldersListed';
  readonly holderKind: number;
  readonly variable: WiredVariable;
  readonly holders: readonly HolderValue[];
}

export interface HoldingsListedPacket {
  readonly kind: 'holdingsListed';
  readonly variableId: string;
  readonly holdingCount: number;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly holdings: readonly Holding[];
  readonly holderType: number;
  readonly order: number;
}

export interface PlayerHoldingsListedPacket {
  readonly kind: 'playerHoldingsListed';
  readonly holderType: number;
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly holdings: readonly PlayerHolding[];
}

export interface WiredObjectInspectedPacket {
  readonly kind: 'wiredObjectInspected';
  readonly inspected: InspectedObject;
}

export interface WiredMenuRefusedPacket {
  readonly kind: 'wiredMenuRefused';
  readonly reason: number;
}

export interface ChestOfferedPacket {
  readonly kind: 'chestOffered';
  readonly furnitureId: number;
}

export interface ChestSettingsSavedPacket {
  readonly kind: 'chestSettingsSaved';
  readonly furnitureId: number;
  readonly isNoticeForm: boolean;
}

export interface ChestUpgradedPacket {
  readonly kind: 'chestUpgraded';
  readonly furnitureId: number;
  readonly result: number;
}

export interface ChestCreditsCountedPacket {
  readonly kind: 'chestCreditsCounted';
  readonly furnitureId: number;
  readonly credits: number;
  readonly isUpdate: boolean;
}

export interface ChestFurnitureListedPacket {
  readonly kind: 'chestFurnitureListed';
  readonly furnitureId: number;
  readonly pageCount: number;
  readonly pageNumber: number;
  readonly furniture: readonly StoredFurniture[];
}

export interface ChestFurnitureChangedPacket {
  readonly kind: 'chestFurnitureChanged';
  readonly furnitureId: number;
  readonly removedIds: readonly number[];
  readonly added: readonly StoredFurniture[];
}

export interface TransactionFailedPacket {
  readonly kind: 'transactionFailed';
  readonly reason: number;
}

export interface TransactionCompletedPacket {
  readonly kind: 'transactionCompleted';
  readonly transaction: CompletedTransaction;
}

export interface WiredTradeStartedPacket {
  readonly kind: 'wiredTradeStarted';
  readonly terms: WiredTradeTerms;
  readonly hasOpenTerms: boolean;
  readonly isReplacement: boolean;
  readonly secondsLeft: number;
}

export interface WiredTradeChangedPacket {
  readonly kind: 'wiredTradeChanged';
  readonly given: TradeSide;
  readonly received: TradeSide;
  readonly canAccept: boolean;
  readonly times: number;
}

export interface WiredTradeCancelledPacket {
  readonly kind: 'wiredTradeCancelled';
  readonly reason: number;
}

export interface WiredTradeCompletedPacket {
  readonly kind: 'wiredTradeCompleted';
}

export interface WiredOfferRefusedPacket {
  readonly kind: 'wiredOfferRefused';
  readonly reason: number;
}

export interface ContractOfferedPacket {
  readonly kind: 'contractOffered';
  readonly furnitureId: number;
}

export interface ContractShownPacket {
  readonly kind: 'contractShown';
  readonly contract: WiredContract;
}

export interface ContractAnsweredPacket {
  readonly kind: 'contractAnswered';
  readonly furnitureId: number;
  readonly isSaved: boolean;
  readonly problem: string;
}

export interface TransactionsListedPacket {
  readonly kind: 'transactionsListed';
  readonly scope: number;
  readonly scopeId: number;
  readonly total: number;
  readonly pageNumber: number;
  readonly pageSize: number;
  readonly transactions: readonly Transaction[];
}

export interface SandboxFurnitureAnsweredPacket {
  readonly kind: 'sandboxFurnitureAnswered';
  readonly result: number;
}

export interface SnowstormDescribedPacket {
  readonly kind: 'snowstormDescribed';
  readonly status: number;
  readonly blockedSeconds: number;
  readonly playedMatches: number;
  readonly matchesLeft: number;
}

export interface MatchesCountedPacket {
  readonly kind: 'matchesCounted';
  readonly gameType: number;
  readonly matchesLeft: number;
  readonly playedMatches: number;
}

export interface LobbyOpenedPacket {
  readonly kind: 'lobbyOpened';
  readonly lobby: SnowstormLobby;
}

export interface LobbyJoinedPacket {
  readonly kind: 'lobbyJoined';
  readonly lobby: SnowstormLobby;
}

export interface LobbyPlayerJoinedPacket {
  readonly kind: 'lobbyPlayerJoined';
  readonly player: LobbyPlayer;
  readonly hasSwitchedTeam: boolean;
}

export interface LobbyPlayerLeftPacket {
  readonly kind: 'lobbyPlayerLeft';
  readonly playerId: number;
}

export interface ArenaQueuedPacket {
  readonly kind: 'arenaQueued';
  readonly position: number;
}

export interface LobbyCountdownStartedPacket {
  readonly kind: 'lobbyCountdownStarted';
  readonly seconds: number;
}

export interface LobbyCountdownStoppedPacket {
  readonly kind: 'lobbyCountdownStopped';
}

export interface JoiningRefusedPacket {
  readonly kind: 'joiningRefused';
  readonly reason: number;
}

export interface StartingFailedPacket {
  readonly kind: 'startingFailed';
  readonly reason: number;
}

export interface JoiningBlockedPacket {
  readonly kind: 'joiningBlocked';
  readonly seconds: number;
}

export interface MatchPreparedPacket {
  readonly kind: 'matchPrepared';
  readonly lobby: SnowstormLobby;
}

export interface ArenaEnteredPacket {
  readonly kind: 'arenaEntered';
  readonly gameType: number;
  readonly arenaNumber: number;
  readonly teamCount: number;
  readonly players: readonly ArenaPlayer[];
  readonly width: number;
  readonly length: number;
  readonly heightmap: string;
  readonly furniture: readonly ArenaFurniture[];
}

export interface ArenaLoadingCountedPacket {
  readonly kind: 'arenaLoadingCounted';
  readonly percentage: number;
  readonly readyPlayerIds: readonly number[];
}

export interface MatchCountdownStartedPacket {
  readonly kind: 'matchCountdownStarted';
  readonly gameType: number;
  readonly roomType: string;
  readonly seconds: number;
  readonly objects: readonly ArenaRecord[];
}

export interface MatchStartedPacket {
  readonly kind: 'matchStarted';
  readonly seconds: number;
}

export interface TurnReportedPacket {
  readonly kind: 'turnReported';
  readonly report: TurnReport;
}

export interface ArenaRestoredPacket {
  readonly kind: 'arenaRestored';
  readonly header: number;
  readonly secondsLeft: number;
  readonly totalSeconds: number;
  readonly objects: readonly ArenaRecord[];
  readonly footer: number;
  readonly teamCount: number;
  readonly report: TurnReport;
}

export interface MatchEndedPacket {
  readonly kind: 'matchEnded';
  readonly rematchSeconds: number;
  readonly isDeathMatch: boolean;
  readonly outcome: number;
  readonly winningTeam: number;
  readonly teams: readonly TeamResult[];
  readonly mostKnockoutsId: number;
  readonly mostHitsId: number;
}

export interface PreviousRoomReturnedPacket {
  readonly kind: 'previousRoomReturned';
  readonly roomId: number;
}

export interface RematchAcceptedPacket {
  readonly kind: 'rematchAccepted';
  readonly playerId: number;
}

export interface ArenaSpeechHeardPacket {
  readonly kind: 'arenaSpeechHeard';
  readonly playerId: number;
  readonly text: string;
}

export interface TotalScoresListedPacket {
  readonly kind: 'totalScoresListed';
  readonly entries: readonly RankedContestant[];
  readonly entryCount: number;
  readonly gameType: number;
}

export interface FriendScoresListedPacket {
  readonly kind: 'friendScoresListed';
  readonly entries: readonly RankedContestant[];
  readonly entryCount: number;
  readonly gameType: number;
}

export interface WeeklyScoresListedPacket {
  readonly kind: 'weeklyScoresListed';
  readonly year: number;
  readonly week: number;
  readonly oldestWeek: number;
  readonly weeksAgo: number;
  readonly minutesToReset: number;
  readonly entries: readonly RankedContestant[];
  readonly entryCount: number;
  readonly gameType: number;
}

export interface WeeklyFriendScoresListedPacket {
  readonly kind: 'weeklyFriendScoresListed';
  readonly year: number;
  readonly week: number;
  readonly oldestWeek: number;
  readonly weeksAgo: number;
  readonly minutesToReset: number;
  readonly entries: readonly RankedContestant[];
  readonly entryCount: number;
  readonly gameType: number;
}

export interface GroupScoresListedPacket {
  readonly kind: 'groupScoresListed';
  readonly entries: readonly RankedContestant[];
  readonly entryCount: number;
  readonly gameType: number;
  readonly ownGroupId: number;
}

export interface WeeklyGroupScoresListedPacket {
  readonly kind: 'weeklyGroupScoresListed';
  readonly year: number;
  readonly week: number;
  readonly oldestWeek: number;
  readonly weeksAgo: number;
  readonly minutesToReset: number;
  readonly entries: readonly RankedContestant[];
  readonly entryCount: number;
  readonly gameType: number;
  readonly ownGroupId: number;
}

export interface MatchOffersListedPacket {
  readonly kind: 'matchOffersListed';
  readonly offers: readonly MatchOffer[];
}

export interface MarketOffersTakenBackPacket {
  readonly kind: 'marketOffersTakenBack';
  readonly offerIds: readonly number[];
  readonly isTakenBack: boolean;
}

export interface TeleportersPairedPacket {
  readonly kind: 'teleportersPaired';
  readonly outcome: number;
}

export interface ScratchRefusedPacket {
  readonly kind: 'scratchRefused';
  readonly requiredDays: number;
  readonly accountDays: number;
}

export interface PopularFiguresListedPacket {
  readonly kind: 'popularFiguresListed';
  readonly figures: readonly PopularFigure[];
}

export interface BadgeDescribedPacket {
  readonly kind: 'badgeDescribed';
  readonly badgeId: number;
  readonly code: string;
  readonly ownerCount: number;
  readonly rarity: number;
}

export interface BadgeRequestAnsweredPacket {
  readonly kind: 'badgeRequestAnswered';
  readonly requestCode: string;
  readonly isFulfilled: boolean;
}

export interface PoleNoteWantedPacket {
  readonly kind: 'poleNoteWanted';
  readonly furnitureId: number;
  readonly location: string;
}

export interface NestQuestionAskedPacket {
  readonly kind: 'nestQuestionAsked';
  readonly nestId: number;
  readonly firstParent: NestParent;
  readonly secondParent: NestParent;
  readonly chances: readonly BabyChance[];
  readonly babyTypeId: number;
}

export interface NestAnsweredPacket {
  readonly kind: 'nestAnswered';
  readonly nestId: number;
  readonly outcome: number;
}

export interface BabyBornPacket {
  readonly kind: 'babyBorn';
  readonly petId: number;
  readonly rarity: number;
}

export interface RoomCategoryWantedPacket {
  readonly kind: 'roomCategoryWanted';
  readonly reservedNumber: number;
}

export interface PlayersClassifiedPacket {
  readonly kind: 'playersClassified';
  readonly players: readonly ClassifiedPlayer[];
}

export interface ExperienceGivenPacket {
  readonly kind: 'experienceGiven';
  readonly level: number;
}

export interface FirstRoomChosenPacket {
  readonly kind: 'firstRoomChosen';
  readonly outcome: number;
  readonly roomId: number;
}

export interface RoomConnectedPacket {
  readonly kind: 'roomConnected';
  readonly roomId: number;
}

export interface RoomQueueShownPacket {
  readonly kind: 'roomQueueShown';
  readonly roomId: number;
  readonly lines: readonly RoomQueueLine[];
}

export interface WatchingStartedPacket {
  readonly kind: 'watchingStarted';
  readonly roomId: number;
}

export interface WatchingEndedPacket {
  readonly kind: 'watchingEnded';
  readonly roomId: number;
}

export interface RaidProtectionOfferedPacket {
  readonly kind: 'raidProtectionOffered';
  readonly roomId: number;
  readonly canManage: boolean;
}

export interface RaidProtectionDescribedPacket {
  readonly kind: 'raidProtectionDescribed';
  readonly roomId: number;
  readonly isEnabled: boolean;
  readonly sensitivity: number;
  readonly action: number;
  readonly banSeconds: number;
  readonly isGuardEnabled: boolean;
  readonly guardSeconds: number;
  readonly guardSensitivity: number;
  readonly isRaidActive: boolean;
  readonly lastRaidTime: number;
}

export interface RaidProtectionAnsweredPacket {
  readonly kind: 'raidProtectionAnswered';
  readonly roomId: number;
  readonly result: number;
  readonly isEnabled: boolean;
  readonly sensitivity: number;
  readonly action: number;
  readonly banSeconds: number;
  readonly isGuardEnabled: boolean;
  readonly guardSeconds: number;
  readonly guardSensitivity: number;
  readonly isRaidActive: boolean;
  readonly lastRaidTime: number;
}

export interface NewcomerGiftsOfferedPacket {
  readonly kind: 'newcomerGiftsOffered';
  readonly steps: readonly NewcomerGiftStep[];
}

export interface MissedGiftsOfferedPacket {
  readonly kind: 'missedGiftsOffered';
}

export interface BotMenuChangedPacket {
  readonly kind: 'botMenuChanged';
  readonly botId: number;
  readonly choices: readonly BotMenuChoice[];
}

export interface BotMenuOpenedPacket {
  readonly kind: 'botMenuOpened';
  readonly botId: number;
}

export interface LandmarkPointedPacket {
  readonly kind: 'landmarkPointed';
  readonly name: string;
}

export interface RequirementMissedPacket {
  readonly kind: 'requirementMissed';
  readonly requirement: number;
}

export interface LinkFollowedPacket {
  readonly kind: 'linkFollowed';
  readonly link: string;
}

export interface TalentTrackLevelCheckedPacket {
  readonly kind: 'talentTrackLevelChecked';
  readonly name: string;
  readonly level: number;
  readonly highestLevel: number;
}

export interface DutyChangedPacket {
  readonly kind: 'dutyChanged';
  readonly isOnDuty: boolean;
  readonly tourGuideCount: number;
  readonly questionGuideCount: number;
  readonly guardianCount: number;
}

export interface HelpAttachedPacket {
  readonly kind: 'helpAttached';
  readonly isGuide: boolean;
  readonly requestType: number;
  readonly text: string;
  readonly waitSeconds: number;
}

export interface HelpStartedPacket {
  readonly kind: 'helpStarted';
  readonly asker: HelpPartner;
  readonly guide: HelpPartner;
}

export interface HelpMessageReceivedPacket {
  readonly kind: 'helpMessageReceived';
  readonly text: string;
  readonly senderId: number;
}

export interface HelpPartnerTypedPacket {
  readonly kind: 'helpPartnerTyped';
  readonly isTyping: boolean;
}

export interface AskerRoomFoundPacket {
  readonly kind: 'askerRoomFound';
  readonly roomId: number;
}

export interface HelpInvitationSentPacket {
  readonly kind: 'helpInvitationSent';
  readonly roomId: number;
  readonly roomName: string;
}

export interface HelpEndedPacket {
  readonly kind: 'helpEnded';
  readonly endedBy: number;
}

export interface HelpDetachedPacket {
  readonly kind: 'helpDetached';
}

export interface HelpFailedPacket {
  readonly kind: 'helpFailed';
  readonly reason: number;
}

export interface BullyReportJudgedPacket {
  readonly kind: 'bullyReportJudged';
  readonly verdict: number;
}

export interface PendingCaseCheckedPacket {
  readonly kind: 'pendingCaseChecked';
  readonly answer: PendingCaseAnswer;
}

export interface ChatReviewOfferedPacket {
  readonly kind: 'chatReviewOffered';
  readonly answerSeconds: number;
}

export interface ChatReviewStartedPacket {
  readonly kind: 'chatReviewStarted';
  readonly voteSeconds: number;
  readonly record: string;
}

export interface ChatReviewVotesCountedPacket {
  readonly kind: 'chatReviewVotesCounted';
  readonly votes: readonly number[];
}

export interface ChatReviewDecidedPacket {
  readonly kind: 'chatReviewDecided';
  readonly verdict: number;
  readonly ownVote: number;
  readonly votes: readonly number[];
}

export interface ChatReviewDetachedPacket {
  readonly kind: 'chatReviewDetached';
}

export interface CommunityGoalShownPacket {
  readonly kind: 'communityGoalShown';
  readonly isExpired: boolean;
  readonly ownScore: number;
  readonly ownRank: number;
  readonly total: number;
  readonly level: number;
  readonly scoreToNextLevel: number;
  readonly percentToNextLevel: number;
  readonly code: string;
  readonly secondsLeft: number;
  readonly winnerCounts: readonly number[];
}

export interface HallOfFameShownPacket {
  readonly kind: 'hallOfFameShown';
  readonly goalCode: string;
  readonly players: readonly HallOfFamePlayer[];
}

export interface CommunityVoteAnsweredPacket {
  readonly kind: 'communityVoteAnswered';
  readonly isCounted: boolean;
}

export interface OnlineGoalShownPacket {
  readonly kind: 'onlineGoalShown';
  readonly state: number;
  readonly playersOnline: number;
  readonly playersNeeded: number;
}

export interface CompetitionEntryAnsweredPacket {
  readonly kind: 'competitionEntryAnswered';
  readonly competitionId: number;
  readonly code: string;
  readonly result: number;
  readonly requiredClassNames: readonly string[];
  readonly missingClassNames: readonly string[];
}

export interface CompetitionVotingDescribedPacket {
  readonly kind: 'competitionVotingDescribed';
  readonly competitionId: number;
  readonly code: string;
  readonly access: number;
  readonly votesLeft: number;
}

export interface CompetitionRoomsCountedPacket {
  readonly kind: 'competitionRoomsCounted';
  readonly competitionId: number;
  readonly page: number;
  readonly pageCount: number;
}

export interface CompetitionEntryDescribedPacket {
  readonly kind: 'competitionEntryDescribed';
  readonly isEntered: boolean;
  readonly roomId: number;
}

export interface RoomsListedPacket {
  readonly kind: 'roomsListed';
  readonly searchType: number;
  readonly query: string;
  readonly rooms: readonly RoomListing[];
  readonly hasPromotedRoom: boolean;
}

export interface LoginOfDayToldPacket {
  readonly kind: 'loginOfDayTold';
  readonly isFirst: boolean;
}

export interface DailyQuestShownPacket {
  readonly kind: 'dailyQuestShown';
  readonly offer: DailyQuest;
}

export interface SeasonalQuestsListedPacket {
  readonly kind: 'seasonalQuestsListed';
  readonly quests: readonly Quest[];
}

export interface DailyOfferShownPacket {
  readonly kind: 'dailyOfferShown';
  readonly pageId: number;
  readonly offer: CatalogueOffer;
}

export interface ResolutionsListedPacket {
  readonly kind: 'resolutionsListed';
  readonly furnitureId: number;
  readonly choices: readonly ResolutionChoice[];
  readonly secondsToFinish: number;
}

export interface ResolutionProgressedPacket {
  readonly kind: 'resolutionProgressed';
  readonly furnitureId: number;
  readonly achievementId: number;
  readonly badgeCode: string;
  readonly progress: number;
  readonly goal: number;
  readonly secondsLeft: number;
}

export interface ResolutionCompletedPacket {
  readonly kind: 'resolutionCompleted';
  readonly className: string;
  readonly badgeCode: string;
}

export interface TreasureHuntAdvancedPacket {
  readonly kind: 'treasureHuntAdvanced';
  readonly huntName: string;
  readonly foundCount: number;
  readonly treasureCount: number;
  readonly isFinished: boolean;
}

export interface TreasureHuntRefusedPacket {
  readonly kind: 'treasureHuntRefused';
  readonly huntName: string;
  readonly requiredLevel: number;
  readonly requiredMemberLevel: number;
}

export interface TreasureHuntWonPacket {
  readonly kind: 'treasureHuntWon';
  readonly huntName: string;
  readonly accountId: number;
  readonly name: string;
  readonly figure: string;
  readonly gender: string;
}

export interface RentableSpaceDescribedPacket {
  readonly kind: 'rentableSpaceDescribed';
  readonly isRented: boolean;
  readonly refusal: number;
  readonly renterId: number;
  readonly renterName: string;
  readonly secondsLeft: number;
  readonly price: number;
  readonly pointsType: number;
}

export interface RentableSpaceRentedPacket {
  readonly kind: 'rentableSpaceRented';
  readonly expiresAt: number;
}

export interface RentableSpaceRefusedPacket {
  readonly kind: 'rentableSpaceRefused';
  readonly refusal: number;
}

export interface RentOfferDescribedPacket {
  readonly kind: 'rentOfferDescribed';
  readonly isWallFurniture: boolean;
  readonly className: string;
  readonly isBuyout: boolean;
  readonly credits: number;
  readonly points: number;
  readonly pointsType: number;
}

export interface LimitedReleaseAnnouncedPacket {
  readonly kind: 'limitedReleaseAnnounced';
  readonly seconds: number;
  readonly pageId: number;
  readonly offerId: number;
  readonly productCode: string;
}

export interface RaffleEnteredPacket {
  readonly kind: 'raffleEntered';
  readonly className: string;
}

export interface RaffleDrawnPacket {
  readonly kind: 'raffleDrawn';
  readonly className: string;
  readonly outcome: number;
}

export interface LimitedEditionSoldOutPacket {
  readonly kind: 'limitedEditionSoldOut';
}

export interface PurchaseForbiddenPacket {
  readonly kind: 'purchaseForbidden';
  readonly reason: number;
}

export type IncomingPacket =
  | LoginAcceptedPacket
  | LoginRefusedPacket
  | PingPacket
  | RoomRefusedPacket
  | HotelErrorPacket
  | NoticeShownPacket
  | ServerFailedPacket
  | AlertShownPacket
  | FriendLimitsPacket
  | FriendsListedPacket
  | FriendsChangedPacket
  | FriendRequestsListedPacket
  | FriendRequestReceivedPacket
  | FriendMeetingAnsweredPacket
  | FriendNewsReceivedPacket
  | FriendRequestRefusedPacket
  | FollowRefusedPacket
  | PlayersFoundPacket
  | PrivateMessageReceivedPacket
  | PrivateMessageRefusedPacket
  | PastMessagesListedPacket
  | InvitationReceivedPacket
  | DoorbellRungPacket
  | DoorOpenedPacket
  | DoorKeptShutPacket
  | RoomForwardedPacket
  | RoomsFoundPacket
  | RoomClosedPacket
  | RoomReadyPacket
  | RoomEntryTilePacket
  | RoomAppearancePacket
  | FloorPlanPacket
  | WallSettingsPacket
  | BuildingAllowedPacket
  | BuildingForbiddenPacket
  | StackingListedPacket
  | ObjectsRolledPacket
  | StackingChangedPacket
  | InventoryListedPacket
  | InventoryAddedPacket
  | InventoryRemovedPacket
  | InventoryBatchRemovedPacket
  | InventoryOutdatedPacket
  | FloorFurnitureListedPacket
  | FloorFurnitureAddedPacket
  | FloorFurnitureUpdatedPacket
  | FloorFurnitureStateChangedPacket
  | FloorFurnitureRemovedPacket
  | WallFurnitureListedPacket
  | WallFurnitureAddedPacket
  | WallFurnitureUpdatedPacket
  | WallFurnitureRemovedPacket
  | AvatarsAddedPacket
  | AvatarStatusesChangedPacket
  | AvatarRemovedPacket
  | RoomEnteredPacket
  | AvatarSpokePacket
  | AvatarShoutedPacket
  | AvatarWhisperedPacket
  | AvatarExpressedPacket
  | AvatarDancedPacket
  | AvatarGotEffectPacket
  | AvatarNumberShownPacket
  | AvatarFellAsleepPacket
  | AvatarCarriedItemPacket
  | AvatarTypedPacket
  | AvatarChangedFigurePacket
  | CreditsCountedPacket
  | PointsCountedPacket
  | PointsChangedPacket
  | CatalogueListedPacket
  | CatalogueOfferFoundPacket
  | CataloguePageOpenedPacket
  | CatalogueChangedPacket
  | PurchaseCompletedPacket
  | PurchaseRefusedPacket
  | ProductClaimCheckedPacket
  | ProductClaimAnsweredPacket
  | VoucherAcceptedPacket
  | VoucherRefusedPacket
  | PlayerDescribedPacket
  | RoomDescribedPacket
  | IgnoredListedPacket
  | IgnoredChangedPacket
  | TradeStartedPacket
  | TradeRefusedPacket
  | TradeChangedPacket
  | TradeAcceptedPacket
  | TradeAwaitsConfirmationPacket
  | TradeCompletedPacket
  | TradeClosedPacket
  | BadgesListedPacket
  | WornBadgesListedPacket
  | BadgeRequirementsListedPacket
  | RelationshipsListedPacket
  | ProfileOpenedPacket
  | PickUpQuestionedPacket
  | MessagesOfTheDayShownPacket
  | ModeratorSpokePacket
  | HotelClosesPacket
  | MaintenanceAnnouncedPacket
  | PlayerRespectedPacket
  | AchievementReachedPacket
  | RoomModelsListedPacket
  | RoomCategoriesListedPacket
  | OwnRoomLimitDescribedPacket
  | RoomCreatedPacket
  | FavouritesListedPacket
  | FavouriteChangedPacket
  | HomeRoomChosenPacket
  | RoomChangedPacket
  | RoomSettingsDescribedPacket
  | RoomSettingsSavedPacket
  | RoomSettingsRefusedPacket
  | RightsHoldersListedPacket
  | RightsGivenPacket
  | RightsRemovedPacket
  | BannedPlayersListedPacket
  | BanLiftedPacket
  | FilteredWordsListedPacket
  | PerksListedPacket
  | PermissionsListedPacket
  | GateMovedPacket
  | NoteOpenedPacket
  | MoodLightOpenedPacket
  | GiftOpenedPacket
  | PlayerChangedFigurePacket
  | SoldGarmentsListedPacket
  | SavedFiguresListedPacket
  | PetsListedPacket
  | PetAddedPacket
  | PetRemovedPacket
  | BotsListedPacket
  | PetPlacementRefusedPacket
  | PetDescribedPacket
  | PetGainedExperiencePacket
  | PetTricksListedPacket
  | BotSettingDescribedPacket
  | BreedsListedPacket
  | PetNameCheckedPacket
  | PluginMessageReceivedPacket
  | WarehouseLimitChangedPacket
  | WarehousePlacedCountedPacket
  | WarehousePlacementQuestionedPacket
  | GroupDescribedPacket
  | GroupFurnitureDescribedPacket
  | FoundingOptionsListedPacket
  | BadgePartsListedPacket
  | GroupManagementOpenedPacket
  | GroupMembersListedPacket
  | GroupMemberChangedPacket
  | GroupMemberRemovedPacket
  | GroupMembershipRequestedPacket
  | GroupMemberRefusedPacket
  | GroupFoundedPacket
  | GroupDeletedPacket
  | GroupChangedPacket
  | GroupJoinRefusedPacket
  | GroupEditRefusedPacket
  | FavouriteGroupChangedPacket
  | AvatarChangedGroupPacket
  | MemberFurnitureCountedPacket
  | OwnGroupsListedPacket
  | GroupsListedPacket
  | GroupInvitationAnsweredPacket
  | GroupInvitationsCountedPacket
  | GroupInvitationChangedPacket
  | GroupBadgesListedPacket
  | GroupInvitationPolicyShownPacket
  | GroupInvitationSentPacket
  | FloorFurnitureConcealedPacket
  | WallFurnitureConcealedPacket
  | AreaHiddenPacket
  | FurnitureRecoloredPacket
  | FriendLockStartedPacket
  | FriendLockClosedPacket
  | CraftablesListedPacket
  | RecipeDescribedPacket
  | RecipesCountedPacket
  | CraftingFinishedPacket
  | MysteryKeysCountedPacket
  | MysteryBoxWaitsPacket
  | MysteryBoxReleasedPacket
  | MysteryPrizeWonPacket
  | VideoStartedPacket
  | VideosListedPacket
  | RoomFlagsChangedPacket
  | CameraPricedPacket
  | CameraRepliedPacket
  | PosterBoughtPacket
  | PublishingAnsweredPacket
  | RoomPictureAnsweredPacket
  | RecipientUnknownPacket
  | GiftUnaffordablePacket
  | FloorFurnitureStatesChangedPacket
  | WiredTriggerOpenedPacket
  | WiredActionOpenedPacket
  | WiredConditionOpenedPacket
  | WiredSelectorOpenedPacket
  | WiredAddonOpenedPacket
  | WiredVariableOpenedPacket
  | WiredSavedPacket
  | WiredRefusedPacket
  | WiredPermissionsPacket
  | WiredVariablesHashedPacket
  | WiredVariablesChangedPacket
  | WiredKeyCreatedPacket
  | WiredMovedPacket
  | FurnitureFadedPacket
  | AvatarsFadedPacket
  | FurnitureHighlightedPacket
  | AvatarsHighlightedPacket
  | FurnitureDisguisesListedPacket
  | AvatarDisguisesListedPacket
  | LabelsListedPacket
  | LabelsChangedPacket
  | VariablePicturesListedPacket
  | VariablePicturesRemovedPacket
  | PictureValuesChangedPacket
  | PictureValuesRemovedPacket
  | WiredEnvironmentChangedPacket
  | ClickRulesChangedPacket
  | TeamGameChangedPacket
  | AvatarClickAnsweredPacket
  | FurnitureClickAnsweredPacket
  | ScreenSetupOfferedPacket
  | ScreenSetupOpenedPacket
  | ScreenSetupAnsweredPacket
  | ScreenShownPacket
  | ScreenClosedPacket
  | ScreenInputAnsweredPacket
  | CinematicOrderedPacket
  | LinkOpenedPacket
  | LinkListedPacket
  | LinkAnsweredPacket
  | LinkConnectionsListedPacket
  | LinkNetworkRemovedPacket
  | RankingsListedPacket
  | RankingRowsListedPacket
  | WiredRewardGivenPacket
  | PreferencesListedPacket
  | SongsDescribedPacket
  | DiscRefusedPacket
  | PlaylistListedPacket
  | DiscsListedPacket
  | OfficialSongFoundPacket
  | SongStartedPacket
  | WiredSamplePlayedPacket
  | AchievementsListedPacket
  | AchievementChangedPacket
  | AchievementScoreChangedPacket
  | QuestsListedPacket
  | QuestStartedPacket
  | QuestCancelledPacket
  | QuestCompletedPacket
  | DailyTasksListedPacket
  | DailyTasksAddedPacket
  | DailyTaskChangedPacket
  | RewardTracksListedPacket
  | TrackTaskAdvancedPacket
  | TrackRewardClaimedPacket
  | PremiumBoughtPacket
  | TalentTrackListedPacket
  | TalentLevelReachedPacket
  | CalendarShownPacket
  | CalendarDoorOpenedPacket
  | BadgeRankingListedPacket
  | EarningsListedPacket
  | EarningsClaimedPacket
  | BubbleStyleChangedPacket
  | EarningsAddedPacket
  | BubbleStylesAllowedPacket
  | ReportTopicsListedPacket
  | OwnReportsListedPacket
  | ReportAnsweredPacket
  | ReportReceivedPacket
  | ReportRepliedPacket
  | ReportingDisabledPacket
  | WaitingReportsDeletedPacket
  | SentReportsListedPacket
  | OwnSanctionsListedPacket
  | PlayerCautionedPacket
  | EntryBannedPacket
  | BanExplainedPacket
  | NextSanctionShownPacket
  | HiddenWordsListedPacket
  | HiddenWordChangedPacket
  | BullyReportAnsweredPacket
  | BlockedListedPacket
  | BlockedChangedPacket
  | PlayerMutedPacket
  | RoomMutedPacket
  | ChatPausedPacket
  | OccupiedTilesListedPacket
  | StaffDeskOpenedPacket
  | StaffReportChangedPacket
  | ReportChatListedPacket
  | RoomChatListedPacket
  | PlayerChatListedPacket
  | PlayerInspectedPacket
  | RoomInspectedPacket
  | PastVisitsListedPacket
  | MarketplaceDescribedPacket
  | MarketOffersFoundPacket
  | OwnMarketOffersListedPacket
  | MarketHistoryDescribedPacket
  | MarketPurchaseAnsweredPacket
  | MarketOfferCancelledPacket
  | SellingCheckedPacket
  | MarketOfferAnsweredPacket
  | ClubDescribedPacket
  | ClubOffersListedPacket
  | ClubGiftsListedPacket
  | ClubGiftsCountedPacket
  | ClubGiftTakenPacket
  | PaydayDescribedPacket
  | RecyclerDescribedPacket
  | RecyclingFinishedPacket
  | RecyclerPrizesListedPacket
  | WrappingsListedPacket
  | HotelPromotionsListedPacket
  | BonusRareShownPacket
  | TargetedOfferShownPacket
  | TargetedOfferMissingPacket
  | PromotableRoomsListedPacket
  | EventCategoriesListedPacket
  | ForumsListedPacket
  | ForumOpenedPacket
  | ForumThreadsListedPacket
  | ForumThreadChangedPacket
  | ForumThreadStartedPacket
  | ForumMessagesListedPacket
  | ForumReplySentPacket
  | ForumMessageChangedPacket
  | UnreadForumsCountedPacket
  | HabbiconsListedPacket
  | OwnHabbiconsListedPacket
  | AvatarUsedHabbiconPacket
  | HorseChangedPacket
  | PlantChangedPacket
  | PetTreatedPacket
  | PetsBredPacket
  | BreedingAnsweredPacket
  | NestRefusedPacket
  | NewThingsArrivedPacket
  | EffectsListedPacket
  | EffectAddedPacket
  | EffectStartedPacket
  | EffectExpiredPacket
  | RoomRatedPacket
  | RoomEventDescribedPacket
  | PollOfferedPacket
  | PollDescribedPacket
  | QuickPollStartedPacket
  | QuickPollAnsweredPacket
  | QuickPollFinishedPacket
  | CarriedItemReceivedPacket
  | SavedSearchesListedPacket
  | NavigatorWindowRememberedPacket
  | FoldedSectionsListedPacket
  | NameCheckedPacket
  | NameChangedPacket
  | PetLeveledUpPacket
  | PlantLeveledUpPacket
  | PetScratchedPacket
  | PetPackageOpenedPacket
  | PetPackageAnsweredPacket
  | QuizStartedPacket
  | QuizGradedPacket
  | WiredLoadMeasuredPacket
  | WiredFaultsListedPacket
  | RoomLogListedPacket
  | WiredSettingsShownPacket
  | WiredHoldersListedPacket
  | HoldingsListedPacket
  | PlayerHoldingsListedPacket
  | WiredObjectInspectedPacket
  | WiredMenuRefusedPacket
  | ChestOfferedPacket
  | ChestSettingsSavedPacket
  | ChestUpgradedPacket
  | ChestCreditsCountedPacket
  | ChestFurnitureListedPacket
  | ChestFurnitureChangedPacket
  | TransactionFailedPacket
  | TransactionCompletedPacket
  | WiredTradeStartedPacket
  | WiredTradeChangedPacket
  | WiredTradeCancelledPacket
  | WiredTradeCompletedPacket
  | WiredOfferRefusedPacket
  | ContractOfferedPacket
  | ContractShownPacket
  | ContractAnsweredPacket
  | TransactionsListedPacket
  | SandboxFurnitureAnsweredPacket
  | SnowstormDescribedPacket
  | MatchesCountedPacket
  | LobbyOpenedPacket
  | LobbyJoinedPacket
  | LobbyPlayerJoinedPacket
  | LobbyPlayerLeftPacket
  | ArenaQueuedPacket
  | LobbyCountdownStartedPacket
  | LobbyCountdownStoppedPacket
  | JoiningRefusedPacket
  | StartingFailedPacket
  | JoiningBlockedPacket
  | MatchPreparedPacket
  | ArenaEnteredPacket
  | ArenaLoadingCountedPacket
  | MatchCountdownStartedPacket
  | MatchStartedPacket
  | TurnReportedPacket
  | ArenaRestoredPacket
  | MatchEndedPacket
  | PreviousRoomReturnedPacket
  | RematchAcceptedPacket
  | ArenaSpeechHeardPacket
  | TotalScoresListedPacket
  | FriendScoresListedPacket
  | WeeklyScoresListedPacket
  | WeeklyFriendScoresListedPacket
  | GroupScoresListedPacket
  | WeeklyGroupScoresListedPacket
  | MatchOffersListedPacket
  | MarketOffersTakenBackPacket
  | TeleportersPairedPacket
  | ScratchRefusedPacket
  | PopularFiguresListedPacket
  | BadgeDescribedPacket
  | BadgeRequestAnsweredPacket
  | PoleNoteWantedPacket
  | NestQuestionAskedPacket
  | NestAnsweredPacket
  | BabyBornPacket
  | RoomCategoryWantedPacket
  | PlayersClassifiedPacket
  | ExperienceGivenPacket
  | FirstRoomChosenPacket
  | RoomConnectedPacket
  | RoomQueueShownPacket
  | WatchingStartedPacket
  | WatchingEndedPacket
  | RaidProtectionOfferedPacket
  | RaidProtectionDescribedPacket
  | RaidProtectionAnsweredPacket
  | NewcomerGiftsOfferedPacket
  | MissedGiftsOfferedPacket
  | BotMenuChangedPacket
  | BotMenuOpenedPacket
  | LandmarkPointedPacket
  | RequirementMissedPacket
  | LinkFollowedPacket
  | TalentTrackLevelCheckedPacket
  | DutyChangedPacket
  | HelpAttachedPacket
  | HelpStartedPacket
  | HelpMessageReceivedPacket
  | HelpPartnerTypedPacket
  | AskerRoomFoundPacket
  | HelpInvitationSentPacket
  | HelpEndedPacket
  | HelpDetachedPacket
  | HelpFailedPacket
  | BullyReportJudgedPacket
  | PendingCaseCheckedPacket
  | ChatReviewOfferedPacket
  | ChatReviewStartedPacket
  | ChatReviewVotesCountedPacket
  | ChatReviewDecidedPacket
  | ChatReviewDetachedPacket
  | CommunityGoalShownPacket
  | HallOfFameShownPacket
  | CommunityVoteAnsweredPacket
  | OnlineGoalShownPacket
  | CompetitionEntryAnsweredPacket
  | CompetitionVotingDescribedPacket
  | CompetitionRoomsCountedPacket
  | CompetitionEntryDescribedPacket
  | RoomsListedPacket
  | LoginOfDayToldPacket
  | DailyQuestShownPacket
  | SeasonalQuestsListedPacket
  | DailyOfferShownPacket
  | ResolutionsListedPacket
  | ResolutionProgressedPacket
  | ResolutionCompletedPacket
  | TreasureHuntAdvancedPacket
  | TreasureHuntRefusedPacket
  | TreasureHuntWonPacket
  | RentableSpaceDescribedPacket
  | RentableSpaceRentedPacket
  | RentableSpaceRefusedPacket
  | RentOfferDescribedPacket
  | LimitedReleaseAnnouncedPacket
  | RaffleEnteredPacket
  | RaffleDrawnPacket
  | LimitedEditionSoldOutPacket
  | PurchaseForbiddenPacket;

export type PanelPacket =
  | InventoryListedPacket
  | InventoryAddedPacket
  | InventoryRemovedPacket
  | InventoryBatchRemovedPacket
  | CameraRepliedPacket
  | RoomPictureAnsweredPacket
  | PosterBoughtPacket
  | PublishingAnsweredPacket
  | CatalogueListedPacket
  | CataloguePageOpenedPacket
  | CatalogueOfferFoundPacket
  | PurchaseCompletedPacket
  | PurchaseRefusedPacket
  | ProductClaimCheckedPacket
  | ProductClaimAnsweredPacket
  | VoucherAcceptedPacket
  | VoucherRefusedPacket
  | TradeStartedPacket
  | TradeRefusedPacket
  | TradeChangedPacket
  | TradeAcceptedPacket
  | TradeAwaitsConfirmationPacket
  | TradeCompletedPacket
  | TradeClosedPacket
  | RelationshipsListedPacket
  | ProfileOpenedPacket
  | RoomSettingsDescribedPacket
  | RoomSettingsSavedPacket
  | RoomSettingsRefusedPacket
  | RightsHoldersListedPacket
  | RightsGivenPacket
  | RightsRemovedPacket
  | BannedPlayersListedPacket
  | BanLiftedPacket
  | FilteredWordsListedPacket
  | NoteOpenedPacket
  | MoodLightOpenedPacket
  | GiftOpenedPacket
  | PetsListedPacket
  | PetAddedPacket
  | PetRemovedPacket
  | BotsListedPacket
  | PetsBredPacket
  | BreedingAnsweredPacket
  | PetDescribedPacket
  | PetTricksListedPacket
  | BotSettingDescribedPacket
  | BreedsListedPacket
  | PetNameCheckedPacket
  | GroupDescribedPacket
  | GroupFurnitureDescribedPacket
  | FoundingOptionsListedPacket
  | GroupManagementOpenedPacket
  | GroupMembersListedPacket
  | GroupMemberChangedPacket
  | GroupMemberRemovedPacket
  | GroupMembershipRequestedPacket
  | GroupMemberRefusedPacket
  | GroupFoundedPacket
  | GroupDeletedPacket
  | GroupChangedPacket
  | GroupJoinRefusedPacket
  | GroupEditRefusedPacket
  | MemberFurnitureCountedPacket
  | OwnGroupsListedPacket
  | GroupsListedPacket
  | GroupInvitationAnsweredPacket
  | GroupInvitationChangedPacket
  | GroupInvitationPolicyShownPacket
  | GroupInvitationSentPacket
  | FriendLockStartedPacket
  | FriendLockClosedPacket
  | CraftablesListedPacket
  | RecipeDescribedPacket
  | RecipesCountedPacket
  | CraftingFinishedPacket
  | ServerFailedPacket
  | DiscRefusedPacket
  | MysteryBoxWaitsPacket
  | MysteryBoxReleasedPacket
  | MysteryPrizeWonPacket
  | RecipientUnknownPacket
  | GiftUnaffordablePacket
  | WiredTriggerOpenedPacket
  | WiredActionOpenedPacket
  | WiredConditionOpenedPacket
  | WiredSelectorOpenedPacket
  | WiredAddonOpenedPacket
  | WiredVariableOpenedPacket
  | WiredSavedPacket
  | WiredRefusedPacket
  | WiredVariablesHashedPacket
  | WiredVariablesChangedPacket
  | WiredKeyCreatedPacket
  | AchievementsListedPacket
  | QuestsListedPacket
  | TrackRewardClaimedPacket
  | PremiumBoughtPacket
  | TalentTrackListedPacket
  | TalentLevelReachedPacket
  | CalendarShownPacket
  | CalendarDoorOpenedPacket
  | BadgeRankingListedPacket
  | OccupiedTilesListedPacket
  | ReportChatListedPacket
  | RoomChatListedPacket
  | PlayerChatListedPacket
  | PlayerInspectedPacket
  | RoomInspectedPacket
  | PastVisitsListedPacket
  | MarketplaceDescribedPacket
  | MarketOffersFoundPacket
  | OwnMarketOffersListedPacket
  | MarketHistoryDescribedPacket
  | MarketPurchaseAnsweredPacket
  | MarketOfferCancelledPacket
  | SellingCheckedPacket
  | MarketOfferAnsweredPacket
  | RecyclerDescribedPacket
  | RecyclingFinishedPacket
  | RecyclerPrizesListedPacket
  | WrappingsListedPacket
  | ForumsListedPacket
  | ForumOpenedPacket
  | ForumThreadsListedPacket
  | ForumThreadChangedPacket
  | ForumThreadStartedPacket
  | ForumMessagesListedPacket
  | ForumReplySentPacket
  | ForumMessageChangedPacket
  | HabbiconsListedPacket
  | OwnHabbiconsListedPacket
  | PetPackageOpenedPacket
  | PetPackageAnsweredPacket
  | WiredLoadMeasuredPacket
  | WiredFaultsListedPacket
  | RoomLogListedPacket
  | WiredSettingsShownPacket
  | WiredHoldersListedPacket
  | HoldingsListedPacket
  | PlayerHoldingsListedPacket
  | WiredObjectInspectedPacket
  | WiredMenuRefusedPacket
  | ChestOfferedPacket
  | ChestSettingsSavedPacket
  | ChestUpgradedPacket
  | ChestCreditsCountedPacket
  | ChestFurnitureListedPacket
  | ChestFurnitureChangedPacket
  | TransactionFailedPacket
  | TransactionCompletedPacket
  | WiredTradeStartedPacket
  | WiredTradeChangedPacket
  | WiredTradeCancelledPacket
  | WiredTradeCompletedPacket
  | WiredOfferRefusedPacket
  | ContractOfferedPacket
  | ContractShownPacket
  | ContractAnsweredPacket
  | TransactionsListedPacket
  | SandboxFurnitureAnsweredPacket
  | SnowstormDescribedPacket
  | MatchesCountedPacket
  | LobbyOpenedPacket
  | LobbyJoinedPacket
  | LobbyPlayerJoinedPacket
  | LobbyPlayerLeftPacket
  | ArenaQueuedPacket
  | LobbyCountdownStartedPacket
  | LobbyCountdownStoppedPacket
  | JoiningRefusedPacket
  | StartingFailedPacket
  | JoiningBlockedPacket
  | MatchPreparedPacket
  | ArenaEnteredPacket
  | ArenaLoadingCountedPacket
  | MatchCountdownStartedPacket
  | MatchStartedPacket
  | TurnReportedPacket
  | ArenaRestoredPacket
  | MatchEndedPacket
  | PreviousRoomReturnedPacket
  | RematchAcceptedPacket
  | ArenaSpeechHeardPacket
  | TotalScoresListedPacket
  | FriendScoresListedPacket
  | WeeklyScoresListedPacket
  | WeeklyFriendScoresListedPacket
  | GroupScoresListedPacket
  | WeeklyGroupScoresListedPacket
  | MatchOffersListedPacket
  | BullyReportAnsweredPacket
  | SavedFiguresListedPacket
  | VideosListedPacket
  | ScreenSetupOpenedPacket
  | ScreenSetupAnsweredPacket
  | PromotableRoomsListedPacket
  | EventCategoriesListedPacket
  | NestRefusedPacket
  | PetPlacementRefusedPacket
  | QuizStartedPacket
  | QuizGradedPacket
  | WarehousePlacementQuestionedPacket
  | EarningsClaimedPacket
  | ClubOffersListedPacket
  | ClubGiftsListedPacket
  | ClubGiftTakenPacket
  | PaydayDescribedPacket
  | PollOfferedPacket
  | PollDescribedPacket
  | QuickPollStartedPacket
  | QuickPollAnsweredPacket
  | QuickPollFinishedPacket
  | SentReportsListedPacket
  | OwnSanctionsListedPacket
  | HiddenWordsListedPacket
  | HiddenWordChangedPacket
  | NextSanctionShownPacket
  | CinematicOrderedPacket
  | LinkOpenedPacket
  | LinkListedPacket
  | LinkAnsweredPacket
  | LinkConnectionsListedPacket
  | LinkNetworkRemovedPacket
  | MarketOffersTakenBackPacket
  | TeleportersPairedPacket
  | ScratchRefusedPacket
  | PopularFiguresListedPacket
  | BadgeDescribedPacket
  | PoleNoteWantedPacket
  | NestQuestionAskedPacket
  | NestAnsweredPacket
  | BabyBornPacket
  | RoomCategoryWantedPacket
  | PlayersClassifiedPacket
  | RaidProtectionDescribedPacket
  | RaidProtectionAnsweredPacket
  | NewcomerGiftsOfferedPacket
  | MissedGiftsOfferedPacket
  | BotMenuChangedPacket
  | BotMenuOpenedPacket
  | LandmarkPointedPacket
  | RequirementMissedPacket
  | LinkFollowedPacket
  | TalentTrackLevelCheckedPacket
  | DutyChangedPacket
  | HelpAttachedPacket
  | HelpStartedPacket
  | HelpMessageReceivedPacket
  | HelpPartnerTypedPacket
  | AskerRoomFoundPacket
  | HelpInvitationSentPacket
  | HelpEndedPacket
  | HelpDetachedPacket
  | HelpFailedPacket
  | BullyReportJudgedPacket
  | PendingCaseCheckedPacket
  | ChatReviewOfferedPacket
  | ChatReviewStartedPacket
  | ChatReviewVotesCountedPacket
  | ChatReviewDecidedPacket
  | ChatReviewDetachedPacket
  | CommunityGoalShownPacket
  | HallOfFameShownPacket
  | CommunityVoteAnsweredPacket
  | OnlineGoalShownPacket
  | CompetitionEntryAnsweredPacket
  | CompetitionVotingDescribedPacket
  | CompetitionRoomsCountedPacket
  | CompetitionEntryDescribedPacket
  | RoomsListedPacket
  | DailyQuestShownPacket
  | SeasonalQuestsListedPacket
  | DailyOfferShownPacket
  | ResolutionsListedPacket
  | ResolutionProgressedPacket
  | ResolutionCompletedPacket
  | TreasureHuntAdvancedPacket
  | TreasureHuntRefusedPacket
  | TreasureHuntWonPacket
  | RentableSpaceDescribedPacket
  | RentableSpaceRentedPacket
  | RentableSpaceRefusedPacket
  | RentOfferDescribedPacket
  | LimitedReleaseAnnouncedPacket
  | HotelPromotionsListedPacket
  | BonusRareShownPacket
  | BadgeRequestAnsweredPacket
  | ReportReceivedPacket
  | ReportRepliedPacket
  | ReportingDisabledPacket
  | WaitingReportsDeletedPacket
  | ReportAnsweredPacket
  | PlayerCautionedPacket
  | StaffDeskOpenedPacket
  | StaffReportChangedPacket
  | RaffleEnteredPacket
  | RaffleDrawnPacket
  | LimitedEditionSoldOutPacket
  | PurchaseForbiddenPacket;
