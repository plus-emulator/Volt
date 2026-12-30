import type { HotelMessage } from '@volt/world';

const HOTEL_IMAGE = /^\$\{image\.library\.url\}/;
const WEB_PROTOCOLS = new Set(['http:', 'https:']);

export const locateMessageImage = (
  { image, topic }: Pick<HotelMessage, 'image' | 'topic'>,
  imageUrl: string,
): string | undefined => {
  if (topic === '') return undefined;
  const address = image
    ? image.replace(HOTEL_IMAGE, () => `${imageUrl}/`)
    : `${imageUrl}/notifications/${encodeURIComponent(topic.replaceAll('.', '_'))}.png`;
  const url = URL.parse(address, location.href);
  return url && WEB_PROTOCOLS.has(url.protocol) ? url.href : undefined;
};
