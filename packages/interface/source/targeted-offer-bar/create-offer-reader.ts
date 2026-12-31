import type { TargetedOffer } from '@volt/world';
import { type Accessor, createMemo } from 'solid-js';
import type { TargetedOfferControls } from '../targeted-offer-controls.ts';

const OFFER_TEXT_KEY = /^targeted\.offer\.[\w.]+$/;
const AMOUNT_LEFT = '%itemsleft%';
const NO_TEXTS: ReadonlyMap<string, string> = new Map();

export const createOfferReader = (
  { loadTexts }: TargetedOfferControls,
  readOffer: Accessor<TargetedOffer | undefined>,
): ((text: string) => string) => {
  const hasKeys = createMemo(() => {
    const offer = readOffer();
    return offer !== undefined && [offer.title, offer.text].some((text) => OFFER_TEXT_KEY.test(text));
  });
  const texts = createMemo(() => (hasKeys() ? loadTexts() : NO_TEXTS));
  return (text) => (texts().get(text) ?? text).replace(AMOUNT_LEFT, String(readOffer()?.mostPerPurchase ?? 0));
};
