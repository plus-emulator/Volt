import { type MatchRanking, type MatchRankingScope, RANKING_PAGE_SIZE, type RankedWeek } from '@volt/world';
import { createSignal, For, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './match-ranking-page.module.css';
import { RankedRow } from './ranked-row.tsx';
import { WeekReset } from './week-reset.tsx';

interface MatchRankingPageProps {
  readonly controls: SnowstormControls;
}

type RankingRequest = Parameters<SnowstormControls['commands']['requestRanking']>[0];

const ROW_HEIGHT = matchMedia('(pointer: coarse)').matches ? 46 : 42;
const SCOPES: readonly { readonly value: MatchRankingScope; readonly textKey: WindowTextKey }[] = [
  { value: 'everyone', textKey: 'snowwar.leaderboard.all' },
  { value: 'friends', textKey: 'snowwar.leaderboard.friends' },
  { value: 'groups', textKey: 'people.groups.title' },
];

const isAnswer = (ranking: MatchRanking, { scope, weeksAgo }: RankingRequest): boolean =>
  ranking.scope === scope && ranking.week?.weeksAgo === weeksAgo;

interface PeriodTabsProps {
  readonly isWeekly: boolean;
  readonly onChoose: (isWeekly: boolean) => void;
}

const PeriodTabs = (props: PeriodTabsProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['periods']}>
      <button
        class={styles['period']}
        type="button"
        aria-pressed={props.isWeekly ? 'true' : 'false'}
        onClick={() => props.onChoose(true)}
      >
        {readText('snowwar.leaderboard.this_week')}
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

const RankingList = (props: MatchRankingPageProps & { readonly ranking: MatchRanking }) => (
  <div class={styles['rows']}>
    <Show when={props.ranking.entries.length > 0} fallback={<p class={styles['empty']}>Nobody has scored yet.</p>}>
      <VirtualGrid entries={props.ranking.entries} cellHeight={ROW_HEIGHT}>
        {(entry) => <RankedRow entry={entry()} scope={props.ranking.scope} controls={props.controls} />}
      </VirtualGrid>
    </Show>
  </div>
);

export const MatchRankingPage = (props: MatchRankingPageProps) => {
  const { commands, snowstorm } = props.controls;
  const readText = useWindowTexts();
  const ranking = followSource(snowstorm, ({ facts }) => facts.ranking);
  const [request, setRequest] = createSignal<RankingRequest>({ scope: 'everyone', weeksAgo: 0, pageNumber: 0 });
  const shown = () => {
    const answer = ranking();
    return answer && isAnswer(answer, request()) ? answer : undefined;
  };
  const change = (changed: Partial<RankingRequest>): void => {
    const wanted = { ...request(), pageNumber: 0, ...changed };
    setRequest(wanted);
    commands.requestRanking(wanted);
  };
  onSettled(() => commands.requestRanking(request()));
  return (
    <>
      <PeriodTabs
        isWeekly={request().weeksAgo !== undefined}
        onChoose={(isWeekly) => change({ weeksAgo: isWeekly ? 0 : undefined })}
      />
      <Show when={shown()} fallback={<p class={styles['rows']}>Loading the leaderboard…</p>}>
        {(listed) => (
          <>
            <RankingList ranking={listed()} controls={props.controls} />
            <PageArrows
              pageNumber={request().pageNumber}
              pageCount={Math.ceil(listed().entryCount / RANKING_PAGE_SIZE)}
              onTurn={(pageNumber) => change({ pageNumber })}
            />
            <Show when={listed().week}>
              {(week) => <WeekArrows week={week()} onTurn={(weeksAgo) => change({ weeksAgo })} />}
            </Show>
          </>
        )}
      </Show>
      <nav class={styles['scopes']} aria-label="Leaderboards">
        <For each={SCOPES}>
          {({ textKey, value }) => (
            <span class={styles['scope']} aria-current={request().scope === value ? 'page' : undefined}>
              <LinkButton onPress={() => change({ scope: value })}>{readText(textKey)}</LinkButton>
            </span>
          )}
        </For>
      </nav>
    </>
  );
};
