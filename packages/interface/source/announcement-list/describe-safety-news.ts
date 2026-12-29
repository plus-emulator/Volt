import type { ReportNews, ReportVerdict } from '@volt/world';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';

const REPORT_NEWS_MESSAGES: Readonly<Record<ReportNews, string>> = {
  sent: 'Your report is on its way to the hotel staff.',
  tooSoon: 'You sent a report a moment ago. Wait a minute before you send another.',
  alreadyWaiting: 'Not sent: your last call for help still waits. Delete it under Help to send another.',
  withdrawn: 'You withdrew your report.',
};

const VERDICT_MESSAGES: Readonly<Record<ReportVerdict, string>> = {
  resolved: 'Thank you. The hotel staff looked into your report and took action.',
  useless:
    'The hotel staff looked into your report and found nothing to act on. Choose the lines that show the problem.',
  abusive: 'The hotel staff found that your report was misuse. Report only when something is really wrong.',
};

export const describeReportNews = (news: ReportNews): string => REPORT_NEWS_MESSAGES[news];

export const describeVerdict = (verdict: ReportVerdict): string => VERDICT_MESSAGES[verdict];

export const describeMute = (seconds: number): string => {
  const minutes = Math.ceil(seconds / SECONDS_PER_MINUTE);
  return `The hotel staff muted you. You can talk again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`;
};
