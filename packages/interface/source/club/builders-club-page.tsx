import type { CatalogueOffer, CataloguePage } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { PurchaseQuestion } from '../purchase/purchase-question.tsx';
import { followSource } from '../follow-source.ts';
import { PageText } from '../page-text/page-text.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-page.module.css';
import { ClubOfferCard } from './club-offers.tsx';
import { ClubPrice } from './club-price.tsx';

interface BuildersClubPageProps {
  readonly page: CataloguePage;
  readonly controls: Pick<HotelControls, 'announcements' | 'catalogue' | 'club' | 'links' | 'locateImage' | 'purse'>;
}

const BUILDERS_ICON = 'catalogue/icon_193.png';

const hasUpgrades = (page: CataloguePage): boolean => page.layout === 'builders_club_addons';

interface BuildersOfferCardProps extends BuildersClubPageProps {
  readonly offer: CatalogueOffer;
  readonly title: string;
  readonly isLocked: boolean;
}

const BuildersOfferCard = (props: BuildersOfferCardProps) => {
  const iconUrl = () => props.controls.locateImage(BUILDERS_ICON);
  return (
    <ClubOfferCard
      page={props.page}
      offer={props.offer}
      title={props.title}
      price={
        <Show
          when={hasUpgrades(props.page)}
          fallback={<ClubPrice price={props.offer} locateImage={props.controls.locateImage} />}
        >
          <span class={styles['coins']}>
            <PriceTag price={props.offer} locateImage={props.controls.locateImage} />
          </span>
        </Show>
      }
      buyTextKey="buy"
      controls={props.controls}
      isDisabled={props.isLocked}
      question={(purchase, onConfirm) => (
        <PurchaseQuestion
          purchase={purchase}
          summary={{ title: props.title, iconUrl: iconUrl(), price: props.offer }}
          locateImage={props.controls.locateImage}
          onConfirm={onConfirm}
        />
      )}
    >
      <img src={iconUrl()} alt="" />
    </ClubOfferCard>
  );
};

export const BuildersClubPage = (props: BuildersClubPageProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
  const isMember = followSource(props.controls.club.warehouse, (source) => source.isMember);
  const isLocked = () => hasUpgrades(props.page) && !isMember();
  loadPanelArt('shop');
  return (
    <div class={styles['builders']}>
      <div class={styles['description']}>
        <PageText markup={props.page.texts[0]} links={props.controls.links} />
      </div>
      <ul class={styles['cards']}>
        <For each={props.page.offers}>
          {(offer) => (
            <li>
              <BuildersOfferCard
                page={props.page}
                offer={offer}
                title={describer()(offer).title}
                isLocked={isLocked()}
                controls={props.controls}
              />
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
