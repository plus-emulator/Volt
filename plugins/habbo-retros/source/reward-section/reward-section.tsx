import { type PluginApi, PushButton, type RewardDescriber, RewardImage } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import type { RewardLine } from '../generated/messages.ts';
import { readReward } from '../read-reward.ts';
import { RewardForm } from '../reward-form/reward-form.tsx';
import type { SetupForm } from '../setup-form.ts';
import styles from './reward-section.module.css';

interface RewardSectionProps {
  readonly rewards: readonly RewardLine[];
  readonly isBonus: boolean;
  readonly describe: RewardDescriber;
  readonly form: SetupForm;
  readonly hotel: PluginApi;
}

export const RewardSection = (props: RewardSectionProps) => {
  const { text } = props.hotel;
  const shownRewards = () => props.rewards.filter(({ day }) => day > 0 === props.isBonus);
  const describeDay = ({ day, repeat }: RewardLine) =>
    day === 0 ? '' : text(repeat ? 'setup.every_day' : 'setup.on_day', { day });
  return (
    <section class={styles['section']}>
      <strong>{text(props.isBonus ? 'setup.bonuses' : 'setup.every_vote')}</strong>
      <Show when={shownRewards().length === 0}>{text('setup.no_rewards')}</Show>
      <For each={shownRewards()}>
        {(line) => (
          <div class={styles['reward']}>
            <RewardImage reward={readReward(line)} describe={props.describe} isSmall />
            <span class={styles['title']}>
              {props.describe(readReward(line)).title} {describeDay(line)}
            </span>
            <PushButton label={text('setup.remove')} onPress={() => props.form.removeReward(line)}>
              ×
            </PushButton>
          </div>
        )}
      </For>
      <RewardForm isBonus={props.isBonus} describe={props.describe} hotel={props.hotel} onAdd={props.form.addReward} />
    </section>
  );
};
