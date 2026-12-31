import type { Announcements, BlockList, Quizzes, Reports, ReportVerdict } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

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

export const applySafetyPacket = createApplier<SafetyWorld>({
  reportTopicsListed: ({ reports }, { groups }) => reports.listTopics(groups),
  ownReportsListed: ({ announcements, reports }, packet) => {
    const [waiting] = packet.reports;
    if (!waiting) return;
    reports.refuse(waiting.text);
    for (const shown of announcements.shown) {
      if (shown.kind === 'reportSent') announcements.dismiss(shown);
    }
  },
  reportAnswered: ({ announcements, reports }, packet) => {
    const verdict = VERDICTS_BY_NUMBER.get(packet.verdict) ?? 'resolved';
    reports.decide(verdict);
    announcements.add({ kind: 'reportAnswered', verdict, text: packet.text });
  },
  quizStarted: ({ quizzes }, quiz) => quizzes.start(quiz),
  quizGraded: ({ quizzes }, { wrongIds }) => quizzes.grade(wrongIds),
  playerMuted: ({ announcements }, { seconds }) => announcements.add({ kind: 'muted', seconds }),
  blockedListed: ({ blockList }, { accountIds }) => blockList.replace(accountIds),
  blockedChanged: ({ announcements, blockList }, { accountId, outcome }) => {
    const isBlocked = outcome === BLOCKED;
    if (isBlocked) blockList.block(accountId);
    else blockList.unblock(accountId);
    announcements.add({ kind: 'blockChanged', isBlocked });
  },
});
