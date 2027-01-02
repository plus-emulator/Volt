import type { PluginApi, Speech } from '@volt/plugin-api';
import type { ChatKind, LineMessage } from './generated/messages.ts';
import { WaitingList } from './waiting-list.ts';

const VOLUMES: Readonly<Record<ChatKind, Speech['volume']>> = { Talk: 'talk', Shout: 'shout', Whisper: 'whisper' };

const isSameLine = ({ speaker, text, volume }: Speech, line: LineMessage): boolean =>
  speaker.kind === 'player' && speaker.accountId === line.sender && text === line.text && volume === VOLUMES[line.kind];

export interface ChatTranslations {
  readonly turn: (isOn: boolean) => void;
  readonly clear: () => void;
  readonly add: (line: LineMessage) => void;
}

export const createChatTranslations = (hotel: PluginApi): ChatTranslations => {
  const speeches = new WaitingList<Speech>(hotel.wait);
  const lines = new WaitingList<LineMessage>(hotel.wait);
  let isTranslating = false;
  const clear = (): void => {
    speeches.clear();
    lines.clear();
  };
  const show = ({ id }: Speech, { translation }: LineMessage): void => {
    if (translation) hotel.rewordSpeech(id, translation);
  };
  hotel.watchSpeech((speech) => {
    if (!isTranslating) return;
    const line = lines.takeOldest((waiting) => isSameLine(speech, waiting));
    if (line) show(speech, line);
    else speeches.add(speech);
  });
  return {
    clear,
    turn: (isOn) => {
      isTranslating = isOn;
      if (!isOn) clear();
    },
    add: (line) => {
      if (!isTranslating || line.room !== hotel.state.visit().roomId) return;
      const isWanted = (waiting: Speech): boolean => isSameLine(waiting, line);
      const speech = line.translation ? speeches.takeOldest(isWanted) : speeches.takeNewest(isWanted);
      if (speech) show(speech, line);
      else lines.add(line);
    },
  };
};
