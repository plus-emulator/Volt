import {
  type ClientMessage,
  type ServerMessage,
  isListOf,
  isNumber,
  isOneOf,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api';

export type ChatKind = 'Talk' | 'Shout' | 'Whisper';

export interface LineMessage {
  readonly sender: number;
  readonly room: number;
  readonly kind: ChatKind;
  readonly text: string;
  readonly translation: string;
  readonly from: string;
}

export interface PickMessage {
  readonly language: string;
  readonly chat: boolean;
}

export interface StateMessage {
  readonly mode: TranslatorMode;
  readonly languages: readonly string[];
  readonly language: string;
  readonly chat: boolean;
  readonly hotelLanguage: string;
  readonly picked: boolean;
  readonly textsPerMinute: number;
}

export interface TextAnswer {
  readonly hash: string;
  readonly text: string;
}

export interface TextsAskMessage {
  readonly hashes: readonly string[];
}

export interface TextsMessage {
  readonly hotelLanguage: string;
  readonly language: string;
  readonly texts: readonly TextAnswer[];
}

export type TranslatorMode = 'Off' | 'Chat' | 'Ui' | 'Both';

const isChatKind = isOneOf('Talk', 'Shout', 'Whisper');

const isLineMessage = isRecordOf<LineMessage>({
  sender: isNumber,
  room: isNumber,
  kind: isChatKind,
  text: isText,
  translation: isText,
  from: isText,
});

const isTranslatorMode = isOneOf('Off', 'Chat', 'Ui', 'Both');

const isStateMessage = isRecordOf<StateMessage>({
  mode: isTranslatorMode,
  languages: isListOf(isText),
  language: isText,
  chat: isTrueOrFalse,
  hotelLanguage: isText,
  picked: isTrueOrFalse,
  textsPerMinute: isNumber,
});

const isTextAnswer = isRecordOf<TextAnswer>({ hash: isText, text: isText });

const isTextsMessage = isRecordOf<TextsMessage>({
  hotelLanguage: isText,
  language: isText,
  texts: isListOf(isTextAnswer),
});

export const lineMessage: ServerMessage<LineMessage> = { name: 'translator.line', isContent: isLineMessage };

export const stateMessage: ServerMessage<StateMessage> = { name: 'translator.state', isContent: isStateMessage };

export const textsMessage: ServerMessage<TextsMessage> = { name: 'translator.texts', isContent: isTextsMessage };

export const tellPick = (content: PickMessage): ClientMessage => ({ name: 'translator.pick', content });

export const tellTextsAsk = (content: TextsAskMessage): ClientMessage => ({ name: 'translator.texts.ask', content });
