import { type MatchRanking, type MatchRankingScope, type RankedWeek } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createRankingRequest, type RankingPage } from './create-ranking-request.ts';
import styles from './match-ranking-window.module.css';
import { RankedRow } from './ranked-row.tsx';
import { WeekReset } from './week-reset.tsx';

interface MatchRankingProps {
  readonly controls: Pick<HotelControls, 'groups' | 'player' | 'profile' | 'snowstorm'>;
}

interface MatchRankingWindowProps extends MatchRankingProps {
  readonly onClose: () => void;
}

const MATCH_RANKING_RULES: WindowRules = { size: [437, 511], place: 'center', margins: [36, 3, 3] };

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
      <WeekReset resetsAt={props.week.resetsAt} />
    </Show>
  </>
);

interface PageArrowsProps {
  readonly page: RankingPage;
  readonly onTurn: (pageCount: number) => void;
}

const PageArrows = (props: PageArrowsProps) => (
  <>
    <Show when={props.page.hasHigherPlaces}>
      <button class={styles['up']} type="button" aria-label="Higher places" onClick={() => props.onTurn(-1)}>
        <span class={styles['arrow']} />
      </button>
    </Show>
    <Show when={props.page.hasLowerPlaces}>
      <button class={styles['down']} type="button" aria-label="Lower places" onClick={() => props.onTurn(1)}>
        <span class={styles['arrow']} />
      </button>
    </Show>
  </>
);

interface RankingListProps extends MatchRankingProps {
  readonly ranking: MatchRanking;
  readonly page: RankingPage;
}

const RankingList = (props: RankingListProps) => (
  <Show when={props.page.entries.length > 0}>
    <div class={styles['rows']}>
      <For each={props.page.entries} keyed={({ id }) => id}>
        {(entry) => <RankedRow entry={entry()} ranking={props.ranking} controls={props.controls} />}
      </For>
    </div>
  </Show>
);

export const MatchRankingWindow = (props: MatchRankingWindowProps) => {
  const readText = useWindowTexts();
  const { choose, page, request, shown, turn } = createRankingRequest(props.controls.snowstorm);
  return (
    <Panel
      title={readText(request().scope === 'friends' ? 'snowwar.leaderboard.friends' : 'snowwar.leaderboard.all')}
      rules={MATCH_RANKING_RULES}
      onClose={props.onClose}
    >
      <div class={styles['ranking']}>
        <PeriodTabs
          isWeekly={request().weeksAgo !== undefined}
          week={shown()?.week}
          onChoose={(isWeekly) => choose({ weeksAgo: isWeekly ? 0 : undefined })}
        />
        <Show when={shown()}>
          {(listed) => (
            <>
              <RankingList ranking={listed()} page={page()} controls={props.controls} />
              <PageArrows page={page()} onTurn={turn} />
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
      </div>
    </Panel>
  );
};
