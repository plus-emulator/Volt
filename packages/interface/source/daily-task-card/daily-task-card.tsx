import type { DailyTask } from '@volt/world';
import { Show } from 'solid-js';
import type { ProgressControls } from '../progress-controls.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import styles from './daily-task-card.module.css';

interface DailyTaskCardProps {
  readonly task: DailyTask;
  readonly iconUrl: string;
  readonly title: string;
  readonly text: string;
  readonly hint: string;
  readonly note: string | undefined;
  readonly controls: Pick<ProgressControls, 'loadRewardDescriber'>;
  readonly onClaim: () => void;
}

const findLook = ({ isBonus, rewardStatus }: DailyTask): string => {
  if (isBonus) return 'bonus';
  return rewardStatus === 'ahead' ? 'ahead' : 'done';
};

export const DailyTaskCard = (props: DailyTaskCardProps) => (
  <article class={styles['card']} data-look={findLook(props.task)}>
    <h3 class={styles['name']}>
      {props.title}
      <Show when={props.hint}>
        <abbr class={styles['hint']} title={props.hint}>
          ?
        </abbr>
      </Show>
    </h3>
    <img class={styles['picture']} src={props.iconUrl} alt="" loading="lazy" decoding="async" />
    <p class={styles['text']}>
      {props.text}
      <Show when={props.note}>{(note) => <span class={styles['note']}>{note()}</span>}</Show>
    </p>
    <div class={styles['reward']}>
      <h4 class={styles['heading']}>Reward</h4>
      <RewardOffer
        rewards={props.task.rewards}
        status={props.task.rewardStatus}
        controls={props.controls}
        onClaim={props.onClaim}
      />
      <Show when={props.task.rewardStatus === 'ahead'}>
        <ProgressBar label={props.title} progress={props.task.progress} goal={props.task.goal} />
      </Show>
    </div>
  </article>
);
