import type { Ranking as SentRanking } from '@volt/protocol';
import { type Ranking, RANKING_FACTS, RANKING_LENGTHS, type Rankings } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

const readRanking = (sent: SentRanking): Ranking => {
  const { altitude, choices, columns, description, firstVariableId, id, revision, shiftX, tileX, tileY, title } = sent;
  return {
    id,
    revision,
    title,
    description,
    choices,
    firstVariableId,
    place: { x: tileX, y: tileY, shift: shiftX, altitude },
    columns: columns.map(({ type, ...column }) => ({ ...column, fact: RANKING_FACTS[type] ?? 'value' })),
    pageSize: RANKING_LENGTHS[sent.pageSize] ?? 10,
  };
};

export const applyRankingsPacket = createApplier<Rankings>({
  rankingsListed: (rankings, packet) => rankings.list(packet.rankings.map(readRanking)),
  rankingRowsListed: (rankings, packet) => rankings.takePart(packet),
});
