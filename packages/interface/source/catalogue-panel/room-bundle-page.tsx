import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { PageText } from '../page-text/page-text.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PriceBox } from '../price-box/price-box.tsx';
import { Well } from '../well/well.tsx';
import styles from './room-bundle-page.module.css';
import { OfferContents } from './offer-contents.tsx';
import { OfferFooter } from './offer-footer.tsx';

export const ROOM_BUNDLE_LAYOUT = 'single_bundle';

interface RoomBundlePageProps {
  readonly page: CataloguePage;
  readonly offer: CatalogueOffer;
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'building' | 'catalogue' | 'club' | 'contents' | 'links' | 'locateImage' | 'purse' | 'room'
  >;
}

export const RoomBundlePage = (props: RoomBundlePageProps) => {
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
  return (
    <div class={styles['roomBundle']}>
      <p class={styles['description']}>
        <PageText markup={props.page.texts[1]} links={props.controls.links} />
      </p>
      <Show when={props.page.images[1]}>
        {(image) => (
          <img class={styles['teaser']} src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />
        )}
      </Show>
      <Show when={describer()(props.offer).badgeUrl}>
        {(badgeUrl) => <img class={styles['badge']} src={badgeUrl()} alt="" />}
      </Show>
      <div class={styles['price']}>
        <PriceBox price={props.offer} locateImage={props.controls.locateImage} />
      </div>
      <strong class={styles['heading']}>
        <PageText markup={props.page.texts[2]} links={props.controls.links} />
      </strong>
      <div class={styles['included']}>
        <Well>
          <OfferContents offer={props.offer} describe={describer()} />
        </Well>
      </div>
      <p class={styles['note']}>
        <Show when={props.page.images[2]}>
          {(image) => <img src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />}
        </Show>
        <PageText markup={props.page.texts[3]} links={props.controls.links} />
      </p>
      <OfferFooter page={props.page} offer={props.offer} controls={props.controls} groupChoice={undefined} />
    </div>
  );
};
