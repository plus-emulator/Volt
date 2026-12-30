import type { Price } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './photo-checkout.module.css';

interface PhotoPriceProps {
  readonly price: Price;
}

export const PhotoPrice = (props: PhotoPriceProps) => {
  const readText = useWindowTexts();
  return (
    <span class={styles['price']}>
      {readText('catalog.purchase.confirmation.dialog.cost')}
      <Show when={props.price.credits > 0}>
        <strong>{props.price.credits}</strong>
        <ArtIcon name="price-credits" title="credits" />
      </Show>
      <Show when={props.price.points > 0}>
        <strong>{props.price.points}</strong>
        <ArtIcon name="price-duckets" title="duckets" />
      </Show>
    </span>
  );
};
