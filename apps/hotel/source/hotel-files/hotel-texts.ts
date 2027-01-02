import { ReplacedTexts, type TextReplacer } from '@volt/interface';
import { keepText } from './keep-loaded.ts';
import { readMessageTexts } from './message-texts.ts';

type TextLoader = () => Promise<ReplacedTexts>;

export interface HotelTexts {
  readonly replacer: TextReplacer;
  readonly loadFirstRoomTexts: () => Promise<ReplacedTexts | undefined>;
  readonly loadCampaignTexts: TextLoader;
  readonly loadCarriedItemTitles: TextLoader;
  readonly loadEffectTitles: TextLoader;
  readonly loadHabbiconTitles: TextLoader;
  readonly loadMessageTexts: TextLoader;
  readonly loadNewcomerTexts: TextLoader;
  readonly loadQuizTexts: TextLoader;
  readonly loadTargetedOfferTexts: TextLoader;
  readonly loadTopicTexts: TextLoader;
  readonly loadWindowTexts: TextLoader;
  readonly loadWiredTexts: TextLoader;
}

export const createHotelTexts = (packedUrl: string, replacer: TextReplacer): HotelTexts => {
  const readTexts = (text: string): ReplacedTexts => new ReplacedTexts(readMessageTexts(text), replacer);
  const keepTexts = (fileName: string): TextLoader => keepText(`${packedUrl}/${fileName}.txt`, readTexts);
  return {
    replacer,
    loadFirstRoomTexts: keepText(`${packedUrl}/first-room-texts.txt`, (text) => (text ? readTexts(text) : undefined)),
    loadCampaignTexts: keepTexts('campaign-texts'),
    loadCarriedItemTitles: keepTexts('carried-item-titles'),
    loadEffectTitles: keepTexts('effect-titles'),
    loadHabbiconTitles: keepTexts('habbicon-titles'),
    loadMessageTexts: keepTexts('message-texts'),
    loadNewcomerTexts: keepTexts('newcomer-texts'),
    loadQuizTexts: keepTexts('quiz-texts'),
    loadTargetedOfferTexts: keepTexts('targeted-offer-texts'),
    loadTopicTexts: keepTexts('report-topics'),
    loadWindowTexts: keepTexts('window-texts'),
    loadWiredTexts: keepTexts('wired-texts'),
  };
};
