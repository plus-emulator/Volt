import type { Ranking as SentRanking } from '@volt/protocol';
import type { Ranking, RankingFact, Rankings } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

const FACTS: readonly RankingFact[] = ['name', 'value', 'changedAt', 'createdAt', 'level', 'valueText'];
const PAGE_SIZES = [10, 15, 20];
const PIXELS_PER_HEIGHT = 32;
const PIXELS_BETWEEN_CORNERS = 64;

const readRanking = (sent: SentRanking): Ranking => {
  const { altitude, choices, columns, description, firstVariableId, id, revision, shiftX, tileX, tileY, title } = sent;
  const shift = shiftX / PIXELS_BETWEEN_CORNERS;
  return {
    id,
    revision,
    title,
    description,
    choices,
    firstVariableId,
    position: { x: tileX + shift, y: tileY - shift, z: altitude / PIXELS_PER_HEIGHT },
    columns: columns.map(({ type, ...column }) => ({ ...column, fact: FACTS[type] ?? 'value' })),
    pageSize: PAGE_SIZES[sent.pageSize] ?? 10,
  };
};

const RANKING_PACKET_APPLIERS: PacketAppliers<Rankings> = {
  rankingsListed: (rankings, packet) => rankings.list(packet.rankings.map(readRanking)),
  rankingRowsListed: (rankings, packet) => rankings.takePart(packet),
};

export const applyRankingsPacket = <Kind extends keyof PacketByKind>(
  rankings: Rankings,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => RANKING_PACKET_APPLIERS[kind]?.(rankings, packet, performance.now());
