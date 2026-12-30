import type { OwnMarketOffer } from '@volt/world';
import { createMemo, createSignal, onCleanup, onSettled, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { describeDuration } from '../describe-duration.ts';
import { followSource } from '../follow-source.ts';
import { FurnitureRow } from '../furniture-row/furniture-row.tsx';
import type { MarketplaceControls } from '../marketplace-controls.ts';
import { priceInCredits } from '../price-in-credits.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import styles from './marketplace.module.css';

const ROW_HEIGHT = 59;

interface OwnOffersPageProps {
  readonly controls: MarketplaceControls;
}

interface OwnOfferRowProps extends OwnOffersPageProps {
  readonly offer: OwnMarketOffer;
  readonly describe: FurnitureDescriber;
}

const describeStatus = ({ minutesLeft, status }: OwnMarketOffer): string => {
  if (status === 'sold') return 'Sold';
  return status === 'expired' ? 'Nobody bought it in time' : `Ends in ${describeDuration(minutesLeft)}`;
};

const OwnOfferRow = (props: OwnOfferRowProps) => {
  const description = createMemo(() => props.describe(props.offer.furniture));
  return (
    <FurnitureRow title={description().title} iconUrl={description().iconUrl} note={describeStatus(props.offer)}>
      <strong>
        <PriceTag price={priceInCredits(props.offer.price)} locateImage={props.controls.locateImage} />
      </strong>
      <Show when={props.offer.status !== 'sold'}>
        <PushButton
          label={`Take back ${description().title}`}
          onPress={() => props.controls.commands.cancel(props.offer.id)}
        >
          Take back
        </PushButton>
      </Show>
    </FurnitureRow>
  );
};

export const OwnOffersPage = (props: OwnOffersPageProps) => {
  const { commands, loadDescriber, locateImage, marketplace } = props.controls;
  const [notice, setNotice] = createSignal('');
  const describer = createMemo(() => loadDescriber());
  const offers = followSource(marketplace, ({ ownOffers }) => ownOffers);
  const proceeds = followSource(marketplace, (source) => source.proceeds);
  onSettled(commands.requestOwn);
  onCleanup(
    marketplace.subscribe((change) => {
      if (change.kind !== 'offerCancelled') return;
      setNotice(change.isAccepted ? 'The furniture is back in your inventory.' : 'You cannot take this offer back.');
    }),
  );
  return (
    <div class={styles['market']}>
      <div class={styles['purchase']}>
        <span class={styles['title']}>
          <Show when={proceeds() > 0} fallback="You have no credits to collect.">
            You earned <PriceTag price={priceInCredits(proceeds())} locateImage={locateImage} />
          </Show>
        </span>
        <PushButton isMainAction isDisabled={proceeds() === 0} onPress={commands.collectProceeds}>
          Collect
        </PushButton>
      </div>
      <output>{notice()}</output>
      <Show
        when={offers()?.length}
        fallback={<p class={styles['notice']}>{offers() ? 'You sell furniture from your inventory.' : 'Loading…'}</p>}
      >
        <div class={styles['ownOffers']}>
          <Well>
            <VirtualGrid entries={offers() ?? []} cellHeight={ROW_HEIGHT}>
              {(offer) => <OwnOfferRow offer={offer()} describe={describer()} controls={props.controls} />}
            </VirtualGrid>
          </Well>
        </div>
      </Show>
    </div>
  );
};
