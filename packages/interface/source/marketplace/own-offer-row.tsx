import type { OwnMarketOffer } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { FurnitureDescriber, FurnitureDescriptionFinder } from '../building-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { SECONDS_PER_MINUTE, splitSeconds } from '../write-duration.ts';
import { OfferImage } from './offer-image.tsx';
import rowStyles from './offer-row.module.css';
import styles from './own-offers.module.css';

const describeTimeLeft = (readText: TextReader, minutesLeft: number): string => {
  const [hours, minutes] = splitSeconds(Math.max(1, minutesLeft) * SECONDS_PER_MINUTE);
  const rest = readText('friendlytime.minutes', { amount: minutes });
  const time = hours > 0 ? `${readText('friendlytime.hours', { amount: hours })} ${rest}` : rest;
  return readText('catalog.marketplace.offer.time_left', { time });
};

const describeEnd = (readText: TextReader, { endedAt, status }: OwnMarketOffer): string => {
  const isSold = status === 'sold';
  if (endedAt === 0) return readText(isSold ? 'catalog.marketplace.offer.sold' : 'catalog.marketplace.offer.expired');
  return readText(isSold ? 'catalog.marketplace.offer.sold_at' : 'catalog.marketplace.offer.expired_at', {
    timestamp: new Date(endedAt).toLocaleString(),
  });
};

interface OwnOfferRowProps {
  readonly offer: OwnMarketOffer;
  readonly describe: FurnitureDescriber;
  readonly findText: FurnitureDescriptionFinder;
  readonly isPending: boolean;
  readonly onTakeBack: (offerId: number) => void;
}

export const OwnOfferRow = (props: OwnOfferRowProps) => {
  const readText = useWindowTexts();
  const description = createMemo(() => props.describe(props.offer.furniture));
  return (
    <article class={[rowStyles['row'], styles['row']]} data-status={props.offer.status}>
      <span class={rowStyles['image']}>
        <OfferImage furniture={props.offer.furniture} iconUrl={description().iconUrl} />
      </span>
      <strong class={[rowStyles['name'], styles['line']]}>{description().title}</strong>
      <span class={[rowStyles['text'], styles['line']]}>{props.findText(props.offer.furniture)}</span>
      <Show when={props.offer.status !== 'expired'}>
        <span class={[rowStyles['price'], styles['line']]}>
          {readText('catalog.marketplace.offer.price_own_item', { price: props.offer.price })}
        </span>
      </Show>
      <span class={[rowStyles['last'], styles['line']]}>
        {props.offer.status === 'open'
          ? describeTimeLeft(readText, props.offer.minutesLeft)
          : describeEnd(readText, props.offer)}
      </span>
      <Show when={props.offer.status !== 'sold'}>
        <span class={styles['take']}>
          <PushButton
            label={`${readText('catalog.marketplace.offer.pick')} ${description().title}`}
            isDisabled={props.isPending}
            onPress={() => props.onTakeBack(props.offer.id)}
          >
            {readText('catalog.marketplace.offer.pick')}
          </PushButton>
        </span>
      </Show>
    </article>
  );
};
