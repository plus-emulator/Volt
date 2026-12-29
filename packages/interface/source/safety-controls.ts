import type { BlockList, ChatHistory, Quizzes, QuizCode, Report, Reports } from '@volt/world';
import type { Contributions } from './contributions.ts';

interface SafetyCommands {
  readonly sendReport: (report: Report) => void;
  readonly withdrawReport: () => void;
  readonly block: (accountId: number) => void;
  readonly unblock: (accountId: number) => void;
  readonly requestBlockedName: (accountId: number) => void;
  readonly warnAsAmbassador: (accountId: number) => void;
  readonly startQuiz: (code: QuizCode) => void;
  readonly answerQuiz: (code: string, answers: readonly number[]) => void;
}

export interface SafetyControls {
  readonly buttons: Contributions['buttons']['pastSpeech'];
  readonly reports: Reports;
  readonly blockList: BlockList;
  readonly chatHistory: ChatHistory;
  readonly quizzes: Quizzes;
  readonly commands: SafetyCommands;
  readonly loadQuizTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadTopicTexts: () => Promise<ReadonlyMap<string, string>>;
  readonly loadArt: () => void;
}
