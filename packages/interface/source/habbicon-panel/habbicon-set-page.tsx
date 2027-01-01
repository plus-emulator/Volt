import type { HabbiconSet } from '@volt/world';
import { Show } from 'solid-js';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FillBar } from './fill-bar.tsx';
import { type HabbiconChoice, HabbiconGrid } from './habbicon-grid.tsx';
import styles from './habbicon-set-page.module.css';
import { canBuySet, countCollected } from './measure-collection.ts';

interface HabbiconSetPageProps {
  readonly set: HabbiconSet;
  readonly title: string;
  readonly description: string;
  readonly choice: HabbiconChoice;
  readonly controls: Pick<HotelControls, 'habbicons' | 'locateImage'>;
  readonly onBuy: () => void;
}

const LEAST_PLACES = 20;

const SetReward = (props: Pick<HabbiconSetPageProps, 'controls'> & { reward: NonNullable<HabbiconSet['reward']> }) => {
  const readText = useWindowTexts();
  const isClaimable = () => props.reward.state === 'claimable';
  const isClaimed = () => props.reward.state === 'owned' || props.reward.state === 'favourite';
  const stateKey = () => {
    if (isClaimable()) return 'habbicon_book.reward.claimable';
    return isClaimed() ? 'habbicon_book.reward.claimed' : 'habbicon_book.reward.locked';
  };
  return (
    <section class={styles['reward']}>
      <b>{readText('habbicon_book.reward.title')}</b>
      <span class={styles['picture']}>
        <HabbiconImage habbiconId={props.reward.id} />
      </span>
      <small>{readText(stateKey())}</small>
      <PushButton
        isMainAction
        isDisabled={!isClaimable()}
        onPress={() => props.controls.habbicons.commands.claim(props.reward.id)}
      >
        {readText(isClaimed() ? 'habbicon_reward.claimed' : 'habbicon_reward.claim')}
      </PushButton>
    </section>
  );
};

export const HabbiconSetPage = (props: HabbiconSetPageProps) => {
  const readText = useWindowTexts();
  const collected = () => countCollected(props.set);
  const total = () => props.set.habbicons.length;
  return (
    <article class={styles['page']}>
      <header class={styles['about']}>
        <h3>{props.title}</h3>
        <p>{props.description}</p>
        <div class={styles['progress']}>
          <span>
            <FillBar label={props.title} progress={collected()} goal={total()} />
          </span>
          <b>{readText('habbicon_book.set_progress.count', { collected: collected(), total: total() })}</b>
        </div>
      </header>
      <div class={styles['content']}>
        <div class={styles['habbicons']}>
          <HabbiconGrid habbicons={props.set.habbicons} choice={props.choice} leastPlaces={LEAST_PLACES} />
        </div>
        <div class={styles['side']}>
          <Show when={props.set.reward}>{(reward) => <SetReward reward={reward()} controls={props.controls} />}</Show>
          <Show when={canBuySet(props.set)}>
            <section class={styles['offer']}>
              <b>{readText('habbicon_book.buy_set')}</b>
              <strong>
                <PriceTag price={props.set.price} locateImage={props.controls.locateImage} />
              </strong>
              <PushButton isMainAction onPress={props.onBuy}>
                {readText('generic.buy')}
              </PushButton>
            </section>
          </Show>
        </div>
      </div>
    </article>
  );
};
