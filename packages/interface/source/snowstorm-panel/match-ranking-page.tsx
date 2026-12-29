import { type MatchRanking, type MatchRankingScope, RANKING_PAGE_SIZE } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import { describeDuration } from '../describe-duration.ts';
import { followSource } from '../follow-source.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './match-ranking-page.module.css';
import { RankedRow } from './ranked-row.tsx';
import { WeekTurner } from './week-turner.tsx';

interface MatchRankingPageProps {
  readonly controls: SnowstormControls;
  readonly onReturn: () => void;
}

const ROW_HEIGHT = 40;
const SCOPES: readonly SelectOption<MatchRankingScope>[] = [
  { value: 'everyone', title: 'Everyone' },
  { value: 'friends', title: 'Friends' },
  { value: 'groups', title: 'Groups' },
];
const PERIODS: readonly SelectOption<'weekly' | 'total'>[] = [
  { value: 'weekly', title: 'By week' },
  { value: 'total', title: 'All time' },
];

const RankingList = (props: Pick<MatchRankingPageProps, 'controls'> & { readonly ranking: MatchRanking }) => (
  <>
    <div class={styles['rows']}>
      <Show when={props.ranking.entries.length > 0} fallback={<p>Nobody has scored yet.</p>}>
        <div class={styles['onField']}>
          <VirtualGrid entries={props.ranking.entries} cellHeight={ROW_HEIGHT}>
            {(entry) => <RankedRow entry={entry()} scope={props.ranking.scope} controls={props.controls} />}
          </VirtualGrid>
        </div>
      </Show>
    </div>
    <Show when={props.ranking.week?.weeksAgo === 0 && props.ranking.week}>
      {(week) => <p class={styles['reset']}>A new week starts in {describeDuration(week().minutesToReset)}.</p>}
    </Show>
  </>
);

const isAnswer = (ranking: MatchRanking, scope: MatchRankingScope, weeksAgo: number | undefined): boolean =>
  ranking.scope === scope && ranking.week?.weeksAgo === weeksAgo;

export const MatchRankingPage = (props: MatchRankingPageProps) => {
  const { commands, snowstorm } = props.controls;
  const ranking = followSource(snowstorm, ({ facts }) => facts.ranking);
  const [request, setRequest] = createSignal<Parameters<typeof commands.requestRanking>[0]>({
    scope: 'everyone',
    weeksAgo: 0,
    pageNumber: 0,
  });
  const shown = () => {
    const answer = ranking();
    return answer && isAnswer(answer, request().scope, request().weeksAgo) ? answer : undefined;
  };
  const change = (changed: Partial<ReturnType<typeof request>>): void => {
    const wanted = { ...request(), pageNumber: 0, ...changed };
    setRequest(wanted);
    commands.requestRanking(wanted);
  };
  onSettled(() => commands.requestRanking(request()));
  return (
    <>
      <div class={styles['onField']}>
        <TabBar tabs={SCOPES} chosen={request().scope} onChoose={(scope) => change({ scope })} />
        <TabBar
          tabs={PERIODS}
          chosen={request().weeksAgo === undefined ? 'total' : 'weekly'}
          onChoose={(period) => change({ weeksAgo: period === 'weekly' ? 0 : undefined })}
        />
      </div>
      <Show when={shown()} fallback={<p class={styles['rows']}>Loading the leaderboard…</p>}>
        {(listed) => (
          <>
            <Show when={listed().week}>
              {(week) => <WeekTurner week={week()} onTurn={(weeksAgo) => change({ weeksAgo })} />}
            </Show>
            <RankingList ranking={listed()} controls={props.controls} />
            <PageTurner
              pageNumber={request().pageNumber}
              pageCount={Math.ceil(listed().entryCount / RANKING_PAGE_SIZE)}
              onTurn={(pageNumber) => change({ pageNumber })}
            />
          </>
        )}
      </Show>
      <PushButton onPress={props.onReturn}>Back</PushButton>
    </>
  );
};
