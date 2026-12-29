import type { Announcements, Conversations, HotelMessage, Player } from '@volt/world';
import { PLACEMENT_TOPIC } from './apply-room-packet.ts';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

export interface AnnouncementsWorld {
  readonly announcements: Announcements;
  readonly conversations: Conversations;
  readonly player: Player;
}

const writeMessage = (message: Partial<HotelMessage>): HotelMessage => ({
  kind: 'message',
  topic: '',
  title: '',
  text: '',
  linkUrl: '',
  linkTitle: '',
  ...message,
});

const ANNOUNCEMENTS_PACKET_APPLIERS: PacketAppliers<AnnouncementsWorld> = {
  alertShown: ({ announcements, conversations }, { text }) => {
    if (!conversations.refuseWaiting({ reason: 'rejected', detail: text })) announcements.add(writeMessage({ text }));
  },
  messagesOfTheDayShown: ({ announcements }, { texts }) => {
    for (const text of texts) announcements.add(writeMessage({ text }));
  },
  moderatorSpoke: ({ announcements }, { linkUrl, text }) => announcements.add(writeMessage({ text, linkUrl })),
  noticeShown: ({ announcements }, { details, topic }) => {
    if (topic === PLACEMENT_TOPIC) return;
    const texts = new Map(details.map(({ name, text }) => [name, text]));
    announcements.add(
      writeMessage({
        topic,
        title: texts.get('title') ?? '',
        text: texts.get('message') ?? '',
        linkUrl: texts.get('linkUrl') ?? '',
        linkTitle: texts.get('linkTitle') ?? '',
      }),
    );
  },
  hotelCloses: ({ announcements }, { minutes }) => announcements.add({ kind: 'closing', minutes }),
  maintenanceAnnounced: ({ announcements }, { minutes }) => announcements.add({ kind: 'closing', minutes }),
  playerRespected: ({ announcements, player }, { accountId, respectCount }) => {
    if (accountId === player.details?.id) announcements.add({ kind: 'respected', respectCount });
  },
  achievementReached: ({ announcements }, { badgeCode }) => announcements.add({ kind: 'achieved', badgeCode }),
};

export const applyAnnouncementsPacket = <Kind extends keyof PacketByKind>(
  world: AnnouncementsWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => ANNOUNCEMENTS_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
