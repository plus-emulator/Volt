import type { PremiumOffer, RewardTrack } from '@volt/world';
import { For, Show } from 'solid-js';
import { CREDITS_IMAGE, locatePointsImage } from '../currency.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import styles from './premium-card.module.css';

interface PremiumBenefitsProps {
  readonly track: RewardTrack;
  readonly offer: PremiumOffer;
  readonly locateImage: (path: string) => string;
}

const DIAMONDS_TYPE = 5;

const listBenefits = (track: RewardTrack, { boost, instantPoints }: PremiumOffer, text: TextReader) =>
  [
    boost > 1 && text('reward_track.premium.confirm.benefit.boost', { percent: Math.round((boost - 1) * 100) }),
    track.rewards.some(({ isPremium }) => isPremium) && text('reward_track.premium.confirm.benefit.rewards'),
    instantPoints > 0 && text('reward_track.premium.confirm.benefit.instant_points', { points: instantPoints }),
    track.tasks.some(({ isPremium }) => isPremium) && text('reward_track.premium.confirm.benefit.tasks'),
    track.tasks.some(({ levels }) => levels.some(({ isPremium }) => isPremium)) &&
      text('reward_track.premium.confirm.benefit.levels'),
  ].filter((benefit) => typeof benefit === 'string');

export const PremiumBenefits = (props: PremiumBenefitsProps) => {
  const text = useWindowTexts();
  return (
    <>
      <div class={styles['track']}>
        <span class={styles['icon']} />
        <strong class={styles['title']}>{text('reward_track.rewards.premium')}</strong>
        <span>{text('reward_track.rewards.premium.info')}</span>
      </div>
      <div class={styles['benefits']}>
        <p>{text('reward_track.premium.confirm.desc')}</p>
        <For each={listBenefits(props.track, props.offer, text)}>
          {(benefit) => <p class={styles['benefit']}>{benefit}</p>}
        </For>
      </div>
      <div class={styles['cost']}>
        <span>{text('catalog.purchase.confirmation.dialog.cost')}</span>
        <span class={styles['price']}>
          <Show when={props.offer.credits > 0}>
            {props.offer.credits}
            <img src={props.locateImage(CREDITS_IMAGE)} alt="" />
          </Show>
          <Show when={props.offer.credits > 0 && props.offer.diamonds > 0}>+</Show>
          <Show when={props.offer.diamonds > 0}>
            {props.offer.diamonds}
            <img src={props.locateImage(locatePointsImage(DIAMONDS_TYPE))} alt="" />
          </Show>
        </span>
      </div>
    </>
  );
};
