import type { LineMessage, StateMessage, TextsMessage } from './generated/messages.ts';

const LANGUAGE_CODE = /^[a-z]{2,3}(?:-[a-z\d]{2,8}){0,2}$/i;
const TEXT_HASH = /^[\da-f]{16}$/;
const LONGEST_LINE = 1000;

const isId = (value: number): boolean => Number.isSafeInteger(value) && value > 0;

export const readState = (message: StateMessage): StateMessage | undefined => {
  const languages = [...new Set(message.languages)];
  const keepOffered = (code: string): string => (languages.includes(code) ? code : '');
  const language = keepOffered(message.language);
  if (!languages.every((code) => LANGUAGE_CODE.test(code)) || (message.mode !== 'Off' && !language)) return undefined;
  return {
    ...message,
    languages,
    language,
    hotelLanguage: keepOffered(message.hotelLanguage),
    textsPerMinute: isId(message.textsPerMinute) ? message.textsPerMinute : 0,
  };
};

export const isLine = ({ room, sender, text, translation }: LineMessage): boolean =>
  isId(sender) && isId(room) && text !== '' && Math.max(text.length, translation.length) <= LONGEST_LINE;

export const isAnswer = ({ texts }: TextsMessage): boolean => texts.every(({ hash }) => TEXT_HASH.test(hash));
