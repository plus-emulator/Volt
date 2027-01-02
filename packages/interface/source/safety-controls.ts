import type {
  BlockList,
  ChatHistory,
  HiddenWords,
  OwnSanctions,
  Quizzes,
  QuizCode,
  Report,
  Reports,
  ReportSubject,
} from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';

interface SafetyCommands {
  readonly sendReport: (report: Report) => void;
  readonly withdrawReport: () => void;
  readonly requestSentReports: () => void;
  readonly appealReport: (reportId: number) => void;
  readonly requestOwnSanctions: () => void;
  readonly requestHiddenWords: () => void;
  readonly hideWord: (word: string) => void;
  readonly showWord: (word: string) => void;
  readonly dismissAnswer: () => void;
  readonly sendBullyReport: (accountId: number, roomId: number) => void;
  readonly block: (accountId: number) => void;
  readonly unblock: (accountId: number) => void;
  readonly requestBlockedName: (accountId: number) => void;
  readonly warnAsAmbassador: (accountId: number) => void;
  readonly startQuiz: (code: QuizCode) => void;
  readonly answerQuiz: (code: string, answers: readonly number[]) => void;
}

export interface License {
  readonly name: string;
  readonly version: string;
  readonly identifier: string;
  readonly text: string;
}

export interface ReportWindow {
  readonly subject: Accessor<ReportSubject | undefined>;
  readonly open: (subject: ReportSubject) => void;
  readonly close: () => void;
}

export interface SafetyControls {
  readonly faqUrl: string | undefined;
  readonly reports: Reports;
  readonly ownSanctions: OwnSanctions;
  readonly hiddenWords: HiddenWords;
  readonly reportWindow: ReportWindow;
  readonly blockList: BlockList;
  readonly chatHistory: ChatHistory;
  readonly quizzes: Quizzes;
  readonly commands: SafetyCommands;
  readonly loadLicenses: () => Promise<readonly License[]>;
  readonly loadQuizTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadTopicTexts: () => Promise<ReadonlyMap<string, string>>;
}

export const createReportWindow = (reports: Reports): ReportWindow => {
  const [subject, setSubject] = createSignal<ReportSubject>();
  reports.subscribe((change) => {
    if (change === 'sent') setSubject(undefined);
  });
  return { subject, open: setSubject, close: () => setSubject(undefined) };
};
