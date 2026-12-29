import type { Speech } from '@volt/world';

interface ChatLine {
  readonly text: string;
  readonly volume: Speech['volume'];
}

const SHOUT_COMMAND = ':shout';
export const WHISPER_COMMAND = ':whisper';

export const readChatLine = (line: string, isShouted: boolean): ChatLine => {
  const [command = '', listenerName, ...words] = line.split(' ');
  if (command === WHISPER_COMMAND) {
    return { text: words.length > 0 ? `${listenerName} ${words.join(' ')}` : '', volume: 'whisper' };
  }
  if (command === SHOUT_COMMAND) return { text: line.slice(SHOUT_COMMAND.length + 1), volume: 'shout' };
  return { text: line, volume: isShouted ? 'shout' : 'talk' };
};
