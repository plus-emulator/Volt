import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { PriceBox } from '../price-box/price-box.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { GroupChoice } from './choose-group.ts';
import styles from './forum-page.module.css';
import { GroupField } from './group-field.tsx';
import { PageText } from '../page-text/page-text.tsx';
import { PurchaseBar } from './purchase-bar.tsx';
import { useOfferPainter } from '../purchase/purchase-question.tsx';

interface ForumPageProps {
  readonly page: CataloguePage;
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'building' | 'catalogue' | 'club' | 'contents' | 'links' | 'locateImage' | 'purse'
  >;
  readonly groupChoice: GroupChoice;
}

const ForumPicture = (props: Pick<ForumPageProps, 'controls'> & { readonly offer: CatalogueOffer }) => {
  const offer = createMemo(() => props.offer);
  const paintOffer = useOfferPainter(props.controls.building.loadFurniturePainter);
  const image = createMemo(() => paintOffer(offer())?.());
  return (
    <div class={styles['picture']}>
      <Loading>
        <PaintedImage image={image()} />
      </Loading>
    </div>
  );
};

export const ForumPage = (props: ForumPageProps) => {
  const readText = useWindowTexts();
  const offer = createMemo(() => props.page.offers[0]);
  return (
    <div class={styles['forum']}>
      <p class={styles['description']}>
        <PageText markup={props.page.texts[1]} links={props.controls.links} />
      </p>
      <Show when={offer()}>
        {(shown) => (
          <>
            <ForumPicture offer={shown()} controls={props.controls} />
            <div class={styles['price']}>
              <PriceBox price={shown()} locateImage={props.controls.locateImage} />
            </div>
            <div class={styles['group']}>
              <GroupField choice={props.groupChoice} links={props.controls.links} />
            </div>
            <Show when={props.groupChoice.group()}>
              {(group) => (
                <span class={styles['badge']}>
                  <GroupBadgeImage code={group().badge} />
                </span>
              )}
            </Show>
            <Show when={props.groupChoice.group()?.hasForum}>
              <p class={styles['warning']}>{readText('catalog.alert.group_has_forum')}</p>
            </Show>
            <Show when={props.groupChoice.group()}>
              <PurchaseBar
                page={props.page}
                offer={shown()}
                controls={props.controls}
                groupChoice={props.groupChoice}
              />
            </Show>
          </>
        )}
      </Show>
    </div>
  );
};
