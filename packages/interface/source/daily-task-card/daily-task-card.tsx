import type { DailyTask, Reward } from '@volt/world';
import { createMemo, For, Show } from 'solid-js';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import { createConfirmation } from '../create-confirmation.ts';
import { createHeldValue } from '../create-held-value.ts';
import type { RewardDescriber } from '../load-reward-describer.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RewardPicture } from '../reward-picture/reward-picture.tsx';
import styles from './daily-task-card.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface DailyTaskCardProps {
  readonly task: DailyTask;
  readonly iconUrl: string;
  readonly title: string;
  readonly text: string;
  readonly hint: string;
  readonly controls: Pick<ProgressControls, 'loadRewardDescriber'>;
  readonly onClaim: () => void;
}

const findLook = ({ isBonus, rewardStatus }: DailyTask): string => {
  if (isBonus) return 'bonus';
  return rewardStatus === 'ahead' ? 'ahead' : 'done';
};

const holdFullBar = (shown: DailyTask, latest: DailyTask): DailyTask | undefined =>
  shown.rewardStatus === 'ahead' && latest.rewardStatus === 'ready' ? { ...shown, progress: latest.goal } : undefined;

const countReward = (reward: Reward): number => ('amount' in reward ? reward.amount : 1);

interface TaskPrizesProps {
  readonly rewards: readonly Reward[];
  readonly describe: RewardDescriber;
}

const TaskPrizes = (props: TaskPrizesProps) => (
  <span class={styles['prizes']}>
    <For each={props.rewards}>
      {(reward) => (
        <span class={styles['prize']}>
          <RewardPicture reward={reward} describe={props.describe} />
          <Show when={countReward(reward) > 1}>
            <b class={styles['amount']}>x{countReward(reward)}</b>
          </Show>
        </span>
      )}
    </For>
  </span>
);

export const DailyTaskCard = (props: DailyTaskCardProps) => {
  const text = useWindowTexts();
  const { release, shown: task } = createHeldValue(() => props.task, holdFullBar);
  const describe = createMemo((): Promise<RewardDescriber> => props.controls.loadRewardDescriber(task().rewards));
  const claim = createConfirmation('');
  return (
    <article class={styles['card']} data-look={findLook(task())}>
      <h3 class={styles['name']}>
        {props.title}
        <Show when={props.hint}>
          <abbr class={styles['hint']} title={props.hint}>
            ?
          </abbr>
        </Show>
      </h3>
      <img class={styles['picture']} src={props.iconUrl} alt="" loading="lazy" decoding="async" />
      <p class={styles['text']}>{props.text}</p>
      <Show when={task().rewardStatus !== 'ahead'}>
        <strong class={styles['complete']}>{text('dailytasks.task.complete')}</strong>
      </Show>
      <div class={styles['reward']}>
        <h4 class={styles['heading']}>{text('dailytasks.reward')}</h4>
        <TaskPrizes rewards={task().rewards} describe={describe()} />
        <Show
          when={task().rewardStatus === 'ahead'}
          fallback={
            <PushButton
              isMainAction
              isDisabled={task().rewardStatus === 'claimed' || claim.stage() === 'waiting'}
              onPress={() => claim.send(() => props.onClaim())}
            >
              {text(task().rewardStatus === 'claimed' ? 'dailytasks.claimed' : 'dailytasks.claim')}
            </PushButton>
          }
        >
          <ProgressBar
            subject={task().id}
            progress={task().progress}
            goal={task().goal}
            length={102}
            describe={(progress) =>
              text('quests.tracker.progress', { progress: Math.floor((100 * progress) / Math.max(1, task().goal)) })
            }
            onArrive={release}
          />
        </Show>
      </div>
    </article>
  );
};
