import type { Payday } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeDuration } from '../describe-duration.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-center.module.css';

interface PaydayNoteProps {
  readonly payday: Payday;
  readonly isMember: boolean;
}

const truncateToCents = (credits: number): number => Math.trunc(credits * 100) / 100;

const PaydayBreakdown = (props: { readonly payday: Payday }) => {
  const readText = useWindowTexts();
  const actualCredits = () =>
    truncateToCents(props.payday.rewardShare * props.payday.spentCredits + props.payday.streakBonus);
  return (
    <div class={styles['breakdown']} role="note">
      <b>{readText('hccenter.breakdown.title')}</b>
      <span>{readText('hccenter.breakdown.creditsspent', { credits: props.payday.spentCredits })}</span>
      <span>
        {readText('hccenter.breakdown.paydayfactor.percent', { percent: Math.trunc(props.payday.rewardShare * 100) })}
      </span>
      <span>{readText('hccenter.breakdown.streakbonus', { credits: props.payday.streakBonus })}</span>
      <span class={styles['total']}>
        {readText('hccenter.breakdown.total', {
          credits: truncateToCents(props.payday.spendingBonus + props.payday.streakBonus),
          actual: actualCredits(),
        })}
      </span>
    </div>
  );
};

export const PaydayNote = (props: PaydayNoteProps) => {
  const readText = useWindowTexts();
  const [isBreakdownOpen, setIsBreakdownOpen] = createSignal(false);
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
        <span class={styles['breakdownLink']}>
          <LinkButton onPress={() => setIsBreakdownOpen((isOpen) => !isOpen)}>
            {readText('hccenter.breakdown.infolink')}
          </LinkButton>
        </span>
        <Show when={isBreakdownOpen()}>
          <PaydayBreakdown payday={props.payday} />
        </Show>
      </Show>
    </div>
  );
};
