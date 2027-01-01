import type { RewardDescriber } from '@volt/plugin-api';
import { For } from 'solid-js';
import type { RewardLine } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import { RewardPicture } from '../reward-picture/reward-picture.tsx';
import styles from './reward-row.module.css';

interface RewardRowProps {
  readonly rewards: readonly RewardLine[];
  readonly describe: RewardDescriber;
  readonly look: 'today' | 'bonus' | 'small';
}

const PICTURE_ROOMS = { today: 64, bonus: 80, small: 36 };

export const RewardRow = (props: RewardRowProps) => {
  const describeTitle = (line: RewardLine) => props.describe(readReward(line)).title;
  return (
    <ul class={styles['rewards']} data-look={props.look}>
      <For each={props.rewards}>
        {(line) => (
          <li class={styles['reward']} title={describeTitle(line)}>
            <span class={styles['picture']}>
              <RewardPicture reward={line} room={PICTURE_ROOMS[props.look]} describe={props.describe} />
            </span>
            <span class={styles['label']} data-amount={line.kind === 'Currency' ? '' : undefined}>
              {line.kind === 'Currency' ? line.amount.toLocaleString() : describeTitle(line)}
            </span>
          </li>
        )}
      </For>
    </ul>
  );
};
