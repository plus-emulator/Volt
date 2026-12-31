import { type CatalogueOffer, findSingleProduct, isBundle } from '@volt/world';
import { Loading, Show, useContext } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { OfferDescription } from '../catalogue-controls.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { LimitedMark } from '../limited-mark/limited-mark.tsx';
import { PainterProvider } from '../painters.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { findLimitedEdition, isSoldOut } from './limited-supply.tsx';
import styles from './offer-cell.module.css';

interface OfferCellProps {
  readonly offer: CatalogueOffer;
  readonly description: OfferDescription;
  readonly isSelected: boolean;
  readonly hasPrice: boolean;
  readonly locateImage: (path: string) => string;
  readonly onSelect: () => void;
  readonly onPull?: (() => void) | undefined;
}

const findBot = (offer: CatalogueOffer): string | undefined => {
  const product = findSingleProduct(offer);
  return product?.kind === 'bot' ? product.variant : undefined;
};

const BotHead = (props: { readonly figure: string }) => {
  const { loadCompanionHead } = useContext(PainterProvider);
  return (
    <span class={styles['bot']}>
      <Loading>
        <FigureImage avatar={{ kind: 'bot', figure: props.figure }} loadFigureImage={loadCompanionHead} />
      </Loading>
    </span>
  );
};

const OfferContent = (props: Pick<OfferCellProps, 'offer' | 'description'>) => (
  <>
    <Show when={isBundle(props.offer) && !props.description.iconUrl}>
      <ArtIcon name="bundle" title="" />
    </Show>
    <Show when={findBot(props.offer)}>{(figure) => <BotHead figure={figure()} />}</Show>
    <Show when={props.description.badgeUrl}>
      <span class={styles['badge']}>
        <ArtIcon name="badge-added" title="" />
      </span>
    </Show>
    <Show when={(findSingleProduct(props.offer)?.quantity ?? 1) > 1}>
      <span class={styles['count']}>×{findSingleProduct(props.offer)?.quantity}</span>
    </Show>
  </>
);

export const OfferCell = (props: OfferCellProps) => (
  <IconCell
    title={props.description.title}
    label={props.description.title}
    iconUrl={props.description.iconUrl}
    isSelected={props.isSelected}
    onSelect={props.onSelect}
    onPull={props.onPull}
  >
    <Show when={findLimitedEdition(props.offer)}>
      {(edition) => (
        <span class={styles['limited']} data-sold-out={isSoldOut(props.offer) ? '' : undefined}>
          <LimitedMark serialNumber={edition().size} />
        </span>
      )}
    </Show>
    <Show when={props.offer.clubLevel > 0}>
      <span class={styles['club']}>
        <ArtIcon name="club" title="Club" />
      </span>
    </Show>
    <OfferContent offer={props.offer} description={props.description} />
    <Show when={props.hasPrice}>
      <span class={styles['price']}>
        <PriceTag price={props.offer} locateImage={props.locateImage} />
      </span>
    </Show>
  </IconCell>
);
