import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { SeasonMessage, StateMessage } from '../generated/messages.ts';
import { PassOffer } from '../pass-offer/pass-offer.tsx';
import { PassTicket } from '../pass-ticket/pass-ticket.tsx';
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

const TierStanding = (props: Pick<PassHeaderProps, 'hotel' | 'progress' | 'season'>) => {
  const { text } = props.hotel;
  const measured = () => measureProgress(props.season, props.progress);
  const describeXp = (): string => {
    const { gained, needed, next } = measured();
    return next
      ? text('progress', { xp: gained.toLocaleString(), needed: needed.toLocaleString() })
      : text('xp', { xp: props.progress.xp.toLocaleString() });
  };
  const describeNext = (): string => {
    const { gained, needed, next } = measured();
    return next ? text('next', { xp: (needed - gained).toLocaleString(), level: next.level }) : text('last');
  };
  return (
    <div class={styles['standing']}>
      <span class={styles['tier']}>
        <PassTicket track={props.progress.goldPass ? 'Gold' : 'Free'} width={32} />
        {text('tier', { level: props.progress.level })}
      </span>
      <span class={styles['progress']}>
        <progress class={styles['bar']} aria-label={text('title')} value={measured().gained} max={measured().needed} />
        <span>{describeXp()}</span>
      </span>
      <span class={styles['next']}>{describeNext()}</span>
    </div>
  );
};

export const PassHeader = (props: PassHeaderProps) => {
  const { text } = props.hotel;
  const isGoldForSale = () => !props.progress.goldPass && props.season.goldPass.amount > 0;
  const isTierForSale = () =>
    props.season.level.amount > 0 && measureProgress(props.season, props.progress).next !== undefined;
  return (
    <div class={styles['header']}>
      <TierStanding {...props} />
      <Show when={isTierForSale()}>
        <PassOffer
          title={text('tier.buy')}
          look={isGoldForSale() ? 'plain' : 'thick'}
          price={props.season.level}
          describe={props.describe}
          isDisabled={props.pass.isBusy()}
          onPress={props.pass.buyTier}
        />
      </Show>
      <Show
        when={isGoldForSale()}
        fallback={
          <Show when={!props.progress.goldPass}>
            <span class={styles['next']}>{text('gold.none')}</span>
          </Show>
        }
      >
        <PassOffer
          title={text('gold.buy')}
          look="thick"
          price={props.season.goldPass}
          describe={props.describe}
          isDisabled={props.pass.isBusy()}
          onPress={props.pass.buyGoldPass}
        />
      </Show>
    </div>
  );
};
