import type { BlockList, ChatHistory, Quizzes, QuizCode, Report, Reports } from '@volt/world';
import type { Contributions } from './contributions.ts';

interface SafetyCommands {
  readonly sendReport: (report: Report) => void;
  readonly withdrawReport: () => void;
  readonly sendBullyReport: (accountId: number) => void;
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

export interface SafetyControls {
  readonly buttons: Contributions['buttons']['pastSpeech'];
  readonly faqUrl: string | undefined;
  readonly reports: Reports;
  readonly blockList: BlockList;
  readonly chatHistory: ChatHistory;
  readonly quizzes: Quizzes;
  readonly commands: SafetyCommands;
  readonly openHelp: () => void;
  readonly locateImage: (path: string) => string;
  readonly loadLicenses: () => Promise<readonly License[]>;
  readonly loadQuizTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadTopicTexts: () => Promise<ReadonlyMap<string, string>>;
}
