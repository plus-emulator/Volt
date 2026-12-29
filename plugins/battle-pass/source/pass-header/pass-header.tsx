import { followTimeLeft, type PluginApi, PushButton, type RewardDescriber } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { SeasonMessage, StateMessage } from '../generated/messages.ts';
import { GoldOffer } from '../gold-offer/gold-offer.tsx';
import { PriceImage } from '../price-image/price-image.tsx';
import type { SeasonPass } from '../season-pass.ts';
import { measureProgress } from '../tier-rules.ts';
import styles from './pass-header.module.css';

interface PassHeaderProps {
  readonly season: SeasonMessage;
  readonly progress: StateMessage;
  readonly pass: SeasonPass;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

export const PassHeader = (props: PassHeaderProps) => {
  const { text } = props.hotel;
  const timeLeft = followTimeLeft(() => props.season.endsAt);
  const measured = () => measureProgress(props.season, props.progress);
  const nextLevel = () => measured().next?.level;
  const describeEnd = () => {
    const time = timeLeft();
    return time === undefined ? text('over') : text('ends', { time });
  };
  const describeXp = () => {
    const { gained, needed } = measured();
    return nextLevel() === undefined
      ? text('xp', { xp: props.progress.xp.toLocaleString() })
      : text('progress', { xp: gained.toLocaleString(), needed: needed.toLocaleString() });
  };
  return (
    <header class={styles['header']}>
      <div class={styles['season']}>
        <strong class={styles['name']}>{props.season.name}</strong>
        <span>{describeEnd()}</span>
      </div>
      <div class={styles['progress']}>
        <strong>{text('tier', { level: props.progress.level })}</strong>
        <span>{describeXp()}</span>
        <progress class={styles['bar']} aria-label={text('title')} value={measured().gained} max={measured().needed} />
        <span class={styles['next']}>
          {nextLevel() === undefined ? text('last') : text('next', { level: nextLevel() ?? 0 })}
        </span>
      </div>
      <div class={styles['offers']}>
        <Show when={props.season.level.amount > 0 && nextLevel()}>
          {(level) => (
            <PushButton isDisabled={props.pass.isBusy()} onPress={props.pass.buyTier}>
              {text('tier.buy', { level: level() })}
              <PriceImage price={props.season.level} describe={props.describe} />
            </PushButton>
          )}
        </Show>
        <GoldOffer {...props} />
      </div>
    </header>
  );
};
