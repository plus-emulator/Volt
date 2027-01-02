import { fillText } from './fill-text.ts';

type TextValues = Readonly<Record<string, string | number>>;

export interface CampaignTexts {
  readonly read: (key: string, values?: TextValues) => string;
  readonly readFor: (key: string, code: string, values?: TextValues) => string;
  readonly readOwn: (keyOrText: string, values?: TextValues) => string;
}

const fill = (text: string | undefined, values: TextValues = {}): string => fillText(text ?? '', values);

export const createCampaignTexts = (texts: ReadonlyMap<string, string>): CampaignTexts => ({
  read: (key, values) => fill(texts.get(key), values),
  readFor: (key, code, values) => fill(texts.get(`${key}.${code}`) ?? texts.get(key), values),
  readOwn: (keyOrText, values) => fill(texts.get(keyOrText) ?? keyOrText, values),
});
