import type { HotelMessage } from '@volt/world';

type MessageTexts = ReadonlyMap<string, string>;

const NOTICE_TOPICS = /^(?:wired\.error|content_moderation\.message_blocked|forums\.)/;

const readPlainText = (text: string): string =>
  text.replaceAll(/<br\s*\/?>|\\r|\r\n?/g, '\n').replaceAll(/<\/?[a-z][^>]*>/gi, '');

const fillPlaceholders = (text: string, texts: MessageTexts): string =>
  text.replaceAll(/\$\{([^}]+)\}/g, (placeholder, key: string) => texts.get(key) ?? placeholder);

export const isFadingMessage = ({ topic }: HotelMessage): boolean => NOTICE_TOPICS.test(topic);

export const describeMessage = (
  message: HotelMessage,
  texts: MessageTexts,
): { readonly title: string; readonly text: string } => {
  const topic = `notification.${message.topic}`;
  const find = (part: 'message' | 'title', sent: string): string =>
    readPlainText(fillPlaceholders(texts.get(sent || `${topic}.${part}`) ?? sent, texts));
  return {
    title: find('title', message.title) || 'Message from the hotel',
    text: find('message', message.text) || message.topic,
  };
};
