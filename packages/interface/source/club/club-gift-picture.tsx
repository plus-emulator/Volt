import { type CatalogueOffer, findSingleProduct } from '@volt/world';
import { Show } from 'solid-js';
import styles from './club-gift-picture.module.css';

interface ClubGiftPictureProps {
  readonly offer: CatalogueOffer;
  readonly iconUrl: string;
}

export const ClubGiftPicture = (props: ClubGiftPictureProps) => {
  const quantity = () => findSingleProduct(props.offer)?.quantity ?? 1;
  return (
    <span class={styles['picture']}>
      <Show when={props.iconUrl}>{(iconUrl) => <img src={iconUrl()} alt="" loading="lazy" />}</Show>
      <Show when={quantity() > 1}>
        <span class={styles['count']}>x{quantity()}</span>
      </Show>
    </span>
  );
};
