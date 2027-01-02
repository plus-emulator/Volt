import type { Announcements, Guidance, NewcomerGifts, Player, Requirement, Room } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

interface NewcomerWorld {
  readonly announcements: Announcements;
  readonly guidance: Guidance;
  readonly newcomerGifts: NewcomerGifts;
  readonly player: Player;
  readonly room: Room;
}

const REQUIREMENTS: ReadonlyMap<number, Requirement> = new Map([
  [1, 'costume'],
  [2, 'clubForHopper'],
  [3, 'clubForGate'],
  [4, 'stage'],
  [5, 'audience'],
]);

const RESPECT_REQUIREMENTS: ReadonlySet<Requirement> = new Set(['stage', 'audience']);

const findBotIndex = ({ avatars }: Room, botId: number): number | undefined =>
  avatars.values().find(({ accountId, kind }) => kind === 'bot' && accountId === botId)?.roomIndex;

export const applyNewcomerPacket = createPanelApplier<NewcomerWorld>({
  newcomerGiftsOffered: ({ newcomerGifts }, { steps }) => newcomerGifts.offer(steps),
  missedGiftsOffered: ({ newcomerGifts }) => newcomerGifts.offerMissed(true),
  botMenuChanged: ({ room }, { botId, choices }) => {
    const roomIndex = findBotIndex(room, botId);
    if (roomIndex !== undefined) room.changeAvatar(roomIndex, { botMenu: choices });
  },
  botMenuOpened: ({ guidance, room }, { botId }) => {
    const roomIndex = findBotIndex(room, botId);
    if (roomIndex !== undefined) guidance.request({ kind: 'botMenu', roomIndex });
  },
  landmarkPointed: ({ guidance }, { name }) => guidance.request({ kind: 'landmark', name }),
  linkFollowed: ({ guidance }, { link }) => guidance.request({ kind: 'link', link }),
  requirementMissed: ({ announcements, player }, { requirement: code }) => {
    const requirement = REQUIREMENTS.get(code);
    if (!requirement) return;
    if (RESPECT_REQUIREMENTS.has(requirement)) player.regainRespect();
    announcements.add({ kind: 'requirementMissed', requirement });
  },
});
