import type { Payday } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeDuration } from '../describe-duration.ts';
import styles from './club-center.module.css';

interface PaydayNoteProps {
  readonly payday: Payday;
  readonly isMember: boolean;
}

export const PaydayNote = (props: PaydayNoteProps) => (
  <div class={styles['note']}>
    <h4>HC Payday is in:</h4>
    <p>
      <ArtIcon name="club-timer" title="" />
      {props.payday.minutesUntilPayday > 0 ? describeDuration(props.payday.minutesUntilPayday) : 'Very soon!'}
    </p>
    <Show when={props.isMember}>
      <h4>You'll be getting:</h4>
      <p>
        <ArtIcon name="club-credits" title="" />
        {props.payday.spendingBonus + props.payday.streakBonus} credits
      </p>
    </Show>
  </div>
);
