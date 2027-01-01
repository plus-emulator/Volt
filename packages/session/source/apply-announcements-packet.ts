import type { CatalogueProduct } from '@volt/protocol';
import type {
  Announcements,
  ArrivalNews,
  Conversations,
  HotelMessage,
  Player,
  Preferences,
  Reward,
  Room,
} from '@volt/world';
import { createApplier } from './packet-appliers.ts';
import { DIAMONDS } from './points-types.ts';

export interface AnnouncementsWorld {
  readonly announcements: Announcements;
  readonly conversations: Conversations;
  readonly player: Player;
  readonly preferences: Preferences;
  readonly room: Room;
}

const FADING_DISPLAY = 'BUBBLE';
const RECYCLED = 1;
const PLACEMENT_TOPIC = 'furni_placement_error';
const PLACEMENT_BLOCKED = '${room.error.cant_set_item}';

const PLACEMENT_REFUSALS: ReadonlySet<string> = new Set([
  PLACEMENT_BLOCKED,
  '${room.error.cant_set_not_owner}',
  '${room.error.type_limit}',
]);

const PET_REFUSALS: ReadonlyMap<number, string> = new Map([
  [1, '${room.error.pets.forbidden_in_flat}'],
  [2, '${room.error.max_pets}'],
  [4, '${room.error.pets.selected_tile_not_free}'],
]);

const OFFICIAL_REWARD_RESULTS: ReadonlyMap<number, number> = new Map([
  [1, 0],
  [2, 5],
  [3, 4],
  [4, 7],
  [5, 6],
]);

type NoticeTexts = Readonly<
  Partial<Record<'alertStyle' | 'display' | 'image' | 'linkTitle' | 'linkUrl' | 'message' | 'title', string>>
>;

const readMessage = (
  topic: string,
  { alertStyle = '', display, image = '', linkTitle = '', linkUrl = '', message = '', title = '' }: NoticeTexts,
): HotelMessage => ({
  kind: 'message',
  topic,
  title,
  text: message,
  linkUrl,
  linkTitle,
  image,
  isFading: display === FADING_DISPLAY,
  alertStyle,
});

const readGift = ({ kind, typeId }: CatalogueProduct): Reward | undefined => {
  if (kind === 's') return { kind: 'floor', typeId, amount: 1 };
  if (kind === 'i') return { kind: 'wall', typeId, amount: 1 };
  return kind === 'e' ? { kind: 'effect', typeId, minutes: 0 } : undefined;
};

const refusePlacement = (announcements: Announcements, message: string): void =>
  announcements.add(readMessage('', { message, display: FADING_DISPLAY }));

const announceArrival = (announcements: Announcements, news: ArrivalNews): void =>
  announcements.add({ kind: 'arrived', news });

export const applyAnnouncementsPacket = createApplier<AnnouncementsWorld>({
  alertShown: ({ announcements, conversations }, { text }) => {
    if (!conversations.refuseWaiting({ reason: 'rejected', detail: text })) {
      announcements.add(readMessage('', { message: text }));
    }
  },
  messagesOfTheDayShown: ({ announcements }, { texts }) => announcements.add({ kind: 'dailyMessages', texts }),
  moderatorSpoke: ({ announcements }, { linkUrl, text }) =>
    announcements.add({ ...readMessage('', { message: text, linkUrl }), isFromModerator: true }),
  noticeShown: ({ announcements }, { details, topic }) => {
    if (topic !== PLACEMENT_TOPIC) {
      announcements.add(readMessage(topic, Object.fromEntries(details.map(({ name, text }) => [name, text]))));
      return;
    }
    const reason = details[0]?.text ?? '';
    if (PLACEMENT_REFUSALS.has(reason)) refusePlacement(announcements, reason);
  },
  petPlacementRefused: ({ announcements }, { reason }) =>
    refusePlacement(announcements, PET_REFUSALS.get(reason) ?? PLACEMENT_BLOCKED),
  roomEntered: ({ announcements, preferences }) => {
    if (preferences.wired.isWiredPlayTest) announcements.add({ kind: 'wired', news: 'playTestActive' });
  },
  hotelCloses: ({ announcements }, { minutes }) => announcements.add({ kind: 'closing', minutes }),
  maintenanceAnnounced: ({ announcements }, { duration, minutes }) =>
    announcements.add({ kind: 'closing', minutes, closedMinutes: duration }),
  carriedItemReceived: ({ announcements, player, room }, { giverIndex, itemId }) => {
    const giver = room.avatars.get(giverIndex);
    if (!giver || player.ignoredIds.has(giver.accountId)) return;
    announcements.add({ kind: 'itemReceived', giverName: giver.name, itemId });
  },
  clubGiftsCounted: ({ announcements }, { giftCount }) => {
    const outdated = announcements.shown.find(({ kind }) => kind === 'clubGiftsReady');
    if (outdated) announcements.dismiss(outdated);
    if (giftCount > 0) announcements.add({ kind: 'clubGiftsReady', giftCount });
  },
  nameChanged: ({ announcements }, { name }) => announcements.add({ kind: 'renamed', name }),
  wiredRewardGiven: ({ announcements }, { result }) =>
    announcements.add({ kind: 'wiredReward', result: OFFICIAL_REWARD_RESULTS.get(result) }),
  achievementReached: ({ announcements }, { badgeCode, category }) =>
    announcements.add({ kind: 'achieved', badgeCode, category }),
  pointsChanged: ({ announcements }, { change, pointsType }) => {
    if (change <= 0 || pointsType !== DIAMONDS) return;
    announceArrival(announcements, { kind: 'diamonds', amount: change });
  },
  clubGiftTaken: ({ announcements }, { products: [product] }) => {
    if (product) announceArrival(announcements, { kind: 'clubGift', gift: readGift(product) });
  },
  recyclingFinished: ({ announcements }, { answer }) => {
    if (answer === RECYCLED) announceArrival(announcements, { kind: 'recyclerBox' });
  },
  earningsAdded: ({ announcements }) => announceArrival(announcements, { kind: 'earnings' }),
  bubbleStyleChanged: ({ announcements }, { bubbleStyle, isAdded }) =>
    announceArrival(announcements, { kind: 'bubbleStyle', bubbleStyle, isAdded }),
});
