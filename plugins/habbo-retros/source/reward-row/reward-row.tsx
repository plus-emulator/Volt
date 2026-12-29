import { type RewardDescriber, RewardImage } from '@volt/plugin-api';
import { For } from 'solid-js';
import type { RewardLine } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import styles from './reward-row.module.css';

interface RewardRowProps {
  readonly rewards: readonly RewardLine[];
  readonly describe: RewardDescriber;
}

export const RewardRow = (props: RewardRowProps) => (
  <ul class={styles['rewards']}>
    <For each={props.rewards.map(readReward)}>
      {(reward) => (
        <li class={styles['reward']}>
          <span class={styles['picture']}>
            <RewardImage reward={reward} describe={props.describe} />
          </span>
          {props.describe(reward).title}
        </li>
      )}
    </For>
  </ul>
);
