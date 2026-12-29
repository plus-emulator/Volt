import type { BlockList, ChatHistory, Report, Reports } from '@volt/world';

interface SafetyCommands {
  readonly sendReport: (report: Report) => void;
  readonly withdrawReport: () => void;
  readonly block: (accountId: number) => void;
  readonly unblock: (accountId: number) => void;
  readonly requestBlockedName: (accountId: number) => void;
  readonly warnAsAmbassador: (accountId: number) => void;
}

export interface SafetyControls {
  readonly reports: Reports;
  readonly blockList: BlockList;
  readonly chatHistory: ChatHistory;
  readonly commands: SafetyCommands;
  readonly loadTopicTexts: () => Promise<ReadonlyMap<string, string>>;
}
