import type { PremiumOffer, RewardTrack } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import styles from './premium-card.module.css';
import boxStyles from './track-box.module.css';

interface PremiumBenefitsProps {
  readonly track: RewardTrack;
  readonly offer: PremiumOffer;
}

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
  loadPanelArt('reward-pictures');
  return (
    <>
      <div class={[boxStyles['box'], styles['track']]}>
        <span class={[boxStyles['box'], styles['icon']]} />
        <span class={styles['about']}>
          <strong>{text('reward_track.rewards.premium')}</strong>
          {text('reward_track.rewards.premium.info')}
        </span>
      </div>
      <div class={styles['benefits']}>
        <p>{text('reward_track.premium.confirm.desc')}</p>
        <For each={listBenefits(props.track, props.offer, text)}>
          {(benefit) => (
            <p class={[boxStyles['box'], styles['benefit']]}>
              <span class={boxStyles['check']} />
              {benefit}
            </p>
          )}
        </For>
      </div>
      <div class={[boxStyles['box'], styles['cost']]}>
        <span>{text('catalog.purchase.confirmation.dialog.cost')}</span>
        <span class={styles['price']}>
          <Show when={props.offer.credits > 0}>
            {props.offer.credits}
            <ArtIcon name="reward-credits" title="credits" />
          </Show>
          <Show when={props.offer.credits > 0 && props.offer.diamonds > 0}>
            <span class={styles['plus']}>+</span>
          </Show>
          <Show when={props.offer.diamonds > 0}>
            {props.offer.diamonds}
            <ArtIcon name="reward-diamonds" title="diamonds" />
          </Show>
        </span>
      </div>
    </>
  );
};
