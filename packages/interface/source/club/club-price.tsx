import type { Price } from '@volt/world';
import { loadPanelArt } from '../panel-art.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import styles from './club-price.module.css';

interface ClubPriceProps {
  readonly price: Price;
  readonly locateImage: (path: string) => string;
}

export const ClubPrice = (props: ClubPriceProps) => {
  loadPanelArt('reward-pictures');
  return (
    <span class={styles['price']}>
      <PriceTag price={props.price} locateImage={props.locateImage} />
    </span>
  );
};
