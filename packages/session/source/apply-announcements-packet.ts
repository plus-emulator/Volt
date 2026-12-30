import type { Announcements, Conversations, HotelMessage, Player, Room } from '@volt/world';
import { PLACEMENT_TOPIC } from './notice-topics.ts';
import { createApplier } from './packet-appliers.ts';

export interface AnnouncementsWorld {
  readonly announcements: Announcements;
  readonly conversations: Conversations;
  readonly player: Player;
  readonly room: Room;
}

const FADING_DISPLAY = 'BUBBLE';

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
    if (topic === PLACEMENT_TOPIC) return;
    announcements.add(readMessage(topic, Object.fromEntries(details.map(({ name, text }) => [name, text]))));
  },
  hotelCloses: ({ announcements }, { minutes }) => announcements.add({ kind: 'closing', minutes }),
  maintenanceAnnounced: ({ announcements }, { duration, minutes }) =>
    announcements.add({ kind: 'closing', minutes, closedMinutes: duration }),
  playerRespected: ({ announcements, player }, { accountId, respectCount }) => {
    if (accountId !== player.details?.id) return;
    announcements.add({ kind: 'respected' });
    announcements.add({ kind: 'respected', respectCount });
  },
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
  achievementReached: ({ announcements }, { badgeCode }) => announcements.add({ kind: 'achieved', badgeCode }),
});
