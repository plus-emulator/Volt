import type { CataloguePage } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { GroupChoice } from './choose-group.ts';
import styles from './forum-page.module.css';
import { GroupField } from './group-field.tsx';
import { PageText } from './page-text.tsx';
import { PurchaseBar } from './purchase-bar.tsx';
import { useOfferPainter } from './purchase-question.tsx';

interface ForumPageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
  readonly groupChoice: GroupChoice;
}

export const ForumPage = (props: ForumPageProps) => {
  const readText = useWindowTexts();
  const offer = createMemo(() => props.page.offers[0]);
  const paintOffer = useOfferPainter(props.controls.loadFurniturePainter);
  const image = createMemo(() => {
    const shown = offer();
    return shown && paintOffer(shown)?.();
  });
  return (
    <div class={styles['forum']}>
      <p class={styles['description']}>
        <PageText markup={props.page.texts[1]} links={props.controls.links} />
      </p>
      <div class={styles['picture']}>
        <Loading>
          <PaintedImage image={image()} />
        </Loading>
      </div>
      <Show when={offer()}>
        {(shown) => (
          <>
            <strong class={styles['price']}>
              <PriceTag price={shown()} locateImage={props.controls.locateImage} />
            </strong>
            <Show when={props.groupChoice.group()?.hasForum}>
              <p class={styles['warning']}>{readText('catalog.alert.group_has_forum')}</p>
            </Show>
            <GroupField choice={props.groupChoice} links={props.controls.links} />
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
