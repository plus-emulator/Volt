import type { Price } from '@volt/world';
import { PriceTag } from '../price-tag/price-tag.tsx';
import styles from './price-box.module.css';

interface PriceBoxProps {
  readonly price: Price;
  readonly locateImage: (path: string) => string;
}

const DUCKETS = 0;

const findCurrency = ({ credits, pointsType }: Price): string => {
  if (credits > 0) return 'credits';
  return pointsType === DUCKETS ? 'duckets' : 'points';
};

export const PriceBox = (props: PriceBoxProps) => (
  <strong class={styles['box']} data-currency={findCurrency(props.price)}>
    <PriceTag price={props.price} locateImage={props.locateImage} />
  </strong>
);
