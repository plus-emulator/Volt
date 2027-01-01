import type { SentReport } from '@volt/world';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { describeDay } from '../describe-time.ts';
import type { TextReader } from '../window-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';

interface ReportColumnSources {
  readonly readText: TextReader;
  readonly describeTopic: (topicId: number) => string;
  readonly isAsked: (id: number) => boolean;
  readonly onAsk: (id: number) => void;
}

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
    share: 0.26,
    alignment: 'start',
    read: ({ sentAt }) => ({ text: describeDay(new Date(sentAt)) }),
  },
  {
    title: readText('report.status.col.reported_account'),
    share: 0.18,
    alignment: 'start',
    read: ({ subjectName }) =>
      subjectName ? { text: subjectName } : { text: readText('report.status.deleted'), color: 'var(--color-nameless)' },
  },
  {
    title: readText('report.status.col.reason'),
    share: 0.38,
    alignment: 'start',
    read: ({ topicId }) => ({ text: describeTopic(topicId) }),
  },
  {
    title: readText('report.status.col.appeal_status'),
    share: 0.18,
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
