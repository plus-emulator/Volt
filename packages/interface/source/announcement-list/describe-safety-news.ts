import type { ReportNews } from '@volt/world';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import type { Wording } from '../window-texts.tsx';

const MINUTES_PER_HOUR = 60;

const REPORT_NEWS_MESSAGES: Readonly<Record<ReportNews, Wording>> = {
  tooSoon: 'You sent a report a moment ago. Wait a minute before you send another.',
  alreadyWaiting: { key: 'help.cfh.error.pending' },
  withdrawn: 'You withdrew your report.',
};

export const describeReportNews = (news: ReportNews): Wording => REPORT_NEWS_MESSAGES[news];

export const describeMute = (seconds: number): Wording => {
  const minutes = Math.floor(seconds / SECONDS_PER_MINUTE);
  return {
    key: 'widget.chatbubble.mutetime',
    values: {
      hours: Math.floor(minutes / MINUTES_PER_HOUR),
      minutes: minutes % MINUTES_PER_HOUR,
      seconds: seconds % SECONDS_PER_MINUTE,
    },
  };
};
