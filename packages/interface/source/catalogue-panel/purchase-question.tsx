import type { CatalogueOffer, Price } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { OfferDescription } from '../catalogue-controls.ts';
import type { Confirmation } from '../create-confirmation.ts';
import type { FurniturePainterLoader } from '../furniture-painter.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PaintedImage } from '../painted-image/painted-image.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './purchase-question.module.css';

const FRONT_ROTATION = 2;

export type OfferPainting = () => Promise<ImageData | undefined>;

export const paintOffer = (
  loadFurniturePainter: FurniturePainterLoader,
  { products: [product, ...others] }: CatalogueOffer,
): OfferPainting | undefined => {
  if (others.length > 0 || (product?.kind !== 'floor' && product?.kind !== 'wall')) return undefined;
  const { kind, typeId, variant } = product;
  return async () => {
    const painter = await loadFurniturePainter({ kind, typeId, state: variant });
    const rotation = painter?.rotations.includes(FRONT_ROTATION) ? FRONT_ROTATION : painter?.rotations[0];
    return rotation === undefined ? undefined : painter?.paint(rotation, variant);
  };
};

export interface PurchaseSummary extends Partial<OfferDescription> {
  readonly quantity?: number;
  readonly price?: Price | undefined;
  readonly paint?: OfferPainting | undefined;
  readonly artName?: string;
  readonly layout?: 'targeted';
}

interface PurchaseQuestionProps {
  readonly purchase: Pick<Confirmation, 'stage' | 'cancel'>;
  readonly summary: PurchaseSummary;
  readonly locateImage: (path: string) => string;
  readonly onConfirm: () => void;
}

const OfferPicture = (props: { readonly paint: OfferPainting }) => {
  const image = createMemo(() => props.paint());
  return (
    <Loading>
      <PaintedImage image={image()} />
    </Loading>
  );
};

const OfferIcon = (props: { readonly summary: PurchaseSummary }) => (
  <Show
    when={props.summary.artName}
    fallback={<Show when={props.summary.iconUrl}>{(iconUrl) => <img src={iconUrl()} alt="" />}</Show>}
  >
    {(artName) => <ArtIcon name={artName()} title="" />}
  </Show>
);

const PurchaseDetails = (props: Omit<PurchaseQuestionProps, 'purchase' | 'onConfirm'>) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['details']} data-layout={props.summary.layout}>
      <div class={styles['picture']}>
        <Show when={props.summary.paint} fallback={<OfferIcon summary={props.summary} />}>
          {(paint) => <OfferPicture paint={paint()} />}
        </Show>
      </div>
      <div class={styles['properties']}>
        <strong class={styles['name']}>{props.summary.title}</strong>
        <Show when={(props.summary.quantity ?? 1) > 1}>
          <strong>X {props.summary.quantity}</strong>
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
  return (
    <ModalCard
      title={readText('catalog.purchase_confirmation.title')}
      look="purchase"
      isLocked={isWaiting()}
      field={() => <PurchaseDetails summary={props.summary} locateImage={props.locateImage} />}
      onClose={() => {
        if (!isWaiting()) props.purchase.cancel();
      }}
    >
      {(close) => (
        <>
          <PushButton isDisabled={isWaiting()} onPress={close}>
            {readText('catalog.purchase_confirmation.cancel')}
          </PushButton>
          <PushButton isMainAction isDisabled={isWaiting()} onPress={props.onConfirm}>
            {readText('catalog.purchase_confirmation.buy')}
          </PushButton>
        </>
      )}
    </ModalCard>
  );
};
