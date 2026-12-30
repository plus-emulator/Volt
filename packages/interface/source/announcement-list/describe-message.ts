import type { HotelMessage } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { readPlainText } from '../read-plain-text.ts';
import type { AlertDescription } from './alert-card.tsx';

const CRITICAL_STYLE = 'critical';

type MessageTexts = ReadonlyMap<string, string>;

const fillPlaceholders = (text: string, texts: MessageTexts): string =>
  text.replaceAll(/\$\{([^{}]+)\}/g, (placeholder, key: string) => texts.get(key) ?? placeholder);

export const describeMessage = async (
  message: HotelMessage,
  { loadMessageTexts, locateMessageImage }: AnnouncementControls,
): Promise<AlertDescription> => {
  const texts = await loadMessageTexts();
  const topic = `notification.${message.topic}`;
  const find = (part: 'message' | 'title', sent: string): string =>
    readPlainText(fillPlaceholders(texts.get(sent || `${topic}.${part}`) ?? sent, texts));
  const linkUrl = message.linkUrl || (texts.get(`${topic}.linkUrl`) ?? '');
  const linkTitle = message.linkTitle || (texts.get(`${topic}.linkTitle`) ?? 'Read more');
  return {
    title: find('title', message.title) || 'Message from the hotel',
    text: find('message', message.text) || message.topic,
    link: linkUrl === '' ? undefined : { url: linkUrl, title: linkTitle },
    imageUrl: locateMessageImage(message),
    isCritical: message.alertStyle === CRITICAL_STYLE,
  };
};
