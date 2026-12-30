import type { Payday } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeDuration } from '../describe-duration.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-center.module.css';

interface PaydayNoteProps {
  readonly payday: Payday;
  readonly isMember: boolean;
}

export const PaydayNote = (props: PaydayNoteProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['note']}>
      <h4>{readText('hccenter.special.time.title')}</h4>
      <p>
        <ArtIcon name="club-timer" title="" />
        {props.payday.minutesUntilPayday > 0
          ? describeDuration(props.payday.minutesUntilPayday)
          : readText('hccenter.special.time.soon')}
      </p>
      <Show when={props.isMember}>
        <h4>{readText('hccenter.special.amount.title')}</h4>
        <p>
          <ArtIcon name="club-credits" title="" />
          {readText('hccenter.special.sum', { credits: props.payday.spendingBonus + props.payday.streakBonus })}
        </p>
      </Show>
    </div>
  );
};
