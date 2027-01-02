import type { DailyShopOffer } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { CampaignTexts } from '../campaign-texts.ts';
import { locatePointsImage } from '../currency.ts';
import { followSource } from '../follow-source.ts';
import { FurnitureFront } from '../furniture-front/furniture-front.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './seasonal-calendar.module.css';

interface OfferPromoProps {
  readonly pointsType: number;
  readonly texts: CampaignTexts;
  readonly controls: Pick<HotelControls, 'building' | 'campaigns' | 'catalogue' | 'links' | 'locateImage' | 'purse'>;
}

const findFurniture = ({ offer }: DailyShopOffer) => {
  for (const { kind, typeId, variant } of offer.products) {
    if (kind === 'floor' || kind === 'wall') return { kind, state: kind === 'wall' ? variant : '', typeId };
  }
  return undefined;
};

export const OfferPromo = (props: OfferPromoProps) => {
  const { building, campaigns, catalogue, links, locateImage, purse } = props.controls;
  const shopOffer = followSource(campaigns.campaigns, (source) => source.dailyShopOffer);
  const points = followSource(purse, (source) => source.points.get(props.pointsType) ?? 0);
  const describer = createMemo(() => catalogue.loadOfferDescriber());
  const furniture = createMemo(() => {
    const shown = shopOffer();
    return shown && findFurniture(shown);
  });
  const readTitle = (): string => {
    const shown = shopOffer();
    return shown ? describer()(shown.offer).title : '';
  };
  return (
    <section class={styles['promo']}>
      <span class={styles['preview']} style={{ '--ground': `url("${locateImage('Quests/calendar_promobg.png')}")` }}>
        <Show when={furniture()}>
          {(shown) => <FurnitureFront furniture={shown()} loadPainter={building.loadFurniturePainter} />}
        </Show>
      </span>
      <div class={styles['offer']}>
        <strong>{props.texts.read('quests.seasonalcalendar.promo.header')}</strong>
        <span>{readTitle()}</span>
        <span class={styles['balance']}>
          {props.texts.read('quests.seasonalcalendar.promo.balance', { amount: points() })}
          <img src={locateImage(locatePointsImage(props.pointsType))} alt="" />
        </span>
      </div>
      <span class={styles['buy']}>
        <PushButton
          isDisabled={shopOffer() === undefined}
          onPress={() => links.follow(`catalog/open/offerId/${shopOffer()?.offer.id ?? 0}`)}
        >
          {props.texts.read('quests.seasonalcalendar.promo.buy')}
        </PushButton>
      </span>
    </section>
  );
};
