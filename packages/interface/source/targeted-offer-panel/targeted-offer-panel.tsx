import type { Price, TargetedOffer } from '@volt/world';
import { createSignal, Show, untrack } from 'solid-js';
import { createPurchaseConfirmation } from '../catalogue-panel/create-purchase.ts';
import { PageText } from '../catalogue-panel/page-text.tsx';
import { PurchaseAlert } from '../catalogue-panel/purchase-alert.tsx';
import { PurchaseQuestion } from '../catalogue-panel/purchase-question.tsx';
import { QuantityField } from '../catalogue-panel/quantity-field.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { readPlainText } from '../read-plain-text.ts';
import { createOfferReader } from '../targeted-offer-bar/create-offer-reader.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { OfferTimer } from './offer-timer.tsx';
import styles from './targeted-offer-panel.module.css';

interface TargetedOfferPanelProps {
  readonly offer: TargetedOffer;
  readonly controls: Pick<HotelControls, 'catalogue' | 'links' | 'locateImage' | 'purse' | 'targetedOffers'>;
}

const OFFER_RULES: WindowRules = { size: [575, 430], place: 'center', margins: [33, 1, 3] };
const FRONT_PAGE_LINK = 'catalog/open/front_page';
const DEFAULT_PICTURE = 'targetedoffers/offer_default.png';
const PURCHASE_PICTURE = 'targetedoffers/coins_diamonds_icon.png';

const followPrice = (props: TargetedOfferPanelProps) => {
  const [chosenQuantity, setQuantity] = createSignal(1);
  const quantity = () => Math.min(chosenQuantity(), props.offer.mostPerPurchase);
  const price = (): Price => {
    const { credits, points, pointsType } = props.offer;
    return { credits: credits * quantity(), points: points * quantity(), pointsType };
  };
  return { price, quantity, setQuantity };
};

const OfferArticle = (props: TargetedOfferPanelProps & { readonly title: string; readonly text: string }) => (
  <div class={styles['article']}>
    <h3 class={styles['title']}>{props.title}</h3>
    <div class={styles['text']}>
      <PageText markup={props.text} links={props.controls.links} />
    </div>
  </div>
);

interface OfferCommandsProps extends TargetedOfferPanelProps {
  readonly offerPrice: ReturnType<typeof followPrice>;
  readonly onBuy: () => void;
}

const OfferCommands = (props: OfferCommandsProps) => {
  const readText = useWindowTexts();
  const { links, purse } = props.controls;
  const { price, quantity, setQuantity } = untrack(() => props.offerPrice);
  const isShort = followSource(purse, (source) => source.findShortage(price()) !== undefined);
  return (
    <>
      <strong class={styles['status']}>{isShort() && readText('targeted.offer.not.enough.credits')}</strong>
      <div class={styles['commands']}>
        <Show when={props.offer.mostPerPurchase > 1}>
          <span class={styles['amount']}>
            <span class={styles['label']}>{readText('catalog.bundlewidget.quantity')}</span>
            <QuantityField quantity={quantity()} most={props.offer.mostPerPurchase} onChange={setQuantity} />
          </span>
        </Show>
        <Show when={isShort()}>
          <LookButton look="thick" isMainAction onPress={() => links.follow(FRONT_PAGE_LINK)}>
            {readText('targeted.offer.button.credits')}
          </LookButton>
        </Show>
        <LookButton look="thick" isMainAction isDisabled={isShort()} onPress={props.onBuy}>
          {readText('targeted.offer.button.buy')}
        </LookButton>
      </div>
    </>
  );
};

export const TargetedOfferPanel = (props: TargetedOfferPanelProps) => {
  const readText = useWindowTexts();
  const { catalogue, locateImage, targetedOffers: targeted } = props.controls;
  const offerPrice = followPrice(props);
  const { price, quantity } = offerPrice;
  const minimize = (): void => targeted.commands.minimize(true);
  const finish = (): void => {
    minimize();
    targeted.commands.request();
  };
  const confirmation = createPurchaseConfirmation(catalogue.catalogue, { onBought: finish });
  const readOfferText = createOfferReader(targeted, () => props.offer);
  const title = () => readPlainText(readOfferText(props.offer.title));
  loadPanelArt('shop', 'credit-coin');
  return (
    <>
      <Show
        when={confirmation.stage() === 'choosing'}
        fallback={
          <PurchaseQuestion
            purchase={confirmation}
            summary={{
              title: title(),
              iconUrl: locateImage(PURCHASE_PICTURE),
              quantity: quantity(),
              price: price(),
              layout: 'targeted',
            }}
            locateImage={locateImage}
            onConfirm={() => confirmation.send(() => targeted.commands.buy(props.offer.id, quantity()))}
          />
        }
      >
        <Panel title={title()} rules={OFFER_RULES} onClose={minimize}>
          <div class={styles['offer']}>
            <OfferTimer offer={props.offer} />
            <OfferArticle {...props} title={title()} text={readOfferText(props.offer.text)} />
            <strong class={styles['seal']}>
              {readText('targeted.offer.price.label')}
              <PriceTag price={price()} locateImage={locateImage} />
            </strong>
            <img class={styles['picture']} src={locateImage(props.offer.imagePath || DEFAULT_PICTURE)} alt="" />
            <OfferCommands {...props} offerPrice={offerPrice} onBuy={confirmation.ask} />
          </div>
        </Panel>
      </Show>
      <PurchaseAlert notice={confirmation.notice()} onClose={confirmation.cancel} />
    </>
  );
};
