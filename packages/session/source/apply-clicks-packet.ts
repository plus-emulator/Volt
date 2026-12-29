import type { ClickRules, Clicks, HolderReference } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const AVATAR_RULES: readonly ClickRules['avatars'][] = ['usual', 'walkBehind', 'passThrough'];
const FURNITURE_RULES: readonly ClickRules['furniture'][] = ['usual', 'passThrough'];

export const readFurnitureHolder = (wiredId: number): HolderReference => ({
  kind: wiredId < 0 ? 'wall' : 'floor',
  id: Math.abs(wiredId),
});

const CLICK_PACKET_APPLIERS: PacketAppliers<Clicks> = {
  wiredEnvironmentChanged: (clicks, { isAnsweringClicks }) => clicks.expectAnswers(isAnsweringClicks),
  clickRulesChanged: (clicks, { avatarClicks, furnitureClicks }) =>
    clicks.changeRules({
      avatars: AVATAR_RULES[avatarClicks] ?? 'usual',
      furniture: FURNITURE_RULES[furnitureClicks] ?? 'usual',
    }),
  avatarClickAnswered: (clicks, { entries, ...answer }) => clicks.answerAvatar(answer, entries),
  furnitureClickAnswered: (clicks, { entries, furnitureId }) =>
    clicks.openMenu({ holder: readFurnitureHolder(furnitureId), entries }),
};

export const applyClicksPacket = <Kind extends keyof PacketByKind>(
  clicks: Clicks,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => CLICK_PACKET_APPLIERS[kind]?.(clicks, packet, performance.now());
