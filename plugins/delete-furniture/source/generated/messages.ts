import { type ServerMessage, type ServerQuestion, isNumber, isRecordOf, isText, isTrueOrFalse } from '@volt/plugin-api';

export interface AccessMessage {
  readonly allowed: boolean;
}

export interface DeleteAnswer {
  readonly ok: boolean;
  readonly error: string;
  readonly deleted: number;
}

export interface DeleteRequest {
  readonly furni: readonly number[];
}

const isAccessMessage = isRecordOf<AccessMessage>({ allowed: isTrueOrFalse });

const isDeleteAnswer = isRecordOf<DeleteAnswer>({ ok: isTrueOrFalse, error: isText, deleted: isNumber });

export const accessMessage: ServerMessage<AccessMessage> = { name: 'deleteitem.access', isContent: isAccessMessage };

export const askDelete = (content: DeleteRequest): ServerQuestion<DeleteAnswer> => ({
  name: 'deleteitem.delete',
  content,
  isAnswer: isDeleteAnswer,
});
