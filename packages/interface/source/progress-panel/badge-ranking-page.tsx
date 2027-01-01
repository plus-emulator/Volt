import type { BadgeRanking } from '@volt/world';
import { For, Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { BadgeRankRow } from './badge-rank-row.tsx';
import styles from './badge-ranking-section.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface BadgeRankingPageProps {
  readonly ranking: BadgeRanking | undefined;
  readonly emblem: string;
  readonly onPage: (page: number) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const BadgeRankingPage = (props: BadgeRankingPageProps) => {
  const text = useWindowTexts();
  const page = () => props.ranking?.page ?? 0;
  const hasNextPage = () => (page() + 1) * (props.ranking?.pageSize ?? 0) < (props.ranking?.playerCount ?? 0);
  return (
    <>
      <Show when={props.ranking} fallback={<div class={styles['list']} />}>
        {(ranking) => (
          <>
            <ol class={styles['list']}>
              <For each={ranking().players} keyed={({ accountId }) => accountId}>
                {(player) => (
                  <BadgeRankRow player={player()} emblem={props.emblem} onOpenProfile={props.onOpenProfile} />
                )}
              </For>
            </ol>
            <BadgeRankRow player={ranking().ownRank} emblem={props.emblem} isOwn onOpenProfile={props.onOpenProfile} />
          </>
        )}
      </Show>
      <div class={styles['pages']}>
        <PushButton isDisabled={page() === 0} onPress={() => props.onPage(page() - 1)}>
          {text('badge_leaderboard.previous')}
        </PushButton>
        <PushButton isDisabled={!hasNextPage()} onPress={() => props.onPage(page() + 1)}>
          {text('badge_leaderboard.next')}
        </PushButton>
      </div>
    </>
  );
};
