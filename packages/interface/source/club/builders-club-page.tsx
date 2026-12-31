import type { CataloguePage } from '@volt/world';
import { For, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { PurchaseQuestion } from '../catalogue-panel/purchase-question.tsx';
import { followSource } from '../follow-source.ts';
import { PageText } from '../catalogue-panel/page-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-page.module.css';
import { ClubOfferCard } from './club-offers.tsx';

interface BuildersClubPageProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

const DURATION = /(\d+)_(days|months)$/;
const FURNITURE_COUNT = /(\d+)furnis$/;
const BUILDERS_ICON = 'catalogue/icon_193.png';

const nameOffer = (productCode: string): string => {
  const [, length, unit] = DURATION.exec(productCode) ?? [];
  if (length) return `${length} ${unit} of Builders Club`;
  const [, furnitureCount] = FURNITURE_COUNT.exec(productCode) ?? [];
  return furnitureCount ? `${furnitureCount} more pieces` : productCode;
};

export const BuildersClubPage = (props: BuildersClubPageProps) => {
  const readText = useWindowTexts();
  const isMember = followSource(props.controls.club.warehouse, (source) => source.isMember);
  const isLocked = () => props.page.layout === 'builders_club_addons' && !isMember();
  return (
    <div class={styles['builders']}>
      <div class={styles['description']}>
        <PageText markup={props.page.texts[0]} links={props.controls.links} />
      </div>
      <ul class={styles['cards']}>
        <For each={props.page.offers}>
          {(offer) => (
            <li>
              <ClubOfferCard
                page={props.page}
                offer={offer}
                title={nameOffer(offer.productCode)}
                controls={props.controls}
                isDisabled={isLocked()}
                question={(purchase, onConfirm) => (
                  <PurchaseQuestion
                    purchase={purchase}
                    summary={{
                      title: nameOffer(offer.productCode),
                      iconUrl: props.controls.locateImage(BUILDERS_ICON),
                      price: offer,
                    }}
                    locateImage={props.controls.locateImage}
                    onConfirm={onConfirm}
                  />
                )}
              >
                <img src={props.controls.locateImage(BUILDERS_ICON)} alt="" />
              </ClubOfferCard>
            </li>
          )}
        </For>
      </ul>
      <Show when={isLocked()}>
        <strong class={styles['locked']}>{readText('builder.addon_page.warning.trial')}</strong>
      </Show>
      <img class={styles['crane']} src={props.controls.locateImage('catalogue/bc_top.png')} alt="" />
      <img class={styles['crate']} src={props.controls.locateImage('catalogue/bc_bottom.png')} alt="" />
    </div>
  );
};
