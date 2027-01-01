import { type CatalogueOffer, findSingleProduct, type GroupLook, hasNinjaEffect } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { OfferDescription } from '../catalogue-controls.ts';
import { CountLabel } from '../count-label/count-label.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { LimitedMark } from '../limited-mark/limited-mark.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import type { TintedFurniture } from '../painters.ts';
import { TintedIcon } from '../tinted-icon/tinted-icon.tsx';
import { BotPicture } from './bot-picture.tsx';
import { findLimitedEdition, isSoldOut } from './limited-supply.tsx';
import styles from './offer-cell.module.css';

interface OfferCellProps {
  readonly offer: CatalogueOffer;
  readonly description: OfferDescription;
  readonly bundleNumber: number | undefined;
  readonly groupLook: GroupLook | undefined;
  readonly isSelected: boolean;
  readonly hasPrice: boolean;
  readonly locateImage: (path: string) => string;
  readonly onSelect: () => void;
  readonly onPull?: (() => void) | undefined;
}

const findTintedFurniture = ({ groupLook, offer }: OfferCellProps): TintedFurniture | undefined => {
  const { kind, typeId, variant } = findSingleProduct(offer) ?? {};
  if (!groupLook || typeId === undefined || (kind !== 'floor' && kind !== 'wall')) return undefined;
  return { kind, typeId, state: variant ?? '', groupLook };
};

const OfferContent = (props: OfferCellProps) => (
  <>
    <Show when={findTintedFurniture(props)}>
      {(furniture) => <TintedIcon furniture={furniture()} iconUrl={props.description.iconUrl} />}
    </Show>
    <Show when={!props.description.iconUrl && props.bundleNumber}>
      {(bundleNumber) => (
        <span class={styles['bundle']}>
          <ArtIcon name="bundle" title="" />
          <span>{bundleNumber()}</span>
        </span>
      )}
    </Show>
    <Show when={findSingleProduct(props.offer)?.kind === 'bot'}>
      <span class={styles['bot']}>
        <BotPicture offer={props.offer} view="head" />
      </span>
    </Show>
    <Show when={props.description.badgeUrl || hasNinjaEffect(props.offer)}>
      <span class={styles['badge']}>
        <ArtIcon name={props.description.badgeUrl ? 'badge-added' : 'ninja-added'} title="" />
      </span>
    </Show>
    <CountLabel count={findSingleProduct(props.offer)?.quantity ?? 1} />
  </>
);

export const OfferCell = (props: OfferCellProps) => (
  <IconCell
    title={props.description.title}
    label={props.description.title}
    iconUrl={findTintedFurniture(props) ? undefined : props.description.iconUrl}
    isSelected={props.isSelected}
    onSelect={props.onSelect}
    onPull={props.onPull}
  >
    <Show when={findLimitedEdition(props.offer)}>
      {(edition) => (
        <span class={styles['limited']} data-sold-out={isSoldOut(props.offer) ? '' : undefined}>
          <LimitedMark isAnimated serialNumber={edition().size} />
        </span>
      )}
    </Show>
    <Show when={props.offer.clubLevel > 0}>
      <span class={styles['club']}>
        <ArtIcon name={props.offer.clubLevel === 1 ? 'offer-club' : 'offer-vip'} title="Club" />
      </span>
    </Show>
    <OfferContent {...props} />
    <Show when={props.hasPrice}>
      <span class={styles['price']}>
        <PriceTag price={props.offer} locateImage={props.locateImage} />
      </span>
    </Show>
  </IconCell>
);
