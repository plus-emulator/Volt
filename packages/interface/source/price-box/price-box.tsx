import type { Price } from '@volt/world';
import { DUCKETS } from '../currency.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import styles from './price-box.module.css';

interface PriceBoxProps {
  readonly price: Price;
  readonly locateImage: (path: string) => string;
}

const findLook = ({ credits, points, pointsType }: Price): string => {
  if (credits > 0) return points > 0 ? 'mixed' : 'credits';
  return pointsType === DUCKETS ? 'duckets' : 'points';
};

export const PriceBox = (props: PriceBoxProps) => {
  loadPanelArt('price-box', 'reward-pictures');
  return (
    <strong class={styles['box']} data-part="price" data-currency={findLook(props.price)}>
      <PriceTag price={props.price} locateImage={props.locateImage} />
    </strong>
  );
};
