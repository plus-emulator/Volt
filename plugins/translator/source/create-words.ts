import { isDictionaryOf, isText, type PluginApi } from '@volt/plugin-api';
import { createSignal } from 'solid-js';

type Words = Readonly<Record<string, string>>;

const OWN_LANGUAGES = new Set(['da', 'de', 'es', 'fi', 'fr', 'it', 'nl', 'pt', 'tr']);
const PLACE = /%(\w+)%/g;
const NO_WORDS: Words = {};
const isWords = isDictionaryOf(isText);

const loadWords = async (url: string): Promise<Words> => {
  try {
    const words: unknown = await (await fetch(url)).json();
    return isWords(words) ? words : NO_WORDS;
  } catch {
    return NO_WORDS;
  }
};

export interface PluginWords {
  readonly say: PluginApi['text'];
  readonly speak: (language: string) => Promise<void>;
}

export const createWords = ({ locateFile, text }: PluginApi): PluginWords => {
  const [words, setWords] = createSignal(NO_WORDS);
  let wantedLanguage = '';
  return {
    say: (key, values = {}) =>
      words()[key]?.replaceAll(PLACE, (place, name: string) => String(values[name] ?? place)) ?? text(key, values),
    speak: async (code) => {
      const [language = ''] = code.split('-');
      if (language === wantedLanguage) return;
      wantedLanguage = language;
      const loaded = OWN_LANGUAGES.has(language) ? await loadWords(locateFile(`texts/${language}.json`)) : NO_WORDS;
      if (language === wantedLanguage) setWords(loaded);
    },
  };
};
