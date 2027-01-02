import type { SentReport } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { describeDay } from '../describe-time.ts';
import { IS_PHONE } from '../is-phone.ts';
import type { TextReader } from '../window-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';

interface ReportColumnSources {
  readonly readText: TextReader;
  readonly describeTopic: (topicId: number) => string;
  readonly isAsked: (id: number) => boolean;
  readonly onAsk: (id: number) => void;
}

const SHARES = IS_PHONE
  ? { date: 0.23, account: 0.18, reason: 0.28, status: 0.31 }
  : { date: 0.26, account: 0.18, reason: 0.38, status: 0.18 };

const nameStatus = ({ appealState, decidedAt }: SentReport): WindowTextKey => {
  if (appealState === 'waiting') return 'report.status.state.appealed';
  return decidedAt === undefined ? 'report.status.state.pending' : 'report.status.state.decided';
};

export const listReportColumns = ({
  describeTopic,
  isAsked,
  onAsk,
  readText,
}: ReportColumnSources): readonly WiredColumn<SentReport>[] => [
  {
    title: readText('report.status.col.report_date'),
    share: SHARES.date,
    alignment: 'start',
    read: ({ sentAt }) => ({ text: describeDay(new Date(sentAt)) }),
  },
  {
    title: readText('report.status.col.reported_account'),
    share: SHARES.account,
    alignment: 'start',
    read: ({ subjectName }) =>
      subjectName ? { text: subjectName } : { text: readText('report.status.deleted'), color: 'var(--color-nameless)' },
  },
  {
    title: readText('report.status.col.reason'),
    share: SHARES.reason,
    alignment: 'start',
    read: ({ topicId }) => ({ text: describeTopic(topicId) }),
  },
  {
    title: readText('report.status.col.appeal_status'),
    share: SHARES.status,
    alignment: 'start',
    read: (report) => ({
      text: readText(nameStatus(report)),
      question: {
        title: readText('report.status.info.title'),
        isAsked: isAsked(report.id),
        onAsk: () => onAsk(report.id),
      },
    }),
  },
];
