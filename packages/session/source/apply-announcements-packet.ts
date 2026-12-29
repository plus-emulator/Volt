import type {
  Announcement,
  Announcements,
  Conversations,
  HotelMessage,
  Player,
  Room,
  WiredRewardResult,
} from '@volt/world';
import { PLACEMENT_TOPIC } from './notice-topics.ts';
import { createApplier } from './packet-appliers.ts';

export interface AnnouncementsWorld {
  readonly announcements: Announcements;
  readonly conversations: Conversations;
  readonly player: Player;
  readonly room: Room;
}

const PLUGIN_TOPIC = 'plugin';
const REWARD_RESULTS: ReadonlyMap<number, WiredRewardResult> = new Map([
  [1, 'allGiven'],
  [2, 'tooSoon'],
  [3, 'unlucky'],
  [4, 'won'],
  [5, 'won'],
]);

const writeMessage = (message: Partial<HotelMessage>): HotelMessage => ({
  kind: 'message',
  topic: '',
  title: '',
  text: '',
  linkUrl: '',
  linkTitle: '',
  ...message,
});

const readNotice = (topic: string, texts: ReadonlyMap<string, string>): Announcement => {
  const text = texts.get('message') ?? '';
  return topic === PLUGIN_TOPIC
    ? { kind: 'notice', text, imageUrl: texts.get('image'), onPress: undefined }
    : writeMessage({
        topic,
        text,
        title: texts.get('title') ?? '',
        linkUrl: texts.get('linkUrl') ?? '',
        linkTitle: texts.get('linkTitle') ?? '',
      });
};

export const applyAnnouncementsPacket = createApplier<AnnouncementsWorld>({
  alertShown: ({ announcements, conversations }, { text }) => {
    if (!conversations.refuseWaiting({ reason: 'rejected', detail: text })) announcements.add(writeMessage({ text }));
  },
  messagesOfTheDayShown: ({ announcements }, { texts }) => {
    for (const text of texts) announcements.add(writeMessage({ text }));
  },
  moderatorSpoke: ({ announcements }, { linkUrl, text }) => announcements.add(writeMessage({ text, linkUrl })),
  noticeShown: ({ announcements }, { details, topic }) => {
    if (topic === PLACEMENT_TOPIC) return;
    announcements.add(readNotice(topic, new Map(details.map(({ name, text }) => [name, text]))));
  },
  hotelCloses: ({ announcements }, { minutes }) => announcements.add({ kind: 'closing', minutes }),
  maintenanceAnnounced: ({ announcements }, { minutes }) => announcements.add({ kind: 'closing', minutes }),
  playerRespected: ({ announcements, player }, { accountId, respectCount }) => {
    if (accountId === player.details?.id) announcements.add({ kind: 'respected', respectCount });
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
    announcements.add({ kind: 'wiredReward', result: REWARD_RESULTS.get(result) ?? 'unavailable' }),
  achievementReached: ({ announcements }, { badgeCode }) => announcements.add({ kind: 'achieved', badgeCode }),
});
