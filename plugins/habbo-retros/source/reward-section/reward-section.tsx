import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import type { RewardLine } from '../generated/messages.ts';
import { RewardForm } from '../reward-form/reward-form.tsx';
import { RewardList } from '../reward-list/reward-list.tsx';
import type { SetupForm } from '../setup-form.ts';
import styles from './reward-section.module.css';

interface RewardSectionProps {
  readonly rewards: readonly RewardLine[];
  readonly isBonus: boolean;
  readonly describe: RewardDescriber;
  readonly form: SetupForm;
  readonly hotel: PluginApi;
}

export const RewardSection = (props: RewardSectionProps) => (
  <section class={styles['section']}>
    <strong class={styles['title']}>{props.hotel.text(props.isBonus ? 'setup.bonuses' : 'setup.every_vote')}</strong>
    <RewardList
      rewards={props.rewards.filter(({ day }) => day > 0 === props.isBonus)}
      describe={props.describe}
      hotel={props.hotel}
      onRemove={props.form.removeReward}
    />
    <RewardForm isBonus={props.isBonus} describe={props.describe} hotel={props.hotel} onAdd={props.form.addReward} />
  </section>
);
