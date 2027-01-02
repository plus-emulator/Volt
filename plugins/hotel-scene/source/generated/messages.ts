import {
  type ServerMessage,
  type ServerQuestion,
  isListOf,
  isNothingOr,
  isNumber,
  isOneOf,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api';

export interface AreaCount {
  readonly key: string;
  readonly users: number;
}

export interface CountsAnswer {
  readonly areas: readonly AreaCount[];
}

export type Moment = 'Sunrise' | 'Day' | 'Sunset' | 'Evening' | 'Night';

export interface SceneArea {
  readonly key: string;
  readonly label: string | null;
  readonly room: number;
}

export interface ScheduleEntry {
  readonly moment: Moment;
  readonly minuteOfDay: number;
}

export interface StateMessage {
  readonly enabled: boolean;
  readonly canTurnOff: boolean;
  readonly canPick: boolean;
  readonly pinned: boolean;
  readonly moment: Moment;
  readonly timeMode: string;
  readonly nextChangeAt: string | null;
  readonly schedule: readonly ScheduleEntry[];
  readonly areas: readonly SceneArea[];
  readonly showCounts: boolean;
  readonly showAvatar: boolean;
}

const isMoment = isOneOf('Sunrise', 'Day', 'Sunset', 'Evening', 'Night');

const isScheduleEntry = isRecordOf<ScheduleEntry>({ moment: isMoment, minuteOfDay: isNumber });

const isSceneArea = isRecordOf<SceneArea>({ key: isText, label: isNothingOr(isText), room: isNumber });

const isStateMessage = isRecordOf<StateMessage>({
  enabled: isTrueOrFalse,
  canTurnOff: isTrueOrFalse,
  canPick: isTrueOrFalse,
  pinned: isTrueOrFalse,
  moment: isMoment,
  timeMode: isText,
  nextChangeAt: isNothingOr(isText),
  schedule: isListOf(isScheduleEntry),
  areas: isListOf(isSceneArea),
  showCounts: isTrueOrFalse,
  showAvatar: isTrueOrFalse,
});

const isAreaCount = isRecordOf<AreaCount>({ key: isText, users: isNumber });

const isCountsAnswer = isRecordOf<CountsAnswer>({ areas: isListOf(isAreaCount) });

export const stateMessage: ServerMessage<StateMessage> = { name: 'hotelscene.state', isContent: isStateMessage };

export const askCounts = (): ServerQuestion<CountsAnswer> => ({
  name: 'hotelscene.counts',
  content: {},
  isAnswer: isCountsAnswer,
});
