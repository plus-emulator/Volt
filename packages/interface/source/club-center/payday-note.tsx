import type { Payday } from '@volt/world';
import { createSignal, createUniqueId, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import styles from './club-center.module.css';
import { describeTimeSpan } from '../measure-age.ts';

const MINUTES_PER_HOUR = 60;

interface PaydayBreakdownProps {
  readonly payday: Payday;
  readonly onOpenPage: () => void;
}

interface PaydayNoteProps extends Pick<PaydayBreakdownProps, 'onOpenPage'> {
  readonly payday: Payday | undefined;
}

const BREAKDOWN_WIDTH = 382;

const truncateToCents = (credits: number): number => Math.trunc(credits * 100) / 100;

const PaydayBreakdown = (props: PaydayBreakdownProps) => {
  loadPanelArt('help-bubble');
  const readText = useWindowTexts();
  const breakdownId = createUniqueId();
  const [isTurned, setIsTurned] = createSignal(false);
  const turnToFreeSide = (note: Element | null): void => {
    const { left = 0, right = 0 } = note?.getBoundingClientRect() ?? {};
    const isTooWide = right + BREAKDOWN_WIDTH > document.documentElement.clientWidth;
    setIsTurned(isTooWide && left > BREAKDOWN_WIDTH);
  };
  const actualCredits = () =>
    truncateToCents(props.payday.rewardShare * props.payday.spentCredits + props.payday.streakBonus);
  return (
    <>
      <button
        class={styles['breakdownLink']}
        type="button"
        popovertarget={breakdownId}
        onPointerDown={({ currentTarget }) => turnToFreeSide(currentTarget.parentElement)}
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

const describeTimeLeft = (readText: TextReader, { minutesUntilPayday }: Payday): string =>
  minutesUntilPayday < MINUTES_PER_HOUR
    ? readText('hccenter.special.time.soon')
    : describeTimeSpan(readText, minutesUntilPayday * SECONDS_PER_MINUTE, '.short');

export const PaydayNote = (props: PaydayNoteProps) => {
  const readText = useWindowTexts();
  const paydayWithCredits = () =>
    props.payday && props.payday.spendingBonus + props.payday.streakBonus > 0 ? props.payday : undefined;
  return (
    <div class={styles['note']}>
      <h4>{readText('hccenter.special.time.title')}</h4>
      <p>
        <ArtIcon name="club-timer" title="" />
        {props.payday && describeTimeLeft(readText, props.payday)}
      </p>
      <Show when={paydayWithCredits()}>
        {(payday) => (
          <>
            <h4>{readText('hccenter.special.amount.title')}</h4>
            <p>
              <ArtIcon name="club-credits" title="" />
              {readText('hccenter.special.sum', { credits: payday().spendingBonus + payday().streakBonus })}
            </p>
            <PaydayBreakdown payday={payday()} onOpenPage={props.onOpenPage} />
          </>
        )}
      </Show>
    </div>
  );
};
