import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { LinkedText } from '../linked-text/linked-text.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { Well } from '../well/well.tsx';
import styles from './room-bundle-page.module.css';
import { OfferContents } from './offer-contents.tsx';
import { OfferFooter } from './offer-footer.tsx';

export const ROOM_BUNDLE_LAYOUT = 'single_bundle';

interface RoomBundlePageProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: CatalogueControls;
}

export const RoomBundlePage = (props: RoomBundlePageProps) => {
  const describer = createMemo(() => props.controls.loadOfferDescriber());
  return (
    <div class={styles['roomBundle']}>
      <p class={styles['description']}>
        <LinkedText markup={props.page.texts[1] ?? ''} links={props.controls.links} />
      </p>
      <Show when={props.page.images[1]}>
        {(image) => (
          <img class={styles['teaser']} src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />
        )}
      </Show>
      <strong class={styles['price']}>
        <PriceTag price={props.offer} locateImage={props.controls.locateImage} />
      </strong>
      <strong class={styles['heading']}>
        <LinkedText markup={props.page.texts[2] || "What's included:"} links={props.controls.links} />
      </strong>
      <div class={styles['included']}>
        <Well>
          <OfferContents offer={props.offer} describe={describer()} />
        </Well>
      </div>
      <p class={styles['note']}>
        <LinkedText markup={props.page.texts[3] ?? ''} links={props.controls.links} />
      </p>
      <OfferFooter page={props.page} offer={props.offer} controls={props.controls} groupChoice={undefined} />
    </div>
  );
};
