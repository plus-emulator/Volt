import type { HotelMessage } from '@volt/world';
import { isWebAddress } from './web-address.ts';

const HOTEL_IMAGE = /^\$\{image\.library\.url\}/;

export const locateMessageImage = (
  { image, topic }: Pick<HotelMessage, 'image' | 'topic'>,
  imageUrl: string,
): string | undefined => {
  if (topic === '') return undefined;
  const address = image
    ? image.replace(HOTEL_IMAGE, () => `${imageUrl}/`)
    : `${imageUrl}/notifications/${encodeURIComponent(topic.replaceAll('.', '_'))}.png`;
  return isWebAddress(address) ? new URL(address, location.href).href : undefined;
};
