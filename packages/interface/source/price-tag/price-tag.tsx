import type { Price } from '@volt/world';
import { Show } from 'solid-js';
import { CREDITS_IMAGE, findPointsName, locatePointsImage } from '../currency.ts';
import styles from './price-tag.module.css';

interface PriceTagProps {
  readonly price: Price;
  readonly fullPrice?: Pick<Price, 'credits' | 'points'> | undefined;
  readonly locateImage: (path: string) => string;
}

const nameBigPicture = (currency: string) => ({ '--icon': `var(--icon-reward-${currency})` });

export const PriceTag = (props: PriceTagProps) => (
  <span class={styles['price']}>
    <Show when={props.price.credits > 0 || props.price.points === 0}>
      <span class={styles['amount']}>
        <Show when={props.fullPrice}>{(full) => <s>{full().credits}</s>}</Show>
        {props.price.credits}
        <img src={props.locateImage(CREDITS_IMAGE)} alt="credits" style={nameBigPicture('credits')} />
      </span>
    </Show>
    <Show when={props.price.points > 0}>
      <span class={styles['amount']}>
        <Show when={props.fullPrice}>{(full) => <s>{full().points}</s>}</Show>
        {props.price.points}
        <img
          src={props.locateImage(locatePointsImage(props.price.pointsType))}
          alt={findPointsName(props.price.pointsType)}
          style={nameBigPicture(findPointsName(props.price.pointsType))}
        />
      </span>
    </Show>
  </span>
);
