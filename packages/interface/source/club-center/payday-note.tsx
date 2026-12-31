import type { Payday } from '@volt/world';
import { createSignal, createUniqueId, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-center.module.css';
import { describeClubTime } from './describe-club-time.ts';

const MINUTES_PER_HOUR = 60;

interface PaydayNoteProps {
  readonly payday: Payday;
  readonly isMember: boolean;
  readonly onOpenPage: () => void;
}

const BREAKDOWN_WIDTH = 382;

const truncateToCents = (credits: number): number => Math.trunc(credits * 100) / 100;

const PaydayBreakdown = (props: Pick<PaydayNoteProps, 'payday' | 'onOpenPage'>) => {
  loadPanelArt('help-bubble');
  const readText = useWindowTexts();
  const breakdownId = createUniqueId();
  const [isTurned, setIsTurned] = createSignal(false);
  const turnToFreeSide = (link: HTMLElement): void => {
    setIsTurned(link.getBoundingClientRect().right + BREAKDOWN_WIDTH > document.documentElement.clientWidth);
  };
  const actualCredits = () =>
    truncateToCents(props.payday.rewardShare * props.payday.spentCredits + props.payday.streakBonus);
  return (
    <>
      <button
        class={styles['breakdownLink']}
        type="button"
        popovertarget={breakdownId}
        onPointerDown={({ currentTarget }) => turnToFreeSide(currentTarget)}
      >
        {readText('hccenter.breakdown.infolink')}
      </button>
      <aside id={breakdownId} class={styles['breakdown']} popover="auto" data-turned={isTurned() ? '' : undefined}>
        <b>{readText('hccenter.breakdown.title')}</b>
        <span>{readText('hccenter.breakdown.creditsspent', { credits: props.payday.spentCredits })}</span>
        <span>
          {readText('hccenter.breakdown.paydayfactor.percent', {
            percent: Math.trunc(props.payday.rewardShare * 100),
            multiplier: props.payday.rewardShare,
          })}
        </span>
        <span>{readText('hccenter.breakdown.streakbonus', { credits: props.payday.streakBonus })}</span>
        <span class={styles['total']}>
          {readText('hccenter.breakdown.total', {
            credits: truncateToCents(props.payday.spendingBonus + props.payday.streakBonus),
            actual: actualCredits(),
          })}
        </span>
        <LinkButton onPress={() => props.onOpenPage()}>{readText('hccenter.special.infolink')}</LinkButton>
      </aside>
    </>
  );
};

export const PaydayNote = (props: PaydayNoteProps) => {
  const readText = useWindowTexts();
  const expectedCredits = () => props.payday.spendingBonus + props.payday.streakBonus;
  return (
    <div class={styles['note']}>
      <h4>{readText('hccenter.special.time.title')}</h4>
      <p>
        <ArtIcon name="club-timer" title="" />
        {props.payday.minutesUntilPayday < MINUTES_PER_HOUR
          ? readText('hccenter.special.time.soon')
          : describeClubTime(readText, props.payday.minutesUntilPayday)}
      </p>
      <Show when={props.isMember && expectedCredits() > 0}>
        <h4>{readText('hccenter.special.amount.title')}</h4>
        <p>
          <ArtIcon name="club-credits" title="" />
          {readText('hccenter.special.sum', { credits: expectedCredits() })}
        </p>
        <PaydayBreakdown payday={props.payday} onOpenPage={props.onOpenPage} />
      </Show>
    </div>
  );
};
