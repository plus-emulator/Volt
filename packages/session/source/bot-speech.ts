import type { BotSpeech } from '@volt/world';

const SEPARATOR = ';#;';
const LINE_BREAK = /[\r\n]+/;

const isOn = (text: string): boolean => text.toLowerCase() === 'true';

export const readBotSpeech = (botId: number, value: string): BotSpeech => {
  const [lines = '', automatic = '', seconds = '', mixed = ''] = value.split(SEPARATOR);
  return {
    botId,
    lines: lines.split(LINE_BREAK).filter(Boolean),
    isAutomatic: isOn(automatic),
    isMixed: isOn(mixed),
    secondsBetweenLines: Number(seconds),
  };
};

export const writeBotSpeech = ({ isAutomatic, isMixed, lines, secondsBetweenLines }: BotSpeech): string =>
  [lines.join('\n').replaceAll(SEPARATOR, ' '), isAutomatic, secondsBetweenLines, isMixed].join(SEPARATOR);
