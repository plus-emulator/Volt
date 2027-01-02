import type { CataloguePage } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { PurchaseQuestion } from '../purchase/purchase-question.tsx';
import { followSource } from '../follow-source.ts';
import { PageText } from '../page-text/page-text.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-page.module.css';
import { ClubOfferCard } from './club-offers.tsx';

interface BuildersClubPageProps {
  readonly page: CataloguePage;
  readonly controls: Pick<HotelControls, 'announcements' | 'catalogue' | 'club' | 'links' | 'locateImage' | 'purse'>;
}

const BUILDERS_ICON = 'catalogue/icon_193.png';

export const BuildersClubPage = (props: BuildersClubPageProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.controls.catalogue.loadOfferDescriber());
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
                title={describer()(offer).title}
                controls={props.controls}
                isDisabled={isLocked()}
                question={(purchase, onConfirm) => (
                  <PurchaseQuestion
                    purchase={purchase}
                    summary={{
                      title: describer()(offer).title,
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
