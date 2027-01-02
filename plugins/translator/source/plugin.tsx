import type { Plugin } from '@volt/plugin-api';
import { createEffect } from 'solid-js';
import { createChatTranslations } from './chat-translations.ts';
import { createChoice } from './create-choice.ts';
import { createTextTranslations } from './create-text-translations.ts';
import { createWords } from './create-words.ts';
import { lineMessage, type StateMessage, stateMessage, textsMessage } from './generated/messages.ts';
import { nameLanguage } from './languages.ts';
import { isAnswer, isLine, readState } from './read-messages.ts';
import { TranslatorSettings } from './translator-settings/translator-settings.tsx';

const SETTINGS_LINK = 'settings';

export const plugin: Plugin = {
  activate: (hotel) => {
    const { say, speak } = createWords(hotel);
    const choice = createChoice(hotel);
    const chat = createChatTranslations(hotel);
    const texts = createTextTranslations(hotel);
    let announcedLanguage: string | undefined;

    const announce = ({ language }: StateMessage): void => {
      if (language !== announcedLanguage) return;
      announcedLanguage = undefined;
      const values = { language: nameLanguage(language, language), settings: say('settings'), title: say('title') };
      hotel.notices.show(say('started', values), undefined, () => hotel.links.open(SETTINGS_LINK));
    };
    const follow = async (state: StateMessage): Promise<void> => {
      choice.follow(state);
      chat.turn(state.chat && (state.mode === 'Chat' || state.mode === 'Both'));
      texts.follow(state);
      if (state.mode === 'Off') return;
      announcedLanguage = choice.pickFirst(state) ?? announcedLanguage;
      await speak(state.language);
      announce(state);
    };

    createEffect(() => `${hotel.state.visit().roomId} ${hotel.state.visit().phase}`, chat.clear);
    hotel.messages.listen(stateMessage, (message) => {
      const state = readState(message);
      if (state) void follow(state);
    });
    hotel.messages.listen(lineMessage, (line) => {
      if (isLine(line)) chat.add(line);
    });
    hotel.messages.listen(textsMessage, (answer) => {
      if (isAnswer(answer)) texts.answer(answer);
    });
    hotel.addPart('settings', { id: 'translator', component: () => <TranslatorSettings choice={choice} say={say} /> });
  },
};
