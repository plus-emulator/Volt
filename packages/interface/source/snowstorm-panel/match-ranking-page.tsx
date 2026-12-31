import { type MatchRanking, type MatchRankingScope, type RankedWeek } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createRankingRequest, PAGES_PER_REQUEST, ROWS_PER_PAGE } from './create-ranking-request.ts';
import styles from './match-ranking-page.module.css';
import { RankedRow } from './ranked-row.tsx';
import { WeekReset } from './week-reset.tsx';

interface MatchRankingPageProps {
  readonly controls: SnowstormControls;
}

const SCOPES: readonly { readonly value: MatchRankingScope; readonly textKey: WindowTextKey }[] = [
  { value: 'everyone', textKey: 'snowwar.leaderboard.all' },
  { value: 'friends', textKey: 'snowwar.leaderboard.friends' },
  { value: 'groups', textKey: 'people.groups.title' },
];

interface PeriodTabsProps {
  readonly isWeekly: boolean;
  readonly week: RankedWeek | undefined;
  readonly onChoose: (isWeekly: boolean) => void;
}

const PeriodTabs = (props: PeriodTabsProps) => {
  const readText = useWindowTexts();
  const describeWeek = (): string =>
    props.week && props.week.weeksAgo > 0
      ? `${props.week.year}/${props.week.week}`
      : readText('snowwar.leaderboard.this_week');
  return (
    <div class={styles['periods']}>
      <button
        class={styles['period']}
        type="button"
        aria-pressed={props.isWeekly ? 'true' : 'false'}
        onClick={() => props.onChoose(true)}
      >
        {describeWeek()}
      </button>
      <button
        class={styles['period']}
        type="button"
        aria-pressed={props.isWeekly ? 'false' : 'true'}
        onClick={() => props.onChoose(false)}
      >
        {readText('snowwar.leaderboard.all_time')}
      </button>
    </div>
  );
};

interface WeekArrowsProps {
  readonly week: RankedWeek;
  readonly onTurn: (weeksAgo: number) => void;
}

const WeekArrows = (props: WeekArrowsProps) => (
  <>
    <Show when={props.week.weeksAgo < props.week.oldestWeek}>
      <button
        class={styles['earlier']}
        type="button"
        aria-label="Earlier week"
        onClick={() => props.onTurn(props.week.weeksAgo + 1)}
      >
        <ArtIcon name="snowstorm-previous" title="‹" />
      </button>
    </Show>
    <Show when={props.week.weeksAgo > 0}>
      <button
        class={styles['later']}
        type="button"
        aria-label="Later week"
        onClick={() => props.onTurn(props.week.weeksAgo - 1)}
      >
        <ArtIcon name="snowstorm-next" title="›" />
      </button>
    </Show>
    <Show when={props.week.weeksAgo === 0}>
      <WeekReset minutesLeft={props.week.minutesToReset} />
    </Show>
  </>
);

interface PageArrowsProps {
  readonly pageNumber: number;
  readonly pageCount: number;
  readonly onTurn: (pageNumber: number) => void;
}

const PageArrows = (props: PageArrowsProps) => (
  <>
    <Show when={props.pageNumber > 0}>
      <button
        class={styles['up']}
        type="button"
        aria-label="Higher places"
        onClick={() => props.onTurn(props.pageNumber - 1)}
      >
        <ArtIcon name="snowstorm-scroll-up" title="▲" />
      </button>
    </Show>
    <Show when={props.pageNumber + 1 < props.pageCount}>
      <button
        class={styles['down']}
        type="button"
        aria-label="Lower places"
        onClick={() => props.onTurn(props.pageNumber + 1)}
      >
        <ArtIcon name="snowstorm-scroll-down" title="▼" />
      </button>
    </Show>
  </>
);

interface RankingListProps extends MatchRankingPageProps {
  readonly ranking: MatchRanking;
  readonly pageNumber: number;
}

const RankingList = (props: RankingListProps) => {
  const listRows = () => {
    const start = (props.pageNumber % PAGES_PER_REQUEST) * ROWS_PER_PAGE;
    return props.ranking.entries.slice(start, start + ROWS_PER_PAGE);
  };
  return (
    <Show when={props.ranking.entries.length > 0} fallback={<p class={styles['notice']}>Nobody has scored yet.</p>}>
      <div class={styles['rows']}>
        <For each={listRows()} keyed={({ id }) => id}>
          {(entry) => <RankedRow entry={entry()} ranking={props.ranking} controls={props.controls} />}
        </For>
      </div>
    </Show>
  );
};

export const MatchRankingPage = (props: MatchRankingPageProps) => {
  const readText = useWindowTexts();
  const { choose, pageNumber, request, shown, turnTo } = createRankingRequest(props.controls);
  return (
    <>
      <PeriodTabs
        isWeekly={request().weeksAgo !== undefined}
        week={shown()?.week}
        onChoose={(isWeekly) => choose({ weeksAgo: isWeekly ? 0 : undefined })}
      />
      <Show when={shown()} fallback={<p class={styles['notice']}>{readText('generic.loading')}</p>}>
        {(listed) => (
          <>
            <RankingList ranking={listed()} pageNumber={pageNumber()} controls={props.controls} />
            <PageArrows
              pageNumber={pageNumber()}
              pageCount={Math.ceil(listed().entryCount / ROWS_PER_PAGE)}
              onTurn={turnTo}
            />
            <Show when={listed().week}>
              {(week) => <WeekArrows week={week()} onTurn={(weeksAgo) => choose({ weeksAgo })} />}
            </Show>
          </>
        )}
      </Show>
      <nav class={styles['scopes']} aria-label="Leaderboards">
        <For each={SCOPES}>
          {({ textKey, value }) => (
            <span class={styles['scope']} aria-current={request().scope === value ? 'page' : undefined}>
              <LinkButton onPress={() => choose({ scope: value })}>{readText(textKey)}</LinkButton>
            </span>
          )}
        </For>
      </nav>
    </>
  );
};
