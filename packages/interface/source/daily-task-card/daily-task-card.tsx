import type { DailyTask, Reward } from '@volt/world';
import { createMemo, For, Match, Show, Switch } from 'solid-js';
import { AchievementBar } from '../achievement-bar/achievement-bar.tsx';
import { createConfirmation } from '../create-confirmation.ts';
import type { RewardDescriber } from '../load-reward-describer.ts';
import type { ProgressControls } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { RewardImage } from '../reward-image/reward-image.tsx';
import styles from './daily-task-card.module.css';
import { useWindowTexts } from '../window-texts.tsx';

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
          <RewardImage reward={reward} describe={props.describe} />
          <b class={styles['amount']}>x{countReward(reward)}</b>
        </span>
      )}
    </For>
  </span>
);

export const DailyTaskCard = (props: DailyTaskCardProps) => {
  const text = useWindowTexts();
  const describe = createMemo((): Promise<RewardDescriber> => props.controls.loadRewardDescriber(props.task.rewards));
  const claim = createConfirmation('');
  return (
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
      <Show when={props.task.rewardStatus === 'claimed'}>
        <strong class={styles['complete']}>{text('dailytasks.task.complete')}</strong>
      </Show>
      <div class={styles['reward']}>
        <h4 class={styles['heading']}>{text('dailytasks.reward')}</h4>
        <TaskPrizes rewards={props.task.rewards} describe={describe()} />
        <Switch>
          <Match when={props.task.rewardStatus === 'ready'}>
            <PushButton
              isMainAction
              isDisabled={claim.stage() === 'waiting'}
              onPress={() => claim.send(() => props.onClaim())}
            >
              {text('dailytasks.claim')}
            </PushButton>
          </Match>
          <Match when={props.task.rewardStatus === 'ahead'}>
            <AchievementBar
              text={`${props.task.progress}/${props.task.goal}`}
              progress={props.task.progress}
              goal={props.task.goal}
            />
          </Match>
        </Switch>
      </div>
    </article>
  );
};
