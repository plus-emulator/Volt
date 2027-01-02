import type { Announcements, Reports, ReportVerdict } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

interface ReportAnswersWorld {
  readonly announcements: Announcements;
  readonly reports: Reports;
}

const VERDICTS_BY_NUMBER: ReadonlyMap<number, ReportVerdict> = new Map([
  [1, 'useless'],
  [2, 'abusive'],
]);

export const applyReportAnswersPacket = createPanelApplier<ReportAnswersWorld>({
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
  playerCautioned: ({ announcements }, { linkUrl, text }) =>
    announcements.add({
      kind: 'message',
      topic: '',
      title: '',
      text,
      linkUrl,
      linkTitle: '',
      image: '',
      isFading: false,
      alertStyle: '',
      isFromModerator: true,
    }),
});
