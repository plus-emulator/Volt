import { type ServerQuestion, isListOf, isNumber, isRecordOf } from '@volt/plugin-api';

export interface LampsAnswer {
  readonly room: number;
  readonly lamps: readonly number[];
  readonly reversedLamps: readonly number[];
  readonly brightness: number;
  readonly reach: number;
  readonly roomDim: number;
}

const isLampsAnswer = isRecordOf<LampsAnswer>({
  room: isNumber,
  lamps: isListOf(isNumber),
  reversedLamps: isListOf(isNumber),
  brightness: isNumber,
  reach: isNumber,
  roomDim: isNumber,
});

export const askLamps = (): ServerQuestion<LampsAnswer> => ({
  name: 'lampglow.lamps',
  content: {},
  isAnswer: isLampsAnswer,
});
