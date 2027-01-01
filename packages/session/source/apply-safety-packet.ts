import type { Announcements, BlockList, OwnSanctions, Quizzes, Reports, ReportVerdict } from '@volt/world';
import { createApplier } from './packet-appliers.ts';

export interface SafetyWorld {
  readonly announcements: Announcements;
  readonly blockList: BlockList;
  readonly ownSanctions: OwnSanctions;
  readonly quizzes: Quizzes;
  readonly reports: Reports;
}

const BLOCKED = 1;
const MILLISECONDS_PER_SECOND = 1000;
const VERDICTS_BY_NUMBER: ReadonlyMap<number, ReportVerdict> = new Map([
  [1, 'useless'],
  [2, 'abusive'],
]);

export const applySafetyPacket = createApplier<SafetyWorld>({
  reportTopicsListed: ({ reports }, { groups }) => reports.listTopics(groups),
  ownReportsListed: ({ reports }, packet) => {
    const [waiting] = packet.reports;
    if (waiting) reports.refuse(waiting.text);
  },
  reportReceived: ({ announcements }, { text }) => announcements.add({ kind: 'reportSent', text }),
  reportReplied: ({ announcements }, { text }) => announcements.add({ kind: 'reportReplied', text }),
  reportingDisabled: ({ announcements, reports }, { linkUrl }) => {
    reports.finishWaiting();
    announcements.add({ kind: 'reportingDisabled', linkUrl });
  },
  waitingReportsDeleted: ({ announcements, reports }) => {
    reports.finishWaiting();
    announcements.add({ kind: 'report', news: 'withdrawn' });
  },
  reportAnswered: ({ announcements, reports }, packet) => {
    const verdict = VERDICTS_BY_NUMBER.get(packet.verdict) ?? 'resolved';
    reports.finishWaiting();
    announcements.add({ kind: 'reportAnswered', verdict, text: packet.text });
  },
  quizStarted: ({ quizzes }, quiz) => quizzes.start(quiz),
  quizGraded: ({ quizzes }, { wrongIds }) => quizzes.grade(wrongIds),
  playerMuted: ({ announcements }, { seconds }) => announcements.add({ kind: 'muted', seconds }),
  banExplained: ({ ownSanctions }, { reason, secondsLeft }) =>
    ownSanctions.explainBan({
      reason,
      endsAt: secondsLeft < 0 ? undefined : new Date(Date.now() + secondsLeft * MILLISECONDS_PER_SECOND),
    }),
  entryBanned: ({ ownSanctions }, { text }) => ownSanctions.explainBan({ message: text }),
  blockedListed: ({ blockList }, { accountIds }) => blockList.replace(accountIds),
  blockedChanged: ({ announcements, blockList }, { accountId, outcome }) => {
    const isBlocked = outcome === BLOCKED;
    if (isBlocked) blockList.block(accountId);
    else blockList.unblock(accountId);
    announcements.add({ kind: 'blockChanged', isBlocked });
  },
});
