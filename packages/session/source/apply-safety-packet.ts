import type { Announcements, BlockList, Quizzes, Reports, ReportVerdict } from '@volt/world';
import type { PacketAppliers, PacketByKind } from './packet-appliers.ts';

export interface SafetyWorld {
  readonly announcements: Announcements;
  readonly blockList: BlockList;
  readonly quizzes: Quizzes;
  readonly reports: Reports;
}

const BLOCKED = 1;
const VERDICTS_BY_NUMBER: ReadonlyMap<number, ReportVerdict> = new Map([
  [1, 'useless'],
  [2, 'abusive'],
]);

const SAFETY_PACKET_APPLIERS: PacketAppliers<SafetyWorld> = {
  reportTopicsListed: ({ reports }, { groups }) => reports.listTopics(groups),
  ownReportsListed: ({ announcements, reports }, packet) => {
    const [waiting] = packet.reports;
    if (!waiting) return;
    reports.awaitAnswer(waiting.text);
    announcements.add({ kind: 'report', news: 'alreadyWaiting' });
  },
  reportAnswered: ({ announcements, reports }, { verdict }) => {
    reports.finish();
    announcements.add({ kind: 'reportAnswered', verdict: VERDICTS_BY_NUMBER.get(verdict) ?? 'resolved' });
  },
  quizStarted: ({ quizzes }, quiz) => quizzes.start(quiz),
  quizGraded: ({ quizzes }, { wrongIds }) => quizzes.grade(wrongIds),
  playerMuted: ({ announcements }, { seconds }) => announcements.add({ kind: 'muted', seconds }),
  blockedListed: ({ blockList }, { accountIds }) => blockList.replace(accountIds),
  blockedChanged: ({ blockList }, { accountId, outcome }) => {
    if (outcome === BLOCKED) blockList.block(accountId);
    else blockList.unblock(accountId);
  },
};

export const applySafetyPacket = <Kind extends keyof PacketByKind>(
  world: SafetyWorld,
  kind: Kind,
  packet: PacketByKind[Kind],
): void => SAFETY_PACKET_APPLIERS[kind]?.(world, packet, performance.now());
