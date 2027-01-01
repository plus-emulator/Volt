import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import type { RewardLine } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import { RewardPicture } from '../reward-picture/reward-picture.tsx';
import styles from './reward-list.module.css';

interface RewardListProps {
  readonly rewards: readonly RewardLine[];
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
  readonly onRemove: (reward: RewardLine) => void;
}

const PICTURE_ROOM = 32;

export const RewardList = (props: RewardListProps) => {
  const { text } = props.hotel;
  const describeDay = ({ day, repeat }: RewardLine) =>
    day === 0 ? '' : text(repeat ? 'setup.every_day' : 'setup.on_day', { day });
  return (
    <Show when={props.rewards.length > 0} fallback={<p class={styles['empty']}>{text('setup.no_rewards')}</p>}>
      <ul class={styles['list']}>
        <For each={props.rewards}>
          {(line) => (
            <li class={styles['reward']}>
              <span class={styles['picture']}>
                <RewardPicture reward={line} room={PICTURE_ROOM} describe={props.describe} />
              </span>
              <strong class={styles['title']}>
                {props.describe(readReward(line)).title}
                <small>{describeDay(line)}</small>
              </strong>
              <button
                class={styles['remove']}
                type="button"
                aria-label={text('setup.remove')}
                onClick={() => props.onRemove(line)}
              >
                ×
              </button>
            </li>
          )}
        </For>
      </ul>
    </Show>
  );
};
