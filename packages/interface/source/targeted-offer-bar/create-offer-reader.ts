import type { TargetedOffer } from '@volt/world';
import { type Accessor, createMemo } from 'solid-js';
import type { TargetedOfferControls } from '../targeted-offer-controls.ts';

const OFFER_TEXT_KEY = /^targeted\.offer\.[\w.]+$/;
const AMOUNT_LEFT = '%itemsleft%';
const NO_TEXTS: ReadonlyMap<string, string> = new Map();

export const createOfferReader = (
  { loadTexts }: TargetedOfferControls,
  readOffer: Accessor<TargetedOffer>,
): ((text: string) => string) => {
  const hasKeys = createMemo(() => {
    const { title, text } = readOffer();
    return [title, text].some((shown) => OFFER_TEXT_KEY.test(shown));
  });
  const texts = createMemo(() => (hasKeys() ? loadTexts() : NO_TEXTS));
  return (text) => (texts().get(text) ?? text).replace(AMOUNT_LEFT, String(readOffer().mostPerPurchase));
};
