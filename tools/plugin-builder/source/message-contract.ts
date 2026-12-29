import {
  type Guard,
  isDictionaryOf,
  isListOf,
  isMissingOr,
  isNumber,
  isOneOf,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api/guards';

export interface Field {
  readonly name: string;
  readonly type: string;
  readonly optional: boolean | undefined;
}

interface RecordType {
  readonly kind: 'record';
  readonly fields: readonly Field[];
}

interface EnumType {
  readonly kind: 'enum';
  readonly members: readonly string[];
}

export type ContractType = RecordType | EnumType;

interface Message {
  readonly name: string;
  readonly type: string;
}

interface Request extends Message {
  readonly answer: string;
}

export interface MessageContract {
  readonly format: number;
  readonly plugin: string;
  readonly messages: number;
  readonly toClient: readonly Message[];
  readonly fromClient: readonly Message[];
  readonly requests: readonly Request[];
  readonly types: Readonly<Record<string, ContractType>>;
}

const isRecordType = isRecordOf<RecordType>({
  kind: isOneOf('record'),
  fields: isListOf(isRecordOf<Field>({ name: isText, type: isText, optional: isMissingOr(isTrueOrFalse) })),
});
const isEnumType = isRecordOf<EnumType>({ kind: isOneOf('enum'), members: isListOf(isText) });
const isContractType = (value: unknown): value is ContractType => isRecordType(value) || isEnumType(value);
const isMessage = isRecordOf<Message>({ name: isText, type: isText });
const isSupportedFormat = (value: unknown): value is number => value === 1;

export const isMessageContract: Guard<MessageContract> = isRecordOf<MessageContract>({
  format: isSupportedFormat,
  plugin: isText,
  messages: isNumber,
  toClient: isListOf(isMessage),
  fromClient: isListOf(isMessage),
  requests: isListOf(isRecordOf<Request>({ name: isText, type: isText, answer: isText })),
  types: isDictionaryOf(isContractType),
});
