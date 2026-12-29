import type { Payday } from '@volt/world';
import { Show } from 'solid-js';
import { describeDuration } from '../describe-duration.ts';
import styles from './club-page.module.css';

interface PaydayFactsProps {
  readonly payday: Payday;
  readonly isMember: boolean;
}

export const PaydayFacts = (props: PaydayFactsProps) => (
  <section class={styles['payday']} aria-label="Payday">
    <span>
      Payday is in {describeDuration(props.payday.minutesUntilPayday)}. Members get back{' '}
      {Math.round(props.payday.rewardShare * 100)}% of the credits they spend and a bonus for a long membership.
    </span>
    <dl class={styles['facts']}>
      <dt>Spent this month</dt>
      <dd>{props.payday.spentCredits} credits</dd>
      <dt>Back for spending</dt>
      <dd>{props.payday.spendingBonus} credits</dd>
      <Show when={props.isMember}>
        <dt>Back for {props.payday.streakDays} days as a member</dt>
        <dd>{props.payday.streakBonus} credits</dd>
      </Show>
      <dt>Received so far</dt>
      <dd>{props.payday.rewardedCredits} credits</dd>
      <Show when={props.payday.missedCredits > 0}>
        <dt>Missed without a membership</dt>
        <dd>{props.payday.missedCredits} credits</dd>
      </Show>
    </dl>
  </section>
);
