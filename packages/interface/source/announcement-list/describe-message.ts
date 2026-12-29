import type { HotelMessage } from '@volt/world';
import { readPlainText } from '../read-plain-text.ts';
import type { AlertDescription } from './alert-card.tsx';

type MessageTexts = ReadonlyMap<string, string>;

const NOTICE_TOPICS = /^(?:wired\.error|content_moderation\.message_blocked|forums\.)/;

const fillPlaceholders = (text: string, texts: MessageTexts): string =>
  text.replaceAll(/\$\{([^}]+)\}/g, (placeholder, key: string) => texts.get(key) ?? placeholder);

export const isFadingMessage = ({ topic }: HotelMessage): boolean => NOTICE_TOPICS.test(topic);

export const describeMessage = (message: HotelMessage, texts: MessageTexts): AlertDescription => {
  const topic = `notification.${message.topic}`;
  const find = (part: 'message' | 'title', sent: string): string =>
    readPlainText(fillPlaceholders(texts.get(sent || `${topic}.${part}`) ?? sent, texts));
  const linkUrl = message.linkUrl || (texts.get(`${topic}.linkUrl`) ?? '');
  const linkTitle = message.linkTitle || (texts.get(`${topic}.linkTitle`) ?? 'Read more');
  return {
    title: find('title', message.title) || 'Message from the hotel',
    text: find('message', message.text) || message.topic,
    link: linkUrl === '' ? undefined : { url: linkUrl, title: linkTitle },
  };
};
