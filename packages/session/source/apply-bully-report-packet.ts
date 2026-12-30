import type { BullyReportOutcome, Reports } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

const OUTCOMES: readonly BullyReportOutcome[] = ['sent', 'blocked', 'silent', 'alreadyReported'];

export const applyBullyReportPacket = createPanelApplier<Reports>({
  bullyReportAnswered: (reports, { outcome }) => {
    const knownOutcome = OUTCOMES[outcome];
    if (knownOutcome) reports.answerBullyReport(knownOutcome);
  },
});
