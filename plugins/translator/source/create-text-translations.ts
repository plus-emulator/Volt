import type { PluginApi } from '@volt/plugin-api';
import { AskPace } from './ask-pace.ts';
import type { StateMessage, TextsMessage } from './generated/messages.ts';
import { TextCache } from './text-cache.ts';
import { TextSession } from './text-session.ts';

export interface TextTranslations {
  readonly follow: (state: StateMessage) => void;
  readonly answer: (texts: TextsMessage) => void;
}

const isTranslatingTexts = ({ hotelLanguage, language, mode }: StateMessage): boolean =>
  (mode === 'Ui' || mode === 'Both') && hotelLanguage !== '' && hotelLanguage !== language;

export const createTextTranslations = (hotel: PluginApi): TextTranslations => {
  const cache = new TextCache(hotel);
  const askedHashes = new Set<string>();
  let session: TextSession | undefined;
  const pace = new AskPace(hotel.wait, () => session?.ask());
  return {
    follow: (state) => {
      const { hotelLanguage, language, textsPerMinute } = state;
      const isOffered = isTranslatingTexts(state);
      pace.limit(textsPerMinute);
      if (isOffered && session?.isFor(hotelLanguage, language)) {
        session.ask();
        return;
      }
      session?.stop();
      session = isOffered ? new TextSession({ hotel, cache, pace, askedHashes, hotelLanguage, language }) : undefined;
    },
    answer: (texts) => session?.answer(texts),
  };
};
