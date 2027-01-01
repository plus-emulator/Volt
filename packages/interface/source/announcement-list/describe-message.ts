import type { HotelMessage } from '@volt/world';
import type { AnnouncementControls } from '../announcement-controls.ts';
import { readPlainText } from '../read-plain-text.ts';
import type { Wording } from '../window-texts.tsx';
import type { AlertDescription } from './alert-card.tsx';

const CRITICAL_STYLE = 'critical';
const TOPIC_IMAGES: ReadonlyMap<string, string> = new Map([
  ['content_moderation.message_blocked', '${image.library.url}album1584/NO2.png'],
]);

type MessageTexts = ReadonlyMap<string, string>;

const fillPlaceholders = (text: string, texts: MessageTexts): string =>
  text.replaceAll(/\$\{([^{}]+)\}/g, (placeholder, key: string) => texts.get(key) ?? placeholder);

const describeHeading = (
  { isFromModerator }: HotelMessage,
  title: string,
): Pick<AlertDescription, 'summary' | 'title'> =>
  isFromModerator
    ? { title: '', summary: { key: 'mod.alert.title' } }
    : { title: title || { key: 'notifications.broadcast.title' } };

const nameLink = ({ isFromModerator, linkTitle }: HotelMessage, usualTitle: string): Wording =>
  isFromModerator ? { key: 'mod.alert.link' } : linkTitle || usualTitle;

export const describeMessage = async (
  message: HotelMessage,
  { loadMessageTexts, locateMessageImage }: AnnouncementControls,
): Promise<AlertDescription> => {
  const texts = await loadMessageTexts();
  const topic = `notification.${message.topic}`;
  const image = TOPIC_IMAGES.get(message.topic) ?? message.image;
  const find = (part: 'message' | 'title', sent: string): string =>
    readPlainText(fillPlaceholders(texts.get(sent || `${topic}.${part}`) ?? sent, texts));
  const linkUrl = message.linkUrl || (texts.get(`${topic}.linkUrl`) ?? '');
  const linkTitle = nameLink(message, texts.get(`${topic}.linkTitle`) ?? linkUrl);
  return {
    look: 'staff',
    ...describeHeading(message, find('title', message.title)),
    text: find('message', message.text) || message.topic,
    link: linkUrl === '' ? undefined : { url: linkUrl, title: linkTitle },
    imageUrl: locateMessageImage({ topic: message.topic, ...(image && { image }) }),
    isCritical: message.alertStyle === CRITICAL_STYLE,
  };
};
