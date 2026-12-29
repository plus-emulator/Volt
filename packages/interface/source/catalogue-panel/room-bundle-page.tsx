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
      <div class={styles['picture']}>
        <span class={styles['price']}>
          <img src={describer()(props.offer).iconUrl} alt="" />
          <strong>
            <PriceTag price={props.offer} locateImage={props.controls.locateImage} />
          </strong>
        </span>
        <Show when={props.page.images[1]}>
          {(image) => <img src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />}
        </Show>
      </div>
      <div class={styles['included']}>
        <strong class={styles['heading']}>
          <LinkedText markup={props.page.texts[2] || "What's included:"} links={props.controls.links} />
        </strong>
        <Well>
          <OfferContents offer={props.offer} describe={describer()} />
        </Well>
      </div>
      <OfferFooter page={props.page} offer={props.offer} controls={props.controls} groupChoice={undefined} />
    </div>
  );
};
