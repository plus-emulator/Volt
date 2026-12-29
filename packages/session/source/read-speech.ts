import { BUBBLE_WIDTHS, type Speech } from '@volt/world';
import type { PacketByKind } from './packet-appliers.ts';

export const readSpeech = (
  {
    bubbleWidth,
    gesture,
    isNameHidden,
    speechColor,
    style,
    text,
  }: PacketByKind['avatarSpoke' | 'avatarShouted' | 'avatarWhispered'],
  volume: Speech['volume'],
): Omit<Speech, 'speaker'> => ({
  text,
  volume,
  gesture,
  bubbleStyle: style,
  bubbleWidth: BUBBLE_WIDTHS[bubbleWidth],
  isNameHidden,
  audienceNumber: speechColor,
});
