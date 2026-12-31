import type { Price } from '@volt/world';
import { Show } from 'solid-js';
import { CREDITS_IMAGE, locatePointsImage } from '../currency.ts';
import styles from './habbicon-price.module.css';

interface HabbiconPriceProps {
  readonly price: Price;
  readonly locateImage: (path: string) => string;
}

export const HabbiconPrice = (props: HabbiconPriceProps) => (
  <span class={styles['price']}>
    <Show when={props.price.credits > 0 || props.price.points === 0}>
      <b>{props.price.credits}</b>
      <img src={props.locateImage(CREDITS_IMAGE)} alt="" />
    </Show>
    <Show when={props.price.points > 0}>
      <b>{props.price.points}</b>
      <img src={props.locateImage(locatePointsImage(props.price.pointsType))} alt="" />
    </Show>
  </span>
);
