import { keepText } from './keep-loaded.ts';
import { readMessageTexts } from './message-texts.ts';

type TextLoader = () => Promise<ReadonlyMap<string, string>>;

export interface HotelTexts {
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

export const createHotelTexts = (packedUrl: string): HotelTexts => {
  const keepTexts = (fileName: string): TextLoader => keepText(`${packedUrl}/${fileName}.txt`, readMessageTexts);
  return {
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
