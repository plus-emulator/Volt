import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { StateMessage } from '../generated/messages.ts';
import { RewardRow } from '../reward-row/reward-row.tsx';
import { listBonus } from '../streak.ts';
import { VoteStage } from '../vote-stage/vote-stage.tsx';
import styles from './vote-offer.module.css';

interface TodaysRewardsProps {
  readonly state: StateMessage;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
}

export const TodaysRewards = (props: TodaysRewardsProps) => {
  const bonus = () => listBonus(props.state, props.state.nextDay);
  return (
    <VoteStage>
      <strong class={styles['kicker']}>{props.hotel.text('offer.kicker')}</strong>
      <RewardRow rewards={props.state.today} describe={props.describe} look="today" />
      <Show when={bonus().length > 0}>
        <div class={styles['bonus']}>
          {props.hotel.text('offer.bonus')}
          <RewardRow rewards={bonus()} describe={props.describe} look="small" />
        </div>
      </Show>
    </VoteStage>
  );
};
