import type { Player } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const IGNORED = 1;

const PLAYER_PACKET_APPLIERS: PacketAppliers<Player> = {
  playerDescribed: (player, details) => player.describe(details),
  permissionsListed: (player, { clubLevel, permissions }) => {
    player.changeClubLevel(clubLevel);
    player.permit(permissions.map(({ key }) => key));
  },
  playerChangedFigure: (player, { figure, gender }) => player.changeFigure(figure, gender),
  ignoredListed: (player, { accountIds }) => player.replaceIgnored(accountIds),
  ignoredChanged: (player, { accountId, outcome }) => {
    if (outcome === IGNORED) player.ignore(accountId);
    else player.stopIgnoring(accountId);
  },
};

export const applyPlayerPacket = <Kind extends keyof PacketByKind>(
  player: Player,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => PLAYER_PACKET_APPLIERS[kind]?.(player, packet, performance.now());
