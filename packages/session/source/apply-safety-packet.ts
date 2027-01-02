import type { Announcements, BlockList, OwnSanctions, Quizzes, Reports } from '@volt/world';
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

export const applySafetyPacket = createApplier<SafetyWorld>({
  reportTopicsListed: ({ reports }, { groups }) => reports.listTopics(groups),
  ownReportsListed: ({ reports }, packet) => {
    const [waiting] = packet.reports;
    if (waiting) reports.refuse(waiting.text);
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
