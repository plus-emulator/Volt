import {
  type ClientMessage,
  type ServerMessage,
  type ServerQuestion,
  isListOf,
  isMissingOr,
  isNothingOr,
  isNumber,
  isOneOf,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api';

export interface LinkAnswer {
  readonly ok: boolean;
  readonly error: string;
  readonly url: string;
}

export interface MilestoneView {
  readonly day: number;
  readonly rewards: readonly RewardLine[];
}

export type OpenIn = 'Window' | 'Tab';

export interface OpenMessage {
  readonly view: WindowView;
}

export type PopupMode = 'EveryLogin' | 'Daily' | 'Never';

export type RewardKind = 'Currency' | 'Furni' | 'Badge' | 'Effect';

export interface RewardLine {
  readonly day: number;
  readonly repeat: boolean;
  readonly kind: RewardKind;
  readonly currency: number;
  readonly amount: number;
  readonly furniId: number;
  readonly furniName: string;
  readonly furniClientId: number;
  readonly wallFurni: boolean;
  readonly badge: string;
  readonly effectId: number;
  readonly effectSeconds: number;
}

export interface SaveRequest {
  readonly slug: string;
  readonly apiKey: string;
  readonly secret: string;
  readonly popup: PopupMode;
  readonly popupDelaySeconds: number;
  readonly openIn: OpenIn;
  readonly toolbar: boolean;
  readonly graceHours: number;
  readonly bubbleAlert: boolean;
  readonly rewards: readonly RewardLine[];
}

export interface ServerInfo {
  readonly name: string;
  readonly slug: string;
  readonly status: string;
  readonly rank: number;
  readonly votesToday: number;
  readonly votesThisMonth: number;
}

export interface SetupAnswer {
  readonly ok: boolean;
  readonly error: string;
  readonly setup: SetupView | null;
}

export interface SetupView {
  readonly slug: string;
  readonly apiKey: string;
  readonly secret: string;
  readonly popup: PopupMode;
  readonly popupDelaySeconds: number;
  readonly openIn: OpenIn;
  readonly toolbar: boolean;
  readonly graceHours: number;
  readonly bubbleAlert: boolean;
  readonly rewards: readonly RewardLine[];
}

export interface StateMessage {
  readonly configured: boolean;
  readonly canVote: boolean;
  readonly nextVoteAt: string;
  readonly streak: number;
  readonly bestStreak: number;
  readonly nextDay: number;
  readonly today: readonly RewardLine[];
  readonly milestones: readonly MilestoneView[];
  readonly popup: boolean;
  readonly popupDelaySeconds: number;
  readonly openIn: OpenIn;
  readonly toolbar: boolean;
  readonly hotelName: string;
  readonly collect: boolean;
  readonly session: string;
}

export interface TestAnswer {
  readonly ok: boolean;
  readonly error: string;
  readonly message: string;
  readonly server: ServerInfo | null;
}

export interface TestRequest {
  readonly apiKey: string;
  readonly slug?: string;
}

export interface VerifyAnswer {
  readonly token: string;
  readonly outcome: VoteOutcome;
  readonly rewards: readonly RewardLine[];
  readonly bonus: readonly RewardLine[];
  readonly streak: number;
  readonly nextVoteAt: string;
  readonly test?: boolean;
}

export interface VerifyMessage {
  readonly token: string;
}

export type VoteOutcome =
  | 'Granted'
  | 'Pending'
  | 'Rejected'
  | 'AlreadyUsed'
  | 'SharedConnection'
  | 'SetupNeedsCheck'
  | 'StaffCheck'
  | 'AlreadyRewarded'
  | 'Expired'
  | 'Invalid'
  | 'WrongServer'
  | 'NotConfigured'
  | 'Unreachable'
  | 'RateLimited'
  | 'SlowDown';

export type WindowView = 'Vote' | 'Setup';

const isWindowView = isOneOf('Vote', 'Setup');

const isOpenMessage = isRecordOf<OpenMessage>({ view: isWindowView });

const isRewardKind = isOneOf('Currency', 'Furni', 'Badge', 'Effect');

const isRewardLine = isRecordOf<RewardLine>({
  day: isNumber,
  repeat: isTrueOrFalse,
  kind: isRewardKind,
  currency: isNumber,
  amount: isNumber,
  furniId: isNumber,
  furniName: isText,
  furniClientId: isNumber,
  wallFurni: isTrueOrFalse,
  badge: isText,
  effectId: isNumber,
  effectSeconds: isNumber,
});

const isMilestoneView = isRecordOf<MilestoneView>({ day: isNumber, rewards: isListOf(isRewardLine) });

const isOpenIn = isOneOf('Window', 'Tab');

const isStateMessage = isRecordOf<StateMessage>({
  configured: isTrueOrFalse,
  canVote: isTrueOrFalse,
  nextVoteAt: isText,
  streak: isNumber,
  bestStreak: isNumber,
  nextDay: isNumber,
  today: isListOf(isRewardLine),
  milestones: isListOf(isMilestoneView),
  popup: isTrueOrFalse,
  popupDelaySeconds: isNumber,
  openIn: isOpenIn,
  toolbar: isTrueOrFalse,
  hotelName: isText,
  collect: isTrueOrFalse,
  session: isText,
});

const isVoteOutcome = isOneOf(
  'Granted',
  'Pending',
  'Rejected',
  'AlreadyUsed',
  'SharedConnection',
  'SetupNeedsCheck',
  'StaffCheck',
  'AlreadyRewarded',
  'Expired',
  'Invalid',
  'WrongServer',
  'NotConfigured',
  'Unreachable',
  'RateLimited',
  'SlowDown',
);

const isVerifyAnswer = isRecordOf<VerifyAnswer>({
  token: isText,
  outcome: isVoteOutcome,
  rewards: isListOf(isRewardLine),
  bonus: isListOf(isRewardLine),
  streak: isNumber,
  nextVoteAt: isText,
  test: isMissingOr(isTrueOrFalse),
});

const isLinkAnswer = isRecordOf<LinkAnswer>({ ok: isTrueOrFalse, error: isText, url: isText });

const isPopupMode = isOneOf('EveryLogin', 'Daily', 'Never');

const isSetupView = isRecordOf<SetupView>({
  slug: isText,
  apiKey: isText,
  secret: isText,
  popup: isPopupMode,
  popupDelaySeconds: isNumber,
  openIn: isOpenIn,
  toolbar: isTrueOrFalse,
  graceHours: isNumber,
  bubbleAlert: isTrueOrFalse,
  rewards: isListOf(isRewardLine),
});

const isSetupAnswer = isRecordOf<SetupAnswer>({ ok: isTrueOrFalse, error: isText, setup: isNothingOr(isSetupView) });

const isServerInfo = isRecordOf<ServerInfo>({
  name: isText,
  slug: isText,
  status: isText,
  rank: isNumber,
  votesToday: isNumber,
  votesThisMonth: isNumber,
});

const isTestAnswer = isRecordOf<TestAnswer>({
  ok: isTrueOrFalse,
  error: isText,
  message: isText,
  server: isNothingOr(isServerInfo),
});

export const openMessage: ServerMessage<OpenMessage> = { name: 'habboretros.open', isContent: isOpenMessage };

export const stateMessage: ServerMessage<StateMessage> = { name: 'habboretros.state', isContent: isStateMessage };

export const verifiedMessage: ServerMessage<VerifyAnswer> = { name: 'habboretros.verified', isContent: isVerifyAnswer };

export const tellSnooze = (): ClientMessage => ({ name: 'habboretros.snooze', content: {} });

export const tellVerify = (content: VerifyMessage): ClientMessage => ({ name: 'habboretros.verify', content });

export const askLink = (): ServerQuestion<LinkAnswer> => ({
  name: 'habboretros.link',
  content: {},
  isAnswer: isLinkAnswer,
});

export const askSave = (content: SaveRequest): ServerQuestion<SetupAnswer> => ({
  name: 'habboretros.save',
  content,
  isAnswer: isSetupAnswer,
});

export const askSetup = (): ServerQuestion<SetupAnswer> => ({
  name: 'habboretros.setup',
  content: {},
  isAnswer: isSetupAnswer,
});

export const askTest = (content: TestRequest): ServerQuestion<TestAnswer> => ({
  name: 'habboretros.test',
  content,
  isAnswer: isTestAnswer,
});
