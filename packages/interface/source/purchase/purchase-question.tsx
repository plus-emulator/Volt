import { type CatalogueOffer, countFreeItems, findSingleProduct, type Price } from '@volt/world';
import { createMemo, Loading, Show, useContext } from 'solid-js';
import type { OfferDescription } from '../catalogue-controls.ts';
import type { Confirmation } from '../create-confirmation.ts';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { paintFurniture } from '../paint-furniture.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { PainterProvider } from '../painters.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { OngoingPurchase } from './create-purchase.ts';
import styles from './purchase-question.module.css';
import { RaffleProgress } from './raffle-progress.tsx';

export type OfferPainting = () => Promise<ImageData | undefined>;

export const useOfferPainter = (
  loadFurniturePainter: FurniturePainterLoader,
): ((offer: CatalogueOffer) => OfferPainting | undefined) => {
  const { loadBotImage } = useContext(PainterProvider);
  return (offer) => {
    const product = findSingleProduct(offer);
    if (!product) return undefined;
    const { kind, typeId, variant } = product;
    if (kind === 'bot') return () => loadBotImage(variant, 'waving');
    return kind === 'floor' || kind === 'wall'
      ? () => paintFurniture(loadFurniturePainter, { kind, typeId, state: variant })
      : undefined;
  };
};

export interface PurchaseSummary extends Partial<OfferDescription> {
  readonly quantity?: number;
  readonly price?: Price | undefined;
  readonly paint?: OfferPainting | undefined;
  readonly artName?: string | undefined;
  readonly layout?: 'targeted';
}

export type PurchaseAction = 'buy' | 'gift' | 'rent';

export interface PurchaseQuestionProps {
  readonly purchase: Pick<Confirmation, 'stage' | 'cancel'> &
    Partial<Pick<OngoingPurchase, 'holdPicture' | 'isInRaffle'>>;
  readonly summary: PurchaseSummary;
  readonly action?: PurchaseAction;
  readonly locateImage: (path: string) => string;
  readonly onConfirm: () => void;
}

const OfferIcon = (props: { readonly summary: PurchaseSummary }) => (
  <Show
    when={props.summary.artName}
    fallback={<Show when={props.summary.iconUrl}>{(iconUrl) => <img src={iconUrl()} alt="" />}</Show>}
  >
    {(artName) => <ArtIcon name={artName()} title="" />}
  </Show>
);

const PurchasePicture = (props: { readonly paint: OfferPainting; readonly summary: PurchaseSummary }) => {
  const image = createMemo(() => props.paint());
  return (
    <Loading>
      <Show when={image()} fallback={<OfferIcon summary={props.summary} />}>
        {(shownImage) => <PaintedImage image={shownImage()} />}
      </Show>
    </Loading>
  );
};

const PurchaseDetails = (props: Omit<PurchaseQuestionProps, 'action' | 'onConfirm'>) => {
  const readText = useWindowTexts();
  const freeItems = () => (props.summary.layout ? 0 : countFreeItems(props.summary.quantity ?? 1));
  return (
    <div class={styles['details']} data-layout={props.summary.layout}>
      <div ref={props.purchase.holdPicture} class={styles['picture']}>
        <Show when={props.summary.paint} fallback={<OfferIcon summary={props.summary} />}>
          {(paint) => <PurchasePicture paint={paint()} summary={props.summary} />}
        </Show>
      </div>
      <div class={styles['properties']}>
        <strong>{props.summary.title}</strong>
        <Show when={(props.summary.quantity ?? 1) > 1}>
          <strong>X {props.summary.quantity}</strong>
        </Show>
        <Show when={freeItems() > 0}>
          <strong>{readText('shop.bonus.items.count', { amount: String(freeItems()) })}</strong>
        </Show>
        <Show when={props.summary.price}>
          {(price) => (
            <span class={styles['cost']}>
              {readText('catalog.purchase.confirmation.dialog.cost')}{' '}
              <PriceTag price={price()} locateImage={props.locateImage} />
            </span>
          )}
        </Show>
      </div>
    </div>
  );
};

export const PurchaseQuestion = (props: PurchaseQuestionProps) => {
  const readText = useWindowTexts();
  const isWaiting = () => props.purchase.stage() === 'waiting';
  const isInRaffle = () => props.purchase.isInRaffle?.() ?? false;
  const isLocked = () => isWaiting() && !isInRaffle();
  return (
    <ModalCard
      title={readText(
        props.action === 'gift' ? 'catalog.purchase_confirmation.gift.title' : 'catalog.purchase_confirmation.title',
      )}
      look="purchase"
      isLocked={isLocked()}
      field={() => (
        <>
          <PurchaseDetails {...props} />
          <Show when={isInRaffle()}>
            <RaffleProgress />
          </Show>
        </>
      )}
      onClose={() => {
        if (!isLocked()) props.purchase.cancel();
      }}
    >
      {(close) => (
        <>
          <PushButton isDisabled={isLocked()} onPress={close}>
            {readText('catalog.purchase_confirmation.cancel')}
          </PushButton>
          <PushButton isMainAction isDisabled={isWaiting()} onPress={props.onConfirm}>
            {readText(`catalog.purchase_confirmation.${props.action ?? 'buy'}`)}
          </PushButton>
        </>
      )}
    </ModalCard>
  );
};
