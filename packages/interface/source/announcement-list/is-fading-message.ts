import type { HotelMessage } from '@volt/world';

const NOTICE_TOPICS = /^(?:wired\.error|content_moderation\.message_blocked|forums\.)/;

export const isFadingMessage = ({ isFading, topic }: HotelMessage): boolean =>
  isFading === true || NOTICE_TOPICS.test(topic);
