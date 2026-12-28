import type { Speech } from '@volt/world';

interface ChatLine {
  readonly text: string;
  readonly volume: Speech['volume'];
}

const SHOUT_COMMAND = ':shout ';
const WHISPER_COMMAND = ':whisper ';

export const readChatLine = (line: string, isShouted: boolean): ChatLine => {
  if (line.startsWith(WHISPER_COMMAND)) return { text: line.slice(WHISPER_COMMAND.length), volume: 'whisper' };
  if (line.startsWith(SHOUT_COMMAND)) return { text: line.slice(SHOUT_COMMAND.length), volume: 'shout' };
  return { text: line, volume: isShouted ? 'shout' : 'talk' };
};
